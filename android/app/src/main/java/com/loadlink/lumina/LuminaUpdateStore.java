package com.loadlink.lumina;

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.plugin.WebView;
import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.json.JSONObject;

final class LuminaUpdateStore {
    static final String PREFS = "LuminaLiveUpdate";
    static final String ALLOWED_PREFIX = "https://cowboyjoe33.github.io/Lumina/";
    static final String BOOT_PENDING = "bootPending";
    static final String AWAITING_BOOT = "awaitingBoot";
    static final String PREVIOUS_PATH = "previousPath";
    static final String PENDING_PATH = "pendingPath";
    static final String PENDING_VERSION = "pendingVersion";
    static final String CURRENT_VERSION = "currentVersion";
    static final String REJECTED_VERSION = "rejectedVersion";
    static final int MAX_ZIP_BYTES = 15 * 1024 * 1024;
    static final int MAX_UNCOMPRESSED = 20 * 1024 * 1024;

    private LuminaUpdateStore() {}

    static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static SharedPreferences capPrefs(Context context) {
        return context.getSharedPreferences(WebView.WEBVIEW_PREFS_NAME, Context.MODE_PRIVATE);
    }

    static String builtinWebVersion(Context context) {
        try (InputStream in = context.getAssets().open("public/live-version.json")) {
            JSONObject json = new JSONObject(new String(readAll(in), StandardCharsets.UTF_8));
            return json.optString("webVersion", "1.1.0");
        } catch (Exception e) {
            return "1.1.0";
        }
    }

    static String currentWebVersion(Context context) {
        String persisted = capPrefs(context).getString(WebView.CAP_SERVER_PATH, "");
        if (persisted != null && !persisted.isEmpty()) {
            File versionFile = new File(persisted, "live-version.json");
            if (versionFile.isFile()) {
                try (FileInputStream in = new FileInputStream(versionFile)) {
                    JSONObject json = new JSONObject(new String(readAll(in), StandardCharsets.UTF_8));
                    return json.optString("webVersion", builtinWebVersion(context));
                } catch (Exception ignored) {}
            }
        }
        return prefs(context).getString(CURRENT_VERSION, builtinWebVersion(context));
    }

    static void prepareLaunch(Context context) {
        SharedPreferences store = prefs(context);
        if (store.getBoolean(BOOT_PENDING, false)) {
            rollback(context, store.getString(PENDING_VERSION, ""));
        } else if (store.getBoolean(AWAITING_BOOT, false)) {
            store.edit().putBoolean(BOOT_PENDING, true).apply();
        }
        String persisted = capPrefs(context).getString(WebView.CAP_SERVER_PATH, "");
        if (persisted != null && !persisted.isEmpty()) {
            File index = new File(persisted, "index.html");
            if (!index.isFile()) rollback(context, store.getString(CURRENT_VERSION, ""));
        }
    }

    static void rollback(Context context, String rejected) {
        SharedPreferences store = prefs(context);
        String previous = store.getString(PREVIOUS_PATH, "");
        SharedPreferences.Editor cap = capPrefs(context).edit();
        if (previous == null || previous.isEmpty()) cap.putString(WebView.CAP_SERVER_PATH, "");
        else cap.putString(WebView.CAP_SERVER_PATH, previous);
        cap.apply();
        SharedPreferences.Editor editor = store.edit();
        if (rejected != null && !rejected.isEmpty()) editor.putString(REJECTED_VERSION, rejected);
        editor.putBoolean(BOOT_PENDING, false);
        editor.putBoolean(AWAITING_BOOT, false);
        editor.remove(PENDING_PATH);
        editor.remove(PENDING_VERSION);
        editor.putString(CURRENT_VERSION, builtinWebVersion(context));
        editor.apply();
    }

    static void notifyReady(Context context) {
        SharedPreferences store = prefs(context);
        SharedPreferences.Editor editor = store.edit();
        editor.putBoolean(BOOT_PENDING, false);
        editor.putBoolean(AWAITING_BOOT, false);
        String pending = store.getString(PENDING_VERSION, "");
        editor.putString(CURRENT_VERSION, pending == null || pending.isEmpty() ? currentWebVersion(context) : pending);
        editor.remove(PENDING_PATH);
        editor.remove(PENDING_VERSION);
        editor.apply();
    }

