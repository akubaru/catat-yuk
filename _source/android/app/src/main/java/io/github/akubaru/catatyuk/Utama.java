package io.github.akubaru.catatyuk;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.util.AtomicFile;
import android.util.Base64;
import android.util.Log;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.JsResult;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Pembungkus halaman catat-yuk. Halamannya diambil dari dalam APK, bukan dari internet, dan semua alamat lain ditolak.
 * Pengecualiannya cuma di APK Cloud: skrip Google Sheets punya pengguna sendiri.
 * Bagian yang gak bisa dikerjain halaman (nyimpen berkas, folder, kamera, terima gambar) lewat jembatan HP di bawah.
 */
public class Utama extends Activity {
    // Alamat ini punya Google khusus buat isi aplikasi, jadi gak pernah jadi situs beneran.
    private static final String TUAN = "appassets.androidplatform.net", RUMAH = "https://" + TUAN + "/";
    private static final int PILIH_BERKAS = 1, MOTRET = 2, PILIH_FOLDER = 3, SIMPAN_KE = 4, SIMPAN_EXCEL = 5, SIMPAN_BANYAK = 6;
    private static final String EXCEL = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    private static final int GAMBAR_MAKS = 10, UKURAN_MAKS = 15 << 20;

    private final ExecutorService antre = Executors.newSingleThreadExecutor();
    private final List<Uri> titipan = Collections.synchronizedList(new ArrayList<>());
    private FrameLayout alas;
    private WebView web;
    private Folder folder;
    private ValueCallback<Uri[]> tungguBerkas;
    private String tungguId, isiSimpan;
    private int papan;
    private ConnectivityManager.NetworkCallback jaringan;

