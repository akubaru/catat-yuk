package io.github.akubaru.catatyuk;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/** Satu berkas sementara buat foto dari kamera. Tempatnya di cache, gak masuk galeri, dan dihapus tiap app dibuka atau motret lagi. */
public class Foto extends ContentProvider {
    static File berkas(Context c) { return new File(c.getCacheDir(), "struk.jpg"); }
    static Uri alamat(Context c) { return Uri.parse("content://" + c.getPackageName() + ".foto/struk.jpg"); }

    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) { return "image/jpeg"; }

    @Override public ParcelFileDescriptor openFile(Uri u, String cara) throws FileNotFoundException {
        if (!"/struk.jpg".equals(u.getPath())) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(berkas(getContext()), ParcelFileDescriptor.parseMode(cara));
    }

    @Override public Cursor query(Uri u, String[] kolom, String s, String[] a, String o) {
        MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
        c.addRow(new Object[]{"struk.jpg", berkas(getContext()).length()});
        return c;
    }

    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
