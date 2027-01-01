package io.github.akubaru.catatyuk;

import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.UriPermission;
import android.database.Cursor;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import android.util.Base64;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Folder yang dipilih sendiri. Izinnya disimpan Android, jadi tetep berlaku habis app ditutup. Yang disentuh cuma berkas catat-yuk-*. */
class Folder {
    private static final int IZIN = Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION;
    private final ContentResolver isi;
    private final SharedPreferences ingat;

    Folder(Context c) {
        isi = c.getContentResolver();
        ingat = c.getSharedPreferences("folder", Context.MODE_PRIVATE);
    }

    private Uri pohon() {
        String s = ingat.getString("uri", null);
        return s == null ? null : Uri.parse(s);
    }

    synchronized String pilih(Uri baru) throws IOException {
        isi.takePersistableUriPermission(baru, IZIN);
        String nama = nama(baru);
        Uri lama = pohon();
        ingat.edit().putString("uri", baru.toString()).commit();
        if (lama != null && !lama.equals(baru)) buangIzin(lama);
        return nama;
    }

    synchronized void lepas() {
        Uri u = pohon();
        ingat.edit().clear().commit();
        if (u != null) buangIzin(u);
    }

    private void buangIzin(Uri u) {
        try { isi.releasePersistableUriPermission(u, IZIN); } catch (SecurityException e) { /* udah gak ada */ }
    }

    synchronized boolean izin() {
        Uri u = pohon();
        for (UriPermission p : isi.getPersistedUriPermissions()) if (p.getUri().equals(u) && p.isReadPermission() && p.isWritePermission()) return true;
        return false;
    }

    private String nama(Uri p) throws IOException {
        Uri d = DocumentsContract.buildDocumentUriUsingTree(p, DocumentsContract.getTreeDocumentId(p));
        try (Cursor c = isi.query(d, new String[]{Document.COLUMN_DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst()) return c.getString(0);
        } catch (RuntimeException e) { throw new IOException(e); }
        throw new FileNotFoundException("folder");
    }

    private Uri cari(Uri p, String nama) throws IOException {
        nama(p); // foldernya dihapus: gagal, jangan dikira kosong
        Uri anak = DocumentsContract.buildChildDocumentsUriUsingTree(p, DocumentsContract.getTreeDocumentId(p));
        try (Cursor c = isi.query(anak, new String[]{Document.COLUMN_DOCUMENT_ID, Document.COLUMN_DISPLAY_NAME}, null, null, null)) {
            if (c == null) throw new IOException("kosong");
            while (c.moveToNext()) if (nama.equals(c.getString(1))) return DocumentsContract.buildDocumentUriUsingTree(p, c.getString(0));
        } catch (RuntimeException e) { throw new IOException(e); }
        return null;
    }

    /** Beberapa berkas ke folder yang dipilih sekali ini aja, izinnya gak disimpan. Yang namanya udah ada gak ditimpa, Android yang nambahin nomor. */
    static void taruhSemua(ContentResolver isi, Uri p, JSONArray berkas, String jenis) throws IOException, JSONException {
        Uri d = DocumentsContract.buildDocumentUriUsingTree(p, DocumentsContract.getTreeDocumentId(p));
        for (int i = 0; i < berkas.length(); i++) {
            JSONObject b = berkas.getJSONObject(i);
            Uri u = DocumentsContract.createDocument(isi, d, jenis, b.getString("nama"));
            if (u == null) throw new IOException("bikin");
            try (OutputStream s = isi.openOutputStream(u, "wt")) { s.write(Base64.decode(b.getString("isi"), Base64.DEFAULT)); }
        }
    }

    private static void cek(String nama) throws IOException {
        if (!nama.matches("catat-yuk-[a-z0-9-]+\\.json")) throw new IOException("nama");
    }

    synchronized String baca(String nama) throws IOException {
        cek(nama);
        Uri u = cari(pohon(), nama);
        if (u == null) return null;
        try (InputStream s = isi.openInputStream(u)) { return new String(Utama.semua(s, Integer.MAX_VALUE), StandardCharsets.UTF_8); }
    }

    synchronized void tulis(String nama, String teks) throws IOException {
        cek(nama);
        Uri p = pohon(), u = cari(p, nama);
        if (u == null) u = DocumentsContract.createDocument(isi, DocumentsContract.buildDocumentUriUsingTree(p, DocumentsContract.getTreeDocumentId(p)), "application/json", nama);
        if (u == null) throw new IOException("bikin");
        try (OutputStream s = isi.openOutputStream(u, "wt")) { s.write(teks.getBytes(StandardCharsets.UTF_8)); }
    }
}