    @Override protected void onCreate(Bundle lama) {
        super.onCreate(lama);
        folder = new Folder(this);
        // Habis motret kadang app-nya sempat dimatiin Android. Fotonya masih ada, jadi jangan dihapus dulu.
        if (lama == null) Foto.berkas(this).delete();
        alas = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);
        alas.setBackgroundColor(getPreferences(MODE_PRIVATE).getInt(gelap() ? "gelap" : "terang", gelap() ? 0xff0c1113 : 0xfff5fbf6)); // warna terakhir, biar gak kedip
        alas.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(alas);
        getWindow().setNavigationBarContrastEnforced(false);
        // Halamannya gak dikecilin waktu keyboard naik, cuma dikasih tau tingginya. Jadi daftar di belakang keyboard tetep kegambar. Android 10 masih cara lama.
        if (Build.VERSION.SDK_INT >= 30) {
            if (Build.VERSION.SDK_INT < 35) getWindow().setDecorFitsSystemWindows(false);
            alas.setOnApplyWindowInsetsListener((v, w) -> {
                Insets i = w.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                int t = Math.max(0, w.getInsets(WindowInsets.Type.ime()).bottom - i.bottom);
                if (t != papan) { papan = t; web.evaluateJavascript("window.papanHP&&papanHP(" + Math.round(t / getResources().getDisplayMetrics().density) + ")", null); }
                return WindowInsets.CONSUMED;
            });
        }

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setTextZoom(100);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.addJavascriptInterface(new Jembatan(), "HP");
        web.setWebViewClient(new Penjaga());
        web.setWebChromeClient(new Jendela());
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        if (lama == null) terima(getIntent());
        pantauJaringan();
        web.loadUrl(RUMAH);
        cekWebView();
    }

    private boolean punyaInternet() { return checkSelfPermission(android.Manifest.permission.INTERNET) == PackageManager.PERMISSION_GRANTED; }

    // Halaman dikasih tau waktu internet putus dan balik lagi, jadi yang belum kekirim bisa nyusul sendiri.
    @SuppressLint("MissingPermission")
    private void pantauJaringan() {
        if (!punyaInternet()) return;
        ConnectivityManager m = getSystemService(ConnectivityManager.class);
        web.setNetworkAvailable(m.getActiveNetwork() != null);
        jaringan = new ConnectivityManager.NetworkCallback() {
            private void kabari(boolean ada) { runOnUiThread(() -> { if (!isDestroyed()) web.setNetworkAvailable(ada); }); }
            @Override public void onAvailable(Network n) { kabari(true); }
            @Override public void onLost(Network n) { kabari(false); }
        };
        m.registerDefaultNetworkCallback(jaringan);
    }

    // Tampilan dan pembaca gambarnya butuh mesin yang lumayan baru. Yang lama tetep dicoba, tapi dikasih tau.
    private void cekWebView() {
        PackageInfo p = WebView.getCurrentWebViewPackage();
        try { if (p == null || Integer.parseInt(p.versionName.split("\\.")[0]) >= 113) return; } catch (NumberFormatException e) { return; }
        new AlertDialog.Builder(this).setMessage(R.string.webview_lama).setPositiveButton(android.R.string.ok, null).show();
    }

    private boolean gelap() {
        return (getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES;
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (terima(i)) web.evaluateJavascript("window.adaTitipan&&adaTitipan()", null);
    }

    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else moveTaskToBack(true);
    }

    @Override protected void onDestroy() {
        if (isFinishing()) Foto.berkas(this).delete();
        antre.shutdown();
        if (jaringan != null) getSystemService(ConnectivityManager.class).unregisterNetworkCallback(jaringan);
        alas.removeView(web);
        web.destroy();
        super.onDestroy();
    }

    // ---------- Gambar yang dibagikan dari aplikasi lain ----------
    private boolean terima(Intent i) {
        if (i == null || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return false;
        List<Uri> a = new ArrayList<>();
        if (Intent.ACTION_SEND.equals(i.getAction())) { Uri u = i.getParcelableExtra(Intent.EXTRA_STREAM); if (u != null) a.add(u); }
        else if (Intent.ACTION_SEND_MULTIPLE.equals(i.getAction())) { List<Uri> b = i.getParcelableArrayListExtra(Intent.EXTRA_STREAM); if (b != null) a.addAll(b); }
        // Cuma content:// punya aplikasi lain. Selain itu bisa dipakai buat nyuruh app ini baca berkasnya sendiri.
        a.removeIf(u -> u == null || !"content".equals(u.getScheme()) || u.getAuthority() == null || u.getAuthority().contains(getPackageName()));
        if (a.isEmpty()) return false;
        synchronized (titipan) { titipan.clear(); titipan.addAll(a); }
        return true;
    }

    // InputStream.readAllBytes baru ada di Android 13.
    static byte[] semua(InputStream s, int maks) throws IOException {
        ByteArrayOutputStream h = new ByteArrayOutputStream();
        byte[] b = new byte[1 << 16];
        for (int n; (n = s.read(b)) > 0; ) {
            h.write(b, 0, n);
            if (h.size() > maks) throw new IOException("kegedean");
        }
        return h.toByteArray();
    }

    private byte[] bacaGambar(Uri u) throws IOException {
        try (InputStream s = getContentResolver().openInputStream(u)) {
            if (s == null) throw new FileNotFoundException();
            return semua(s, UKURAN_MAKS);
        } catch (RuntimeException e) { throw new IOException(e); }
    }

    // ---------- Isi halaman ----------
    private class Penjaga extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) {
            Uri u = r.getUrl();
            if ("blob".equals(u.getScheme()) || "data".equals(u.getScheme())) return null;
            String jalan = u.getPath(), tuan = u.getHost();
            // Balikan null artinya diterusin ke internet.
            if (punyaInternet() && "https".equals(u.getScheme()) && ("script.google.com".equals(tuan) || "script.googleusercontent.com".equals(tuan))) return null;
            if (TUAN.equals(u.getHost()) && "https".equals(u.getScheme()) && jalan != null) try {
                if (jalan.equals("/")) return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html"));
                if (jalan.matches("/bagikan/\\d")) {
                    Uri g = titipan.get(jalan.charAt(9) - '0');
                    String j = getContentResolver().getType(g);
                    if (j != null && j.startsWith("image/")) return new WebResourceResponse(j, null, new ByteArrayInputStream(bacaGambar(g)));
                }
            } catch (IOException | RuntimeException e) { Log.w("catat-yuk", "gak kebaca: " + jalan, e); }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Tidak ada", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
            if (r.getUrl().toString().startsWith(RUMAH)) return false;
            if (r.hasGesture()) bukaLuar(r.getUrl());
            return true;
        }

        @Override public boolean onRenderProcessGone(WebView w, RenderProcessGoneDetail d) {
            recreate();
            return true;
        }
    }

    // Tautan dibuka di browser, jadi app ini sendiri tetep gak butuh internet.
    private void bukaLuar(Uri u) {
        if ("https".equals(u.getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); } catch (ActivityNotFoundException e) { /* gak ada browser */ }
    }

    private class Jendela extends WebChromeClient {
        private boolean tanya(String t, JsResult r, boolean pilihan) {
            AlertDialog.Builder b = new AlertDialog.Builder(Utama.this).setMessage(t).setPositiveButton(android.R.string.ok, (d, k) -> r.confirm()).setOnCancelListener(d -> r.cancel());
            if (pilihan) b.setNegativeButton(android.R.string.cancel, (d, k) -> r.cancel());
            b.show();
            return true;
        }
        @Override public boolean onJsConfirm(WebView w, String u, String t, JsResult r) { return tanya(t, r, true); }
        @Override public boolean onJsAlert(WebView w, String u, String t, JsResult r) { return tanya(t, r, false); }

        @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> jawab, FileChooserParams p) {
            if (tungguBerkas != null) tungguBerkas.onReceiveValue(null);
            tungguBerkas = jawab;
            String j = p.getAcceptTypes().length > 0 ? p.getAcceptTypes()[0] : "";
            boolean gambar = j.startsWith("image/"), banyak = p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE;
            Intent i;
            if (gambar && p.isCaptureEnabled()) {
                Foto.berkas(Utama.this).delete();
                i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, Foto.alamat(Utama.this))
                        .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(ClipData.newRawUri("", Foto.alamat(Utama.this)));
            } else {
                i = gambar && Build.VERSION.SDK_INT >= 33 && "image/*".equals(j) ? new Intent(MediaStore.ACTION_PICK_IMAGES).setType("image/*") : new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(gambar ? "image/*" : "*/*");
                if (banyak) { if (MediaStore.ACTION_PICK_IMAGES.equals(i.getAction())) i.putExtra(MediaStore.EXTRA_PICK_IMAGES_MAX, 50); else i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true); }
            }
            try { startActivityForResult(i, gambar && p.isCaptureEnabled() ? MOTRET : PILIH_BERKAS); }
            catch (ActivityNotFoundException e) { tungguBerkas = null; jawab.onReceiveValue(null); }
            return true;
        }
    }

    @Override protected void onActivityResult(int kode, int hasil, Intent d) {
        boolean jadi = hasil == RESULT_OK;
        if (kode == PILIH_BERKAS || kode == MOTRET) {
            Uri[] a = null;
            if (jadi && kode == MOTRET) { if (Foto.berkas(this).length() > 0) a = new Uri[]{Foto.alamat(this)}; }
            else if (jadi && d != null && d.getClipData() != null) { a = new Uri[d.getClipData().getItemCount()]; for (int i = 0; i < a.length; i++) a[i] = d.getClipData().getItemAt(i).getUri(); }
            else if (jadi && d != null && d.getData() != null) a = new Uri[]{d.getData()};
            if (tungguBerkas != null) { tungguBerkas.onReceiveValue(a); tungguBerkas = null; }
            else if (a != null && kode == MOTRET) { synchronized (titipan) { titipan.clear(); titipan.add(a[0]); } web.evaluateJavascript("window.adaTitipan&&adaTitipan()", null); }
            return;
        }
        String id = tungguId, isi = isiSimpan;
        tungguId = isiSimpan = null;
        if (id == null) return;
        if (!jadi || d == null || d.getData() == null) { jawab(id, "batal", null); return; }
        Uri u = d.getData();
        kerjain(id, () -> {
            if (kode == PILIH_FOLDER) return folder.pilih(u);
            if (kode == SIMPAN_BANYAK) { Folder.taruhSemua(getContentResolver(), u, new JSONArray(isi), EXCEL); return ""; }
            try (OutputStream s = getContentResolver().openOutputStream(u, "wt")) { s.write(kode == SIMPAN_EXCEL ? Base64.decode(isi, Base64.DEFAULT) : isi.getBytes(StandardCharsets.UTF_8)); }
            return "";
        });
    }

    // ---------- Jembatan ke halaman ----------
    private interface Kerja { String jalan() throws Exception; }

    private void kerjain(String id, Kerja k) {
        antre.execute(() -> {
            String h;
            try { h = k.jalan(); } catch (Exception e) { jawab(id, "gagal", String.valueOf(e.getMessage())); return; }
            jawab(id, "", h);
        });
    }

    private void jawab(String id, String galat, String isi) {
        String js = "jawabHP(" + JSONObject.quote(id) + "," + JSONObject.quote(galat) + "," + (isi == null ? "null" : JSONObject.quote(isi)) + ")";
        runOnUiThread(() -> { if (!isDestroyed()) web.evaluateJavascript(js, null); });
    }

    private AtomicFile berkas(String k) {
        if (!k.matches("[a-z0-9-]+")) throw new IllegalArgumentException("nama");
        File d = new File(getFilesDir(), "data");
        d.mkdirs();
        return new AtomicFile(new File(d, k + ".json"));
    }

    private class Jembatan {
        // Catatannya ditulis ke berkas sendiri dan ditunggu sampai beneran masuk memori HP. localStorage di WebView baru ditulis
        // beberapa detik kemudian, jadi bisa ilang kalau app-nya langsung ditutup.
        @JavascriptInterface public synchronized String ambil(String k) throws IOException {
            try { return new String(berkas(k).readFully(), StandardCharsets.UTF_8); } catch (FileNotFoundException e) { return null; }
        }

        @JavascriptInterface public synchronized boolean taruh(String k, String v) {
            AtomicFile f = berkas(k);
            FileOutputStream s = null;
            try { s = f.startWrite(); s.write(v.getBytes(StandardCharsets.UTF_8)); f.finishWrite(s); }
            catch (IOException e) { if (s != null) f.failWrite(s); return false; }
            // finishWrite gak ngasih tau kalau gagal, jadi dicek lagi.
            try { return v.equals(ambil(k)); } catch (IOException e) { return false; }
        }

        @JavascriptInterface public synchronized void buang(String k) { berkas(k).delete(); }

        @JavascriptInterface public boolean internet() { return punyaInternet(); }

        @JavascriptInterface public void warna(String w, boolean gelap) {
            int c;
            try { c = Color.parseColor(w); } catch (IllegalArgumentException e) { return; }
            runOnUiThread(() -> {
                alas.setBackgroundColor(c); getPreferences(MODE_PRIVATE).edit().putInt(gelap() ? "gelap" : "terang", c).apply();
                if (Build.VERSION.SDK_INT < 35) { getWindow().setStatusBarColor(c); getWindow().setNavigationBarColor(c); }
                if (Build.VERSION.SDK_INT >= 30) {
                    int m = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                    getWindow().getInsetsController().setSystemBarsAppearance(gelap ? 0 : m, m);
                } else getWindow().getDecorView().setSystemUiVisibility(gelap ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
            });
        }

        /** Warna utama dari wallpaper (Material You), atau kosong kalau HP-nya belum punya. */
        @JavascriptInterface public String aksen() { return Build.VERSION.SDK_INT < 31 ? "" : String.format("#%06x", getColor(android.R.color.system_accent1_500) & 0xffffff); }

        /** Versi percobaan, dipasang barengan sama yang resmi. */
        @JavascriptInterface public boolean beta() { return getPackageName().endsWith(".uji"); }

        @JavascriptInterface public void rilis() { runOnUiThread(() -> bukaLuar(Uri.parse("https://github.com/akubaru/catat-yuk/releases"))); }

        /** Berapa gambar yang dititipin, dan berapa yang dilewat karena kebanyakan. Gambarnya diambil lewat bagikan/0 dan seterusnya. */
        @JavascriptInterface public String titipan() {
            synchronized (titipan) {
                int n = titipan.size(), lewat = Math.max(0, n - GAMBAR_MAKS);
                while (titipan.size() > GAMBAR_MAKS) titipan.remove(titipan.size() - 1);
                return titipan.size() + "," + lewat;
            }
        }

        @JavascriptInterface public void titipanBeres() { titipan.clear(); }

        /** Ke folder Download, tanpa nanya. */
        @JavascriptInterface public boolean unduh(String nama, String isi, String jenis) { return keDownload(nama, isi.getBytes(StandardCharsets.UTF_8), jenis); }

        private boolean keDownload(String nama, byte[] isi, String jenis) {
            ContentValues v = new ContentValues();
            v.put(MediaStore.Downloads.DISPLAY_NAME, nama);
            v.put(MediaStore.Downloads.MIME_TYPE, jenis);
            v.put(MediaStore.Downloads.IS_PENDING, 1);
            Uri u = null;
            try {
                u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                try (OutputStream s = getContentResolver().openOutputStream(u)) { s.write(isi); }
                v.clear();
                v.put(MediaStore.Downloads.IS_PENDING, 0);
                getContentResolver().update(u, v, null, null);
                return true;
            } catch (IOException | RuntimeException e) {
                if (u != null) try { getContentResolver().delete(u, null, null); } catch (RuntimeException g) { /* biarin */ }
                return false;
            }
        }

        /** Yang hasilnya ditunggu. Jawabannya lewat jawabHP(id, galat, isi). */
        @JavascriptInterface public void minta(String id, String aksi, String a, String b) {
            switch (aksi) {
                case "baca": kerjain(id, () -> folder.baca(a)); break;
                case "tulis": kerjain(id, () -> { folder.tulis(a, b); return ""; }); break;
                case "izin": kerjain(id, () -> folder.izin() ? "ya" : ""); break;
                case "lepas": kerjain(id, () -> { folder.lepas(); return ""; }); break;
                case "pilih": runOnUiThread(() -> layar(id, null, new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
                        .putExtra(DocumentsContract.EXTRA_INITIAL_URI, DocumentsContract.buildDocumentUri("com.android.externalstorage.documents", "primary:Documents")), PILIH_FOLDER)); break;
                case "simpan": runOnUiThread(() -> layar(id, b, new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json").putExtra(Intent.EXTRA_TITLE, a), SIMPAN_KE)); break;
                // Excel: tempatnya dipilih sendiri, dan yang ditawarin cuma yang ada di HP. Lebih dari satu berkas: pilih foldernya sekali.
                case "simpanExcel": runOnUiThread(() -> layar(id, b, new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType(EXCEL).putExtra(Intent.EXTRA_TITLE, a).putExtra(Intent.EXTRA_LOCAL_ONLY, true), SIMPAN_EXCEL)); break;
                case "simpanBanyak": runOnUiThread(() -> layar(id, a, new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).putExtra(Intent.EXTRA_LOCAL_ONLY, true)
                        .putExtra(DocumentsContract.EXTRA_INITIAL_URI, DocumentsContract.buildDocumentUri("com.android.externalstorage.documents", "primary:Documents")), SIMPAN_BANYAK)); break;
                default: jawab(id, "gagal", "aksi");
            }
        }
    }

    private void layar(String id, String isi, Intent i, int kode) {
        if (tungguId != null) jawab(tungguId, "batal", null);
        tungguId = id;
        isiSimpan = isi;
        try { startActivityForResult(i, kode); } catch (ActivityNotFoundException e) { tungguId = isiSimpan = null; jawab(id, "gagal", "layar"); }
    }
}
