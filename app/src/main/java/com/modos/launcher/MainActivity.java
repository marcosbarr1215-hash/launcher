package com.modos.launcher;

import android.app.Activity;
import android.app.role.RoleManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.text.Collator;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class MainActivity extends Activity {
    private static final int REQUEST_HOME = 1;
    private WebView web;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0b0c0e"));

        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setTextZoom(100);

        web.addJavascriptInterface(new Bridge(), "Android");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true; // solo se muestra la interfaz local
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (!"appicon.local".equals(request.getUrl().getHost())) return null;
                return icon(request.getUrl().getLastPathSegment());
            }
        });
        web.loadUrl("file:///android_asset/www/index.html");
        setContentView(web);
    }

    private WebResourceResponse icon(String pkg) {
        try {
            Drawable drawable = getPackageManager().getApplicationIcon(pkg);
            Bitmap bitmap = Bitmap.createBitmap(96, 96, Bitmap.Config.ARGB_8888);
            Canvas canvas = new Canvas(bitmap);
            drawable.setBounds(0, 0, 96, 96);
            drawable.draw(canvas);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, out);
            return new WebResourceResponse("image/png", null, new ByteArrayInputStream(out.toByteArray()));
        } catch (PackageManager.NameNotFoundException e) {
            return null;
        }
    }

    private void js(String function) {
        if (web != null) web.evaluateJavascript("window." + function + " && window." + function + "()", null);
    }

    @Override
    protected void onResume() {
        super.onResume();
        js("onAndroidResume");
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (intent.hasCategory(Intent.CATEGORY_HOME)) js("onHomePressed");
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        js("onAndroidBack"); // un launcher no se cierra con "Atrás"
    }

    private boolean isDefaultHome() {
        Intent home = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME);
        ResolveInfo info = getPackageManager().resolveActivity(home, PackageManager.MATCH_DEFAULT_ONLY);
        return info != null && getPackageName().equals(info.activityInfo.packageName);
    }

    private void openHomeSettings() {
        startActivity(new Intent(Settings.ACTION_HOME_SETTINGS));
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQUEST_HOME && resultCode != RESULT_OK) openHomeSettings();
    }

    private String resolvePackage(Intent intent) {
        ResolveInfo info = getPackageManager().resolveActivity(intent, PackageManager.MATCH_DEFAULT_ONLY);
        return info == null ? "" : info.activityInfo.packageName;
    }

    private class Bridge {
        private SharedPreferences prefs() {
            return getSharedPreferences("modos", MODE_PRIVATE);
        }

        @JavascriptInterface
        public String getApps() {
            PackageManager pm = getPackageManager();
            Intent main = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
            Set<String> seen = new HashSet<>();
            seen.add(getPackageName());
            List<String[]> apps = new ArrayList<>();
            for (ResolveInfo info : pm.queryIntentActivities(main, 0)) {
                String pkg = info.activityInfo.packageName;
                if (seen.add(pkg)) apps.add(new String[]{pkg, info.loadLabel(pm).toString()});
            }
            Collator collator = Collator.getInstance();
            apps.sort((a, b) -> collator.compare(a[1], b[1]));

            JSONArray result = new JSONArray();
            try {
                for (String[] app : apps) {
                    result.put(new JSONObject().put("pkg", app[0]).put("name", app[1]));
                }
            } catch (JSONException e) {
                throw new IllegalStateException(e);
            }
            return result.toString();
        }

        @JavascriptInterface
        public boolean launch(String pkg) {
            Intent intent = getPackageManager().getLaunchIntentForPackage(pkg);
            if (intent == null) return false;
            runOnUiThread(() -> startActivity(intent));
            return true;
        }

        @JavascriptInterface
        public String cameraPackage() {
            return resolvePackage(new Intent(MediaStore.INTENT_ACTION_STILL_IMAGE_CAMERA));
        }

        @JavascriptInterface
        public String dialerPackage() {
            return resolvePackage(new Intent(Intent.ACTION_DIAL));
        }

        @JavascriptInterface
        public void save(String json) {
            prefs().edit().putString("state", json).apply();
        }

        @JavascriptInterface
        public String load() {
            return prefs().getString("state", "");
        }

        @JavascriptInterface
        public boolean isDefault() {
            return isDefaultHome();
        }

        @JavascriptInterface
        public void requestDefault() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    RoleManager roles = getSystemService(RoleManager.class);
                    if (roles.isRoleAvailable(RoleManager.ROLE_HOME) && !roles.isRoleHeld(RoleManager.ROLE_HOME)) {
                        startActivityForResult(roles.createRequestRoleIntent(RoleManager.ROLE_HOME), REQUEST_HOME);
                        return;
                    }
                }
                openHomeSettings();
            });
        }
    }
}
