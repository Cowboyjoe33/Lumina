package com.loadlink.lumina;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.plugin.WebView;

@CapacitorPlugin(name = "LuminaUpdates")
public class LuminaUpdatesPlugin extends Plugin {
    private static final String APP_STORE_URL = "https://apps.apple.com/us/app/id6848709779";

    @Override
    public void load() {
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            if (!LuminaUpdateStore.prefs(getContext()).getBoolean(LuminaUpdateStore.BOOT_PENDING, false)) return;
            String rejected = LuminaUpdateStore.prefs(getContext()).getString(LuminaUpdateStore.PENDING_VERSION, "");
            LuminaUpdateStore.rollback(getContext(), rejected);
            String restore = LuminaUpdateStore.capPrefs(getContext()).getString(WebView.CAP_SERVER_PATH, "");
            if (restore != null && !restore.isEmpty()) getBridge().setServerBasePath(restore);
            else getBridge().setServerAssetPath("public");
        }, 20000);
    }

    @PluginMethod
    public void getInfo(PluginCall call) {
        JSObject ret = new JSObject();
        String version = "1.1.0";
        String build = "2";
        try {
            PackageInfo info = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
            if (info.versionName != null) version = info.versionName;
            build = String.valueOf(info.getLongVersionCode());
        } catch (Exception ignored) {}
        ret.put("platform", "android");
        ret.put("nativeVersion", version);
        ret.put("nativeBuild", build);
        ret.put("webVersion", LuminaUpdateStore.currentWebVersion(getContext()));
        ret.put("rejectedVersion", LuminaUpdateStore.prefs(getContext()).getString(LuminaUpdateStore.REJECTED_VERSION, ""));
        ret.put("debug", (getContext().getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        call.resolve(ret);
    }

    @PluginMethod
    public void downloadBundle(PluginCall call) {
        String url = call.getString("url", "");
        String sha = call.getString("sha256", "");
        String version = call.getString("version", "");
        try {
            String path = LuminaUpdateStore.downloadBundle(getContext(), url, sha, version);
            JSObject ret = new JSObject();
            ret.put("path", path);
            ret.put("version", version);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Could not download the live update");
        }
    }

    @PluginMethod
    public void persistPending(PluginCall call) {
        try {
            LuminaUpdateStore.persistPending(getContext());
            call.resolve();
        } catch (Exception e) {
            call.reject("No live update is ready");
        }
    }

    @PluginMethod
    public void applyPending(PluginCall call) {
        try {
            LuminaUpdateStore.persistPending(getContext());
            LuminaUpdateStore.markBooting(getContext());
            String path = LuminaUpdateStore.prefs(getContext()).getString(LuminaUpdateStore.PENDING_PATH, "");
            if (path == null || path.isEmpty()) {
                call.reject("No live update is ready");
                return;
            }
            getBridge().setServerBasePath(path);
            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                if (!LuminaUpdateStore.prefs(getContext()).getBoolean(LuminaUpdateStore.BOOT_PENDING, false)) return;
                String rejected = LuminaUpdateStore.prefs(getContext()).getString(LuminaUpdateStore.PENDING_VERSION, "");
                LuminaUpdateStore.rollback(getContext(), rejected);
                String restore = LuminaUpdateStore.capPrefs(getContext()).getString(WebView.CAP_SERVER_PATH, "");
                if (restore != null && !restore.isEmpty()) getBridge().setServerBasePath(restore);
                else getBridge().setServerAssetPath("public");
            }, 20000);
            call.resolve();
        } catch (Exception e) {
            call.reject("No live update is ready");
        }
    }

    @PluginMethod
    public void notifyReady(PluginCall call) {
        LuminaUpdateStore.notifyReady(getContext());
        call.resolve();
    }

    @PluginMethod
    public void openUrl(PluginCall call) {
        String url = call.getString("url", "");
        if (!APP_STORE_URL.equals(url)) {
            call.reject("That link is not allowed");
            return;
        }
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(intent);
        call.resolve();
    }
}
