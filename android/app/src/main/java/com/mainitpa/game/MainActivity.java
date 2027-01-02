package com.mainitpa.game;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.Locale;

/** Shows the game, which is packed inside the app, and gives it the few phone features a page cannot reach. */
public class MainActivity extends Activity {
    // Google keeps this address free for pages packed inside apps. Saved progress belongs to it, so never change it.
    private static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/index.html";

    private FrameLayout frame;
    private WebView web;
    private String edges = "";
    private int restarts;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        frame = new FrameLayout(this);
        setContentView(frame);
        ViewCompat.setOnApplyWindowInsetsListener(frame, (v, all) -> {
            v.setPadding(0, 0, 0, all.getInsets(WindowInsetsCompat.Type.ime()).bottom); // the keyboard pushes the page up
            Insets cut = all.getInsets(WindowInsetsCompat.Type.displayCutout());
            float d = getResources().getDisplayMetrics().density;
            edges = String.format(Locale.US, "window.APPSHELL&&APPSHELL.edges(%.1f,%.1f,%.1f,%.1f)", cut.left / d, cut.top / d, cut.right / d, cut.bottom / d);
            if (web != null) web.evaluateJavascript(edges, null);
            return WindowInsetsCompat.CONSUMED;
        });
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        open();
    }

    private void open() {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.sky));
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100); // the game sizes its own text to fit each screen
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Phone(), "PHONE");
        web.setWebViewClient(new Files());
        frame.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.loadUrl(HOME);
        web.requestFocus();
    }

    /** The page closes whatever is open and answers true; on the main menu there is nothing to close. */
    private void back() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("!!(window.APPSHELL&&APPSHELL.back())", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }

    @SuppressLint("GestureBackNavigation") // newer versions use the callback registered in onCreate
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { back(); } // Android 12 and older

    private void hideBars() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }

    @Override public void onWindowFocusChanged(boolean has) { super.onWindowFocusChanged(has); if (has) hideBars(); }
    @Override protected void onPause() { if (web != null) web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); }
    @Override protected void onDestroy() { if (web != null) { frame.removeAllViews(); web.destroy(); web = null; } super.onDestroy(); }

    private void start(Intent i) { try { startActivity(i); } catch (ActivityNotFoundException ignored) { } }

    private class Files extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl();
            if (!HOST.equals(u.getHost())) return null; // the leaderboard
            String path = u.getPath() == null || "/".equals(u.getPath()) ? "/index.html" : u.getPath();
            try {
                return new WebResourceResponse(type(path), "utf-8", 200, "OK", Collections.singletonMap("Cache-Control", "no-cache"), getAssets().open("www" + path));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
        }
        private String type(String p) {
            if (p.endsWith(".html")) return "text/html";
            if (p.endsWith(".js")) return "text/javascript";
            if (p.endsWith(".css")) return "text/css";
            if (p.endsWith(".webp")) return "image/webp";
            if (p.endsWith(".png")) return "image/png";
            if (p.endsWith(".woff2")) return "font/woff2";
            return "application/octet-stream";
        }
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
            if (HOST.equals(q.getUrl().getHost())) return false;
            if ("https".equals(q.getUrl().getScheme())) start(new Intent(Intent.ACTION_VIEW, q.getUrl())); // other pages open in the browser, never in here
            return true;
        }
        @Override public void onPageFinished(WebView v, String url) { if (!edges.isEmpty()) v.evaluateJavascript(edges, null); }
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { // low memory: open the game again instead of closing
            frame.removeView(v); v.destroy(); web = null;
            if (!isFinishing() && ++restarts <= 3) open(); else finish(); // but never in an endless loop
            return true;
        }
    }

    private class Phone {
        @JavascriptInterface public void copy(String text) {
            runOnUiThread(() -> getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Mainit Pa!", text)));
        }
        @JavascriptInterface public boolean share(String text, String jpeg) {
            try {
                File dir = new File(getCacheDir(), "share"), f = new File(dir, "mainit-pa-score.jpg");
                if (!dir.isDirectory() && !dir.mkdirs()) return false;
                try (FileOutputStream o = new FileOutputStream(f)) { o.write(Base64.decode(jpeg, Base64.DEFAULT)); }
                Uri u = FileProvider.getUriForFile(MainActivity.this, "com.mainitpa.game.share", f);
                Intent i = new Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, u).putExtra(Intent.EXTRA_TEXT, text).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(ClipData.newRawUri(null, u));
                runOnUiThread(() -> start(Intent.createChooser(i, null)));
                return true;
            } catch (IOException | IllegalArgumentException e) { return false; }
        }
        @JavascriptInterface public void email(String to, String subject, String body) {
            runOnUiThread(() -> start(new Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:")).putExtra(Intent.EXTRA_EMAIL, new String[]{to}).putExtra(Intent.EXTRA_SUBJECT, subject).putExtra(Intent.EXTRA_TEXT, body)));
        }
    }
}
