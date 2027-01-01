package eg.wahda.wnos;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.ClipData;
import android.content.ContentUris;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.view.KeyEvent;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

/** The whole game lives in assets/. It is served from a private address; the page itself never reaches the network.
    The only thing fetched is a newer version of the game, from its own GitHub page.
    The player's own songs are read from the phone, only after he agrees, and stay on it. */
public class Main extends Activity {
    private static final String HOST = "wahda.game";
    private static final int PICK = 7, ASK = 8;
    private WebView web;
    private ValueCallback<Uri[]> pick;
    private Uri shared;
    private int sharedNo;
    private boolean loaded;
    static Main me;
    private static final String HOME = "https://raw.githubusercontent.com/MustafaAswany/wahda-w-nos/", HUB = "https://github.com/MustafaAswany/wahda-w-nos/";
    private int want; // a version waiting for the player's permission
    private volatile boolean loading;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state); me = this; sweep();
        Window w = getWindow();
        w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) try { // draw behind the camera cut-out
            WindowManager.LayoutParams p = w.getAttributes();
            p.getClass().getField("layoutInDisplayCutoutMode").setInt(p, 1);
            w.setAttributes(p);
        } catch (Exception ignored) { }
        web = new WebView(this);
        web.setBackgroundColor(0xff8c0f20);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setHapticFeedbackEnabled(false);
        web.setLongClickable(false);
        web.setOnLongClickListener(new View.OnLongClickListener() { public boolean onLongClick(View v) { return true; } });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true); // files the player picks arrive as content addresses
        s.setSupportZoom(false);
        web.setWebViewClient(new Assets());
        web.setWebChromeClient(new Chooser());
        web.addJavascriptInterface(new App(), "WahdaApp");
        setContentView(web);
        full();
        web.loadUrl("https://" + HOST + "/index.html");
        take(getIntent());
    }

    /* ---------- a song sent from another app ---------- */
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); take(i); }
    private void take(Intent i) {
        if (i == null || i.getAction() == null) return; Uri u = null;
        if (Intent.ACTION_SEND.equals(i.getAction())) u = i.getParcelableExtra(Intent.EXTRA_STREAM); else if (Intent.ACTION_VIEW.equals(i.getAction())) u = i.getData();
        if (u == null || !"content".equals(u.getScheme())) return; shared = u; sharedNo++; tell();
    }
    private void tell() { if (loaded && shared != null) web.evaluateJavascript("window.WN&&WN.shared&&WN.shared(" + sharedNo + "," + JSONObject.quote(nameOf(shared)) + ")", null); }
    private String nameOf(Uri u) {
        Cursor c = null; try { c = getContentResolver().query(u, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null); if (c != null && c.moveToFirst() && c.getString(0) != null) return c.getString(0); } catch (Exception ignored) { } finally { if (c != null) c.close(); }
        return "song";
    }

    /* ---------- choosing files ---------- */
    private class Chooser extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (pick != null) pick.onReceiveValue(null); pick = cb;
            Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("*/*"); i.putExtra(Intent.EXTRA_MIME_TYPES, new String[] { "audio/*", "video/*", "application/ogg" }); i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
            try { startActivityForResult(i, PICK); return true; } catch (Exception e) { pick = null; return false; }
        }
    }
    @Override protected void onActivityResult(int code, int result, Intent d) {
        if (code != PICK) { super.onActivityResult(code, result, d); return; }
        if (pick == null) return; Uri[] u = null;
        if (result == RESULT_OK && d != null) { ClipData c = d.getClipData(); if (c != null) { u = new Uri[c.getItemCount()]; for (int k = 0; k < u.length; k++) u[k] = c.getItemAt(k).getUri(); } else if (d.getData() != null) u = new Uri[] { d.getData() }; }
        pick.onReceiveValue(u); pick = null;
    }

    /* ---------- the music already on the phone ---------- */
    private String permission() { return Build.VERSION.SDK_INT >= 33 ? "android.permission.READ_MEDIA_AUDIO" : "android.permission.READ_EXTERNAL_STORAGE"; }
    private boolean may() { return checkSelfPermission(permission()) == PackageManager.PERMISSION_GRANTED; }
    @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) { super.onRequestPermissionsResult(code, p, r); if (code == ASK) web.postDelayed(new Runnable() { public void run() { web.evaluateJavascript("window.WN&&WN.phoneOk&&WN.phoneOk(" + may() + ")", null); } }, 250); }
    public class App {
        @JavascriptInterface public boolean can() { return may(); }
        @JavascriptInterface public void upCheck() { new Thread(new Runnable() { public void run() { String t = null; try { t = Up.text(HOME + "main/update.json"); } catch (Exception e) { } js("window.WN&&WN.upd&&WN.upd.got(" + (t == null ? "null" : JSONObject.quote(t)) + ")"); } }).start(); }
        @JavascriptInterface public void upGet(String url, String sha, int v) { fetch(url, sha, v); }
        @JavascriptInterface public void upInstall(final int v) { runOnUiThread(new Runnable() { public void run() { install(v); } }); }
        @JavascriptInterface public void ask() { runOnUiThread(new Runnable() { public void run() { requestPermissions(new String[] { permission() }, ASK); } }); }
        @JavascriptInterface public String songs() {
            JSONArray out = new JSONArray(); Cursor c = null;
            try {
                c = getContentResolver().query(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, new String[] { "_id", "title", "artist", "duration", "_display_name" }, "duration >= 25000 AND (is_music != 0 OR duration >= 90000)", null, "date_added DESC");
                while (c != null && c.moveToNext() && out.length() < 3000) { JSONObject o = new JSONObject(); String by = c.getString(2), n = c.getString(4); o.put("id", c.getLong(0)); o.put("t", c.getString(1) == null ? n : c.getString(1)); o.put("by", by == null || by.startsWith("<unknown") ? "" : by); o.put("d", c.getLong(3)); o.put("n", n == null ? "song" : n); out.put(o); }
            } catch (Exception ignored) { } finally { if (c != null) c.close(); }
            return out.toString();
        }
    }

    /* ---------- a newer version ---------- */
    private int code() { try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { return 0; } }
    private File box() { File d = new File(getFilesDir(), "up"); d.mkdirs(); return d; }
    private File apk(int v) { return new File(box(), v + ".apk"); }
    private void sweep() { File[] L = box().listFiles(); int now = code(); if (L != null) for (File f : L) { int v = 0; try { v = Integer.parseInt(f.getName().replace(".apk", "")); } catch (NumberFormatException e) { } if (v <= now) f.delete(); } }
    private void js(final String s) { runOnUiThread(new Runnable() { public void run() { if (web != null) web.evaluateJavascript(s, null); } }); }
    void say(String k, double v) { js("window.WN&&WN.upd&&WN.upd.step('" + k + "'," + v + ")"); }
    private boolean trusted() { if (Build.VERSION.SDK_INT < 26) return true; try { return (Boolean) PackageManager.class.getMethod("canRequestPackageInstalls").invoke(getPackageManager()); } catch (Exception e) { return true; } }
    private void fetch(final String url, final String sha, final int v) {
        if (loading) return; loading = true;
        new Thread(new Runnable() { public void run() {
            try {
                if (!(url.startsWith(HOME) || url.startsWith(HUB)) || v <= code()) throw new Up.Bad("where");
                final File f = apk(v); final long[] last = { 0 };
                if (!f.exists() || !sha.equals(Up.sha(f))) Up.file(url, f, sha, new Up.Step() { public void at(long done, long all) { long n = System.currentTimeMillis(); if (all > 0 && n - last[0] > 120) { last[0] = n; say("pct", Math.round(1000.0 * done / all) / 1000.0); } } });
                say("ready", 0);
            } catch (Up.Bad e) { say("bad", 0); } catch (Exception e) { say(box().getUsableSpace() < 40000000L ? "space" : "net", 0); } finally { loading = false; }
        } }).start();
    }
    private void install(final int v) {
        if (!trusted()) { want = v; say("allow", 0); try { startActivity(new Intent("android.settings.MANAGE_UNKNOWN_APP_SOURCES", Uri.parse("package:" + getPackageName()))); } catch (Exception e) { say("fail", 0); } return; }
        want = 0;
        new Thread(new Runnable() { public void run() {
            PackageInstaller.Session s = null; PackageInstaller pi = getPackageManager().getPackageInstaller();
            try {
                File f = apk(v); PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL); p.setAppPackageName(getPackageName()); p.setSize(f.length());
                int id = pi.createSession(p); s = pi.openSession(id);
                InputStream in = new FileInputStream(f); OutputStream o = s.openWrite("game", 0, f.length());
                try { byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) o.write(b, 0, n); s.fsync(o); } finally { in.close(); o.close(); }
                int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? 0x02000000 : 0); // the installer writes its answer into it
                s.commit(PendingIntent.getBroadcast(Main.this, id, new Intent(Main.this, Done.class), flags).getIntentSender()); s.close();
            } catch (Exception e) { if (s != null) try { s.abandon(); } catch (Exception x) { } say(box().getUsableSpace() < 40000000L ? "space" : "fail", 0); }
        } }).start();
    }

    private void full() {
        web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override public void onWindowFocusChanged(boolean has) { super.onWindowFocusChanged(has); if (has) full(); }
    @Override protected void onPause() { web.evaluateJavascript("window.WN&&WN.hide&&WN.hide()", null); super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); web.evaluateJavascript("window.WN&&WN.show&&WN.show()", null); if (want > 0 && trusted()) install(want); }
    @Override protected void onDestroy() { if (me == this) me = null; WebView w = web; web = null; w.destroy(); super.onDestroy(); }

    /** Back closes what is open; on the first page it leaves the game. */
    @Override public boolean onKeyDown(int code, KeyEvent e) {
        if (code != KeyEvent.KEYCODE_BACK) return super.onKeyDown(code, e);
        web.evaluateJavascript("(window.WN&&WN.back)?WN.back():false", new ValueCallback<String>() { public void onReceiveValue(String v) { if (!"true".equals(v)) moveTaskToBack(true); } });
        return true;
    }

    private class Assets extends WebViewClient {
        private final Map<String, String> mime = new HashMap<String, String>();
        Assets() {
            String[] m = { "html", "text/html", "css", "text/css", "js", "application/javascript", "json", "application/json", "webp", "image/webp", "mp3", "audio/mpeg", "woff2", "font/woff2" };
            for (int i = 0; i < m.length; i += 2) mime.put(m[i], m[i + 1]);
        }
        @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return true; }
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            if (!HOST.equals(r.getUrl().getHost())) return none(403, "Blocked");
            String path = r.getUrl().getPath(); if (path == null || path.length() < 2) path = "/index.html";
            if (path.startsWith("/_media/")) try { return song(ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, Long.parseLong(path.substring(8)))); } catch (NumberFormatException e) { return none(404, "Not Found"); }
            if (path.startsWith("/_shared/")) return shared == null ? none(404, "Not Found") : song(shared);
            String ext = path.substring(path.lastIndexOf('.') + 1), type = mime.get(ext);
            try {
                InputStream in = getAssets().open(path.substring(1));
                Map<String, String> h = new HashMap<String, String>(); h.put("Cache-Control", "no-cache"); h.put("Access-Control-Allow-Origin", "*");
                boolean text = type != null && (type.startsWith("text") || type.startsWith("application"));
                return new WebResourceResponse(type == null ? "application/octet-stream" : type, text ? "utf-8" : null, 200, "OK", h, in);
            } catch (IOException e) { return none(404, "Not Found"); }
        }
        @Override public void onPageFinished(WebView v, String url) { loaded = true; tell(); }
        private WebResourceResponse song(Uri u) {
            try { InputStream in = getContentResolver().openInputStream(u); if (in == null) return none(404, "Not Found"); String t = getContentResolver().getType(u); Map<String, String> h = new HashMap<String, String>(); h.put("Cache-Control", "no-store"); return new WebResourceResponse(t == null ? "audio/mpeg" : t, null, 200, "OK", h, in); }
            catch (Exception e) { return none(404, "Not Found"); }
        }
        private WebResourceResponse none(int code, String why) { return new WebResourceResponse("text/plain", "utf-8", code, why, new HashMap<String, String>(), new ByteArrayInputStream(new byte[0])); }
    }
}