    static void persistPending(Context context) throws Exception {
        SharedPreferences store = prefs(context);
        String path = store.getString(PENDING_PATH, "");
        if (path == null || path.isEmpty()) throw new Exception("No live update is ready");
        if (store.getBoolean(BOOT_PENDING, false) || store.getBoolean(AWAITING_BOOT, false)) return;
        String current = capPrefs(context).getString(WebView.CAP_SERVER_PATH, "");
        store.edit()
            .putString(PREVIOUS_PATH, current == null ? "" : current)
            .putBoolean(AWAITING_BOOT, true)
            .apply();
        capPrefs(context).edit().putString(WebView.CAP_SERVER_PATH, path).apply();
    }

    static void markBooting(Context context) {
        prefs(context).edit()
            .putBoolean(BOOT_PENDING, true)
            .putBoolean(AWAITING_BOOT, true)
            .apply();
    }

    static String downloadBundle(Context context, String urlString, String sha256, String version) throws Exception {
        if (urlString == null || !urlString.startsWith(ALLOWED_PREFIX) || urlString.contains("..")) {
            throw new Exception("bad url");
        }
        HttpURLConnection conn = (HttpURLConnection) new URL(urlString).openConnection();
        conn.setConnectTimeout(15000);
        conn.setReadTimeout(30000);
        conn.setInstanceFollowRedirects(true);
        conn.connect();
        int code = conn.getResponseCode();
        if (code < 200 || code >= 300) throw new Exception("download");
        File zipFile = new File(context.getCacheDir(), "lumina-live.zip");
        int total = 0;
        try (InputStream in = new BufferedInputStream(conn.getInputStream());
             FileOutputStream out = new FileOutputStream(zipFile)) {
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) != -1) {
                total += n;
                if (total > MAX_ZIP_BYTES) throw new Exception("too big");
                out.write(buf, 0, n);
            }
        } finally {
            conn.disconnect();
        }
        String digest = sha256File(zipFile);
        if (!digest.equalsIgnoreCase(sha256)) throw new Exception("hash");

        File dest = new File(context.getFilesDir(), "lumina_ota/lumina-" + version.replace("/", "-"));
        deleteTree(dest);
        unzip(zipFile, dest);
        if (!new File(dest, "index.html").isFile()) throw new Exception("missing index");
        prefs(context).edit()
            .putString(PENDING_PATH, dest.getAbsolutePath())
            .putString(PENDING_VERSION, version)
            .apply();
        return dest.getAbsolutePath();
    }

    private static void unzip(File zipFile, File dest) throws Exception {
        if (!dest.exists() && !dest.mkdirs()) throw new Exception("mkdir");
        String destPath = dest.getCanonicalPath();
        int total = 0;
        try (ZipInputStream zis = new ZipInputStream(new BufferedInputStream(new FileInputStream(zipFile)))) {
            ZipEntry entry;
            byte[] buf = new byte[8192];
            while ((entry = zis.getNextEntry()) != null) {
                String name = entry.getName();
                if (name.contains("..") || name.startsWith("/")) throw new Exception("zip slip");
                File out = new File(dest, name);
                String canonical = out.getCanonicalPath();
                if (!canonical.startsWith(destPath + File.separator) && !canonical.equals(destPath)) {
                    throw new Exception("zip slip");
                }
                if (entry.isDirectory()) {
                    if (!out.exists() && !out.mkdirs()) throw new Exception("mkdir");
                    continue;
                }
                File parent = out.getParentFile();
                if (parent != null && !parent.exists() && !parent.mkdirs()) throw new Exception("mkdir");
                try (FileOutputStream fos = new FileOutputStream(out)) {
                    int n;
                    while ((n = zis.read(buf)) != -1) {
                        total += n;
                        if (total > MAX_UNCOMPRESSED) throw new Exception("too big");
                        fos.write(buf, 0, n);
                    }
                }
            }
        }
    }

    private static String sha256File(File file) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        try (FileInputStream in = new FileInputStream(file)) {
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) != -1) digest.update(buf, 0, n);
        }
        StringBuilder sb = new StringBuilder();
        for (byte b : digest.digest()) sb.append(String.format("%02x", b));
        return sb.toString();
    }

    private static byte[] readAll(InputStream in) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[4096];
        int n;
        while ((n = in.read(buf)) != -1) out.write(buf, 0, n);
        return out.toByteArray();
    }

    static void deleteTree(File file) {
        if (file == null || !file.exists()) return;
        File[] kids = file.listFiles();
        if (kids != null) {
            for (File kid : kids) deleteTree(kid);
        }
        file.delete();
    }
}
