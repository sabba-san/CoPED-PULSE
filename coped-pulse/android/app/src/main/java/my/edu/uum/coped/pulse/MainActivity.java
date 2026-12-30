package my.edu.uum.coped.pulse;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.pdf.PdfDocument;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.MimeTypeMap;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.webkit.WebViewAssetLoader;

import com.google.android.libraries.identity.googleid.GetGoogleIdOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.FutureTask;
import java.util.concurrent.TimeUnit;

/**
 * Main Android WebView host for CoPED PULSE with:
 * - HTTPS asset origin via WebViewAssetLoader (valid Referer for YouTube embeds)
 * - Native fullscreen video playback (onShowCustomView / onHideCustomView)
 * - Camera/file upload support for Hybrid Paper-Scan worksheets
 * - Session cookie persistence and hardware back-button routing
 */
public class MainActivity extends AppCompatActivity {

    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String NATIVE_PREFS = "coped_pulse_native";
    private static final String PREF_DARK_BARS = "dark_bars";
    /** System bars match the web canvas: --bg-canvas light #F8FAFC / dark #0F172A. */
    private static final int LIGHT_CANVAS = Color.parseColor("#F8FAFC");
    private static final int DARK_CANVAS = Color.parseColor("#0F172A");
    private static final String SHELL_ASSET_URL = "https://" + ASSET_HOST + "/assets/index.html";
    private static final List<String> YOUTUBE_EMBED_DOMAINS = Arrays.asList(
        "youtube.com",
        "youtube-nocookie.com",
        "ytimg.com",
        "googlevideo.com"
    );

    /** The files an instructor can upload; nothing else is ever handed to another app. */
    private static final List<String> MATERIAL_TYPES = Arrays.asList("pdf", "doc", "docx", "ppt", "pptx");

    private FrameLayout rootContainer;
    private WebView webView;
    private TextToSpeech textToSpeech;
    /** Set on the main thread, read by the bridge thread. */
    private volatile boolean isVoiceReady;
    private View customView;
    private WebChromeClient.CustomViewCallback customViewCallback;
    private ValueCallback<Uri[]> filePathCallback;
    private Uri cameraImageUri;
    private String activeHost;
    /** Main-frame URL, updated on the UI thread so bridge calls (binder thread) can check the origin. */
    private volatile String mainFrameUrl = SHELL_ASSET_URL;
    private String[] pendingMimeTypes = new String[0];
    private boolean pendingCaptureEnabled;

    private final ActivityResultLauncher<Intent> fileChooserLauncher =
        registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), result -> {
            if (filePathCallback == null) {
                return;
            }
            Uri[] results = null;
            if (result.getResultCode() == RESULT_OK) {
                Intent data = result.getData();
                if (data != null && (data.getData() != null || data.getClipData() != null)) {
                    if (data.getClipData() != null) {
                        int count = data.getClipData().getItemCount();
                        results = new Uri[count];
                        for (int i = 0; i < count; i++) {
                            results[i] = data.getClipData().getItemAt(i).getUri();
                        }
                    } else {
                        results = new Uri[]{data.getData()};
                    }
                } else if (cameraImageUri != null) {
                    results = new Uri[]{cameraImageUri};
                }
            }
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
            cameraImageUri = null;
        });

    private final ActivityResultLauncher<String> cameraPermissionLauncher =
        registerForActivityResult(new ActivityResultContracts.RequestPermission(), granted -> launchFileChooser());

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (savedInstanceState == null) {
            deleteAll(sharedDir().listFiles());
        }

        rootContainer = new FrameLayout(this);
        rootContainer.setLayoutParams(new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        ));

        webView = new WebView(this);
        webView.setLayoutParams(new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        ));
        rootContainer.addView(webView);
        setContentView(rootContainer);
        // Apply the last theme the web app reported so dark users never see white bars on launch.
        applySystemBarTheme(isDarkBarsSaved());

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        // App loads over https://appassets.androidplatform.net via WebViewAssetLoader, so no file:// access is needed.
        settings.setAllowFileAccess(false);
        settings.setLoadsImagesAutomatically(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(webView, true);

        setUpVoice();
        webView.addJavascriptInterface(new CertificateBridge(), "CopedNative");

        final WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
            .setDomain(ASSET_HOST)
            .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
            .build();

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (request != null && request.getUrl() != null
                    && ASSET_HOST.equalsIgnoreCase(request.getUrl().getHost())) {
                    return assetLoader.shouldInterceptRequest(request.getUrl());
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase() : "";
                String host = uri.getHost() != null ? uri.getHost().toLowerCase() : "";

                if ("file".equals(scheme) || ASSET_HOST.equalsIgnoreCase(host)) {
                    return false;
                }
                if (!"http".equals(scheme) && !"https".equals(scheme)) {
                    openExternal(uri);
                    return true;
                }
                // Allow embedded YouTube iframes to load in-frame; open user-clicked non-embed links externally
                if (!request.isForMainFrame()) {
                    if (isAllowedYouTubeHost(host)) {
                        String path = uri.getPath() != null ? uri.getPath() : "";
                        if (request.hasGesture() && !path.startsWith("/embed/")) {
                            openExternal(uri);
                            return true;
                        }
                        return false;
                    }
                    if (request.hasGesture()) {
                        openExternal(uri);
                        return true;
                    }
                    return false;
                }
                // Explicit main-frame external links (e.g. "Open in YouTube" fallback) open externally
                if (activeHost != null && host.equalsIgnoreCase(activeHost)) {
                    return false;
                }
                openExternal(uri);
                return true;
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                super.onPageStarted(view, url, favicon);
                mainFrameUrl = url;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                mainFrameUrl = url;
                super.onPageFinished(view, url);
                Uri uri = Uri.parse(url);
                if (("http".equals(uri.getScheme()) || "https".equals(uri.getScheme()))
                    && uri.getHost() != null
                    && !ASSET_HOST.equalsIgnoreCase(uri.getHost())) {
                    activeHost = uri.getHost();
                }
                CookieManager.getInstance().flush();
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (request.isForMainFrame() && !ASSET_HOST.equalsIgnoreCase(request.getUrl().getHost())) {
                    view.loadUrl(SHELL_ASSET_URL);
                }
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                if (customView != null) {
                    exitFullscreenVideo();
                }
                customView = view;
                customViewCallback = callback;
                customView.setBackgroundColor(Color.BLACK);

                rootContainer.addView(
                    customView,
                    new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                    )
                );
                webView.setVisibility(View.GONE);
                setSystemBarsVisible(false);
                setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
            }

            @Override
            public void onHideCustomView() {
                exitFullscreenVideo();
            }

            @Override
            public boolean onShowFileChooser(
                WebView webView,
                ValueCallback<Uri[]> callback,
                FileChooserParams fileChooserParams
            ) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                pendingMimeTypes = toMimeTypes(fileChooserParams.getAcceptTypes());
                pendingCaptureEnabled = fileChooserParams.isCaptureEnabled();

                if (pendingCaptureEnabled
                    && ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.CAMERA)
                    != PackageManager.PERMISSION_GRANTED) {
                    cameraPermissionLauncher.launch(Manifest.permission.CAMERA);
                } else {
                    launchFileChooser();
                }
                return true;
            }
        });

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (customView != null) {
                    exitFullscreenVideo();
                    return;
                }
                webView.evaluateJavascript(
                    "(function(){ return window.__copedHandleBack ? window.__copedHandleBack() : false; })()",
                    value -> {
                        if ("true".equals(value)) {
                            return;
                        }
                        if (webView.canGoBack()) {
                            webView.goBack();
                        } else {
                            setEnabled(false);
                            getOnBackPressedDispatcher().onBackPressed();
                            setEnabled(true);
                        }
                    }
                );
            }
        });

        webView.loadUrl(SHELL_ASSET_URL);
    }

    private boolean isAllowedYouTubeHost(String host) {
        if (host == null || host.isEmpty()) {
            return false;
        }
        for (String domain : YOUTUBE_EMBED_DOMAINS) {
            if (host.equals(domain) || host.endsWith("." + domain)) {
                return true;
            }
        }
        return false;
    }

    private void exitFullscreenVideo() {
        if (customView == null) {
            return;
        }
        rootContainer.removeView(customView);
        customView = null;
        webView.setVisibility(View.VISIBLE);
        setSystemBarsVisible(true);
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
        if (customViewCallback != null) {
            customViewCallback.onCustomViewHidden();
            customViewCallback = null;
        }
    }

    private void setSystemBarsVisible(boolean visible) {
        WindowInsetsControllerCompat controller =
            WindowCompat.getInsetsController(getWindow(), rootContainer);
        if (controller == null) {
            return;
        }
        if (visible) {
            controller.show(WindowInsetsCompat.Type.systemBars());
            applySystemBarTheme(isDarkBarsSaved());
        } else {
            controller.setSystemBarsBehavior(
                WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            );
            controller.hide(WindowInsetsCompat.Type.systemBars());
        }
    }

    private boolean isSystemNightMode() {
        int night = getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        return night == Configuration.UI_MODE_NIGHT_YES;
    }

    /** uiMode is in configChanges, so push the phone's light/dark switch to the web app ourselves. */
    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        if (webView != null) {
            webView.evaluateJavascript(
                "window.__copedSetSystemDark&&window.__copedSetSystemDark(" + isSystemNightMode() + ")",
                null
            );
        }
    }

    private boolean isDarkBarsSaved() {
        return getSharedPreferences(NATIVE_PREFS, MODE_PRIVATE).getBoolean(PREF_DARK_BARS, false);
    }

    /** Colour the status + navigation bars (and WebView backdrop) to match the in-app theme. */
    private void applySystemBarTheme(boolean dark) {
        int canvas = dark ? DARK_CANVAS : LIGHT_CANVAS;
        getWindow().setStatusBarColor(canvas);
        getWindow().setNavigationBarColor(canvas);
        if (rootContainer != null) {
            rootContainer.setBackgroundColor(canvas);
            WindowInsetsControllerCompat controller =
                WindowCompat.getInsetsController(getWindow(), rootContainer);
            if (controller != null) {
                controller.setAppearanceLightStatusBars(!dark);
                controller.setAppearanceLightNavigationBars(!dark);
            }
        }
        if (webView != null) {
            webView.setBackgroundColor(canvas);
        }
    }

    /** Copies handed to other apps (certificates, materials). Emptied when the app starts. */
    private File sharedDir() {
        File dir = new File(getCacheDir(), "shared");
        dir.mkdirs();
        return dir;
    }

    private static void deleteAll(File[] files) {
        if (files != null) {
            for (File file : files) {
                file.delete();
            }
        }
    }

    private void launchFileChooser() {
        List<Intent> extraIntents = new ArrayList<>();

        if (pendingCaptureEnabled
            && ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
            == PackageManager.PERMISSION_GRANTED) {
            Intent cameraIntent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
            deleteAll(getCacheDir().listFiles((dir, name) -> name.startsWith("worksheet_")));
            try {
                File photoFile = File.createTempFile("worksheet_", ".jpg", getCacheDir());
                cameraImageUri = FileProvider.getUriForFile(
                    this,
                    getPackageName() + ".fileprovider",
                    photoFile
                );
                cameraIntent.putExtra(MediaStore.EXTRA_OUTPUT, cameraImageUri);
                extraIntents.add(cameraIntent);
            } catch (IOException ignored) {
                cameraImageUri = null;
            }
        }

        Intent contentIntent = new Intent(Intent.ACTION_GET_CONTENT);
        contentIntent.addCategory(Intent.CATEGORY_OPENABLE);
        contentIntent.setType("*/*");
        if (pendingMimeTypes.length > 0) {
            contentIntent.putExtra(Intent.EXTRA_MIME_TYPES, pendingMimeTypes);
        }

        Intent chooser = Intent.createChooser(contentIntent, pendingCaptureEnabled ? "Take a photo or choose a file" : "Choose a file");
        if (!extraIntents.isEmpty()) {
            chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS, extraIntents.toArray(new Intent[0]));
        }

        try {
            fileChooserLauncher.launch(chooser);
        } catch (Exception e) {
            if (filePathCallback != null) {
                filePathCallback.onReceiveValue(null);
                filePathCallback = null;
            }
        }
    }

    /** Maps an <input accept> list (".docx", "image/*", comma-joined entries) to MIME types; empty means any file. */
    private static String[] toMimeTypes(String[] acceptTypes) {
        List<String> mimeTypes = new ArrayList<>();
        if (acceptTypes == null) {
            return new String[0];
        }
        for (String entry : acceptTypes) {
            if (entry == null) {
                continue;
            }
            for (String token : entry.split(",")) {
                String type = token.trim().toLowerCase();
                if (type.startsWith(".")) {
                    type = MimeTypeMap.getSingleton().getMimeTypeFromExtension(type.substring(1));
                }
                if (type != null && type.contains("/") && !mimeTypes.contains(type)) {
                    mimeTypes.add(type);
                }
            }
        }
        return mimeTypes.toArray(new String[0]);
    }

    /** Bridge calls are only honoured while the main frame shows the bundled app origin. */
    private boolean isAppOrigin() {
        Uri uri = Uri.parse(mainFrameUrl == null ? "" : mainFrameUrl);
        return "https".equals(uri.getScheme()) && ASSET_HOST.equalsIgnoreCase(uri.getHost());
    }

    private void openExternal(Uri uri) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (Exception ignored) {
        }
    }

    // shortcut: addJavascriptInterface is visible to every frame and the origin check only covers the
    // main frame; move to WebViewCompat.addWebMessageListener once the JS callers can go async.
    private final class CertificateBridge {
        /** The phone's dark mode; the WebView's prefers-color-scheme follows the (light) app theme instead. */
        @JavascriptInterface
        public boolean isSystemDark() {
            if (!isAppOrigin()) {
                return false;
            }
            return isSystemNightMode();
        }

        /** Called by the web app whenever its Light/Dark appearance changes. */
        @JavascriptInterface
        public void setSystemBarTheme(boolean dark) {
            if (!isAppOrigin()) {
                return;
            }
            SharedPreferences.Editor editor =
                getSharedPreferences(NATIVE_PREFS, MODE_PRIVATE).edit();
            editor.putBoolean(PREF_DARK_BARS, dark).apply();
            runOnUiThread(() -> applySystemBarTheme(dark));
        }

        /** Whether the phone has a voice for this language, such as ms-MY. */
        @JavascriptInterface
        public boolean canSpeak(String languageTag) {
            return isAppOrigin() && isVoiceReady && languageTag != null
                && textToSpeech.isLanguageAvailable(Locale.forLanguageTag(languageTag)) >= TextToSpeech.LANG_AVAILABLE;
        }

        /** Reads lesson text aloud, then calls window.__onSpeechDone. Replaces whatever is being read. */
        @JavascriptInterface
        public boolean speak(String text, String languageTag) {
            if (!canSpeak(languageTag) || text == null || text.length() > TextToSpeech.getMaxSpeechInputLength()) {
                return false;
            }
            textToSpeech.setLanguage(Locale.forLanguageTag(languageTag));
            return textToSpeech.speak(text, TextToSpeech.QUEUE_FLUSH, null, "lesson") == TextToSpeech.SUCCESS;
        }

        @JavascriptInterface
        public void stopSpeaking() {
            if (isAppOrigin() && isVoiceReady) {
                textToSpeech.stop();
            }
        }

        @JavascriptInterface
        public boolean saveCertificatePdf(String base64Png, String rawFileName) {
            byte[] pdfBytes = isAppOrigin() ? certificatePdf(base64Png) : null;
            return pdfBytes != null
                && saveToDownloads(pdfBytes, pdfFileName(rawFileName), "application/pdf", "Save or Share Certificate", true);
        }

        /** Opens the phone's share sheet (WhatsApp, Gmail, Drive...) with the certificate PDF attached. */
        @JavascriptInterface
        public boolean shareCertificatePdf(String base64Png, String rawFileName) {
            byte[] pdfBytes = isAppOrigin() ? certificatePdf(base64Png) : null;
            return pdfBytes != null
                && shareFile(pdfBytes, pdfFileName(rawFileName), "application/pdf", "Share Certificate");
        }

        /**
         * Receives a course material in pieces, because one string for a 15 MB file could run out of memory.
         * Call with isFirst for the first piece, then openMaterial with the same name.
         */
        @JavascriptInterface
        public boolean writeMaterial(String rawFileName, String base64, boolean isFirst) {
            if (!isAppOrigin() || base64 == null || materialMime(rawFileName) == null) {
                return false;
            }
            try (FileOutputStream out = new FileOutputStream(new File(sharedDir(), safeName(rawFileName)), !isFirst)) {
                out.write(Base64.decode(base64, Base64.DEFAULT));
                return true;
            } catch (IOException | IllegalArgumentException e) {
                return false;
            }
        }

        /** Opens the material in the phone's PDF, Word or PowerPoint app. False when no app can open it. */
        @JavascriptInterface
        public boolean openMaterial(String rawFileName) {
            String mime = materialMime(rawFileName);
            if (!isAppOrigin() || mime == null) {
                return false;
            }
            FutureTask<Boolean> open = new FutureTask<>(() -> {
                Intent view = new Intent(Intent.ACTION_VIEW);
                view.setDataAndType(sharedUri(new File(sharedDir(), safeName(rawFileName))), mime);
                view.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                startActivity(view);
                return true;
            });
            runOnUiThread(open);
            try {
                return open.get(5, TimeUnit.SECONDS);
            } catch (Exception e) {
                return false;
            }
        }

        private String safeName(String rawFileName) {
            return rawFileName.trim().replaceAll("[^A-Za-z0-9._-]", "_");
        }

        private String materialMime(String rawFileName) {
            String name = rawFileName == null ? "" : safeName(rawFileName).toLowerCase(Locale.ROOT);
            String extension = name.substring(name.lastIndexOf('.') + 1);
            return MATERIAL_TYPES.contains(extension)
                ? MimeTypeMap.getSingleton().getMimeTypeFromExtension(extension)
                : null;
        }

        private Uri sharedUri(File file) {
            return FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".fileprovider", file);
        }

        private String pdfFileName(String rawFileName) {
            String name = (rawFileName == null || rawFileName.trim().isEmpty())
                ? "CoPED-PULSE-Certificate.pdf"
                : safeName(rawFileName);
            return name.toLowerCase(Locale.ROOT).endsWith(".pdf") ? name : name + ".pdf";
        }

        /** Puts the certificate image (drawn by the web app) on one A4 landscape PDF page. Null when it fails. */
        private byte[] certificatePdf(String base64Png) {
            if (base64Png == null || base64Png.isEmpty() || base64Png.length() > 6_000_000) {
                return null;
            }
            String cleanBase64 = base64Png;
            int commaIdx = cleanBase64.indexOf(',');
            if (commaIdx >= 0) {
                cleanBase64 = cleanBase64.substring(commaIdx + 1);
            }
            byte[] pngBytes;
            try {
                pngBytes = Base64.decode(cleanBase64, Base64.DEFAULT);
            } catch (IllegalArgumentException e) {
                return null;
            }
            if (pngBytes == null || pngBytes.length == 0) {
                return null;
            }
            Bitmap bitmap = BitmapFactory.decodeByteArray(pngBytes, 0, pngBytes.length);
            if (bitmap == null) {
                return null;
            }

            PdfDocument pdf = new PdfDocument();
            try {
                // A4 landscape in points; the 1600x1130 canvas has the same ratio.
                PdfDocument.Page page = pdf.startPage(new PdfDocument.PageInfo.Builder(842, 595, 1).create());
                page.getCanvas().drawBitmap(
                    bitmap,
                    null,
                    new RectF(0, 0, 842, 595),
                    new Paint(Paint.FILTER_BITMAP_FLAG)
                );
                pdf.finishPage(page);
                ByteArrayOutputStream buffer = new ByteArrayOutputStream();
                pdf.writeTo(buffer);
                return buffer.toByteArray();
            } catch (Exception e) {
                return null;
            } finally {
                pdf.close();
                bitmap.recycle();
            }
        }

        /** Saves an offline chapter study guide (HTML/TXT) to Downloads/CoPED-PULSE or share sheet. */
        @JavascriptInterface
        public boolean saveStudyGuideFile(String textContent, String rawFileName, String mimeType) {
            if (!isAppOrigin()) {
                return false;
            }
            if (textContent == null || textContent.isEmpty() || textContent.length() > 3_000_000) {
                return false;
            }
            byte[] fileBytes = textContent.getBytes(StandardCharsets.UTF_8);
            String resolvedMime = (mimeType == null || mimeType.trim().isEmpty())
                ? "text/html"
                : mimeType.trim();
            String safeName = (rawFileName == null || rawFileName.trim().isEmpty())
                ? "CoPED-PULSE-Study-Guide.html"
                : rawFileName.trim().replaceAll("[^A-Za-z0-9._-]", "_");
            return saveToDownloads(fileBytes, safeName, resolvedMime, "Save or Open Study Guide", false);
        }

        /**
         * Android 10+: writes to Downloads/CoPED-PULSE (and opens it when asked).
         * Android 7-9: writes to the app cache and opens the share/save sheet.
         */
        private boolean saveToDownloads(byte[] bytes, String safeName, String mime, String chooserTitle, boolean openAfterSave) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                try {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                    values.put(MediaStore.Downloads.MIME_TYPE, mime);
                    values.put(
                        MediaStore.Downloads.RELATIVE_PATH,
                        Environment.DIRECTORY_DOWNLOADS + "/CoPED-PULSE"
                    );
                    ContentResolver resolver = getContentResolver();
                    Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    if (uri != null) {
                        try (OutputStream out = resolver.openOutputStream(uri)) {
                            if (out != null) {
                                out.write(bytes);
                                out.flush();
                                if (openAfterSave) {
                                    runOnUiThread(() -> {
                                        Intent view = new Intent(Intent.ACTION_VIEW);
                                        view.setDataAndType(uri, mime);
                                        view.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                                        try {
                                            startActivity(view);
                                        } catch (Exception ignored) {
                                            // No viewer installed: the file is still in Downloads.
                                        }
                                    });
                                }
                                return true;
                            }
                        }
                    }
                } catch (Exception ignored) {
                }
            }

            return shareFile(bytes, safeName, mime, chooserTitle);
        }

        private boolean shareFile(byte[] bytes, String safeName, String mime, String chooserTitle) {
            File outFile = new File(sharedDir(), safeName);
            try (FileOutputStream fos = new FileOutputStream(outFile)) {
                fos.write(bytes);
            } catch (IOException e) {
                return false;
            }
            Uri contentUri = sharedUri(outFile);
            runOnUiThread(() -> {
                Intent shareIntent = new Intent(Intent.ACTION_SEND);
                shareIntent.setType(mime);
                shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
                // The share sheet only passes the read permission on (and previews the file) through ClipData.
                shareIntent.setClipData(ClipData.newRawUri(safeName, contentUri));
                shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try {
                    startActivity(Intent.createChooser(shareIntent, chooserTitle));
                } catch (Exception ignored) {
                }
            });
            return true;
        }

        /** Reports whether a Google Web OAuth Client ID has been configured in strings.xml. */
        @JavascriptInterface
        public boolean isGoogleSignInConfigured() {
            if (!isAppOrigin()) {
                return false;
            }
            String clientId = getString(R.string.google_web_client_id);
            return clientId != null && !clientId.trim().isEmpty();
        }

        /** Launches native Android Credential Manager Google Sign-In sheet and calls window.__onGoogleSignInResult. */
        @JavascriptInterface
        public void signInWithGoogle() {
            if (!isAppOrigin()) {
                return;
            }
            runOnUiThread(() -> {
                String webClientId = getString(R.string.google_web_client_id);
                if (webClientId == null || webClientId.trim().isEmpty()) {
                    emitGoogleSignInError(
                        "NOT_CONFIGURED",
                        "Google Web Client ID is not configured yet in strings.xml."
                    );
                    return;
                }
                try {
                    CredentialManager credentialManager = CredentialManager.create(MainActivity.this);
                    GetGoogleIdOption googleIdOption = new GetGoogleIdOption.Builder()
                        .setFilterByAuthorizedAccounts(false)
                        .setServerClientId(webClientId.trim())
                        .setAutoSelectEnabled(false)
                        .build();

                    GetCredentialRequest request = new GetCredentialRequest.Builder()
                        .addCredentialOption(googleIdOption)
                        .build();

                    credentialManager.getCredentialAsync(
                        MainActivity.this,
                        request,
                        null,
                        ContextCompat.getMainExecutor(MainActivity.this),
                        new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                            @Override
                            public void onResult(GetCredentialResponse result) {
                                try {
                                    Credential credential = result.getCredential();
                                    if (credential instanceof CustomCredential
                                        && GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(credential.getType())) {
                                        GoogleIdTokenCredential googleCred =
                                            GoogleIdTokenCredential.createFrom(credential.getData());
                                        JSONObject payload = new JSONObject();
                                        payload.put("ok", true);
                                        payload.put("idToken", googleCred.getIdToken());
                                        payload.put("email", googleCred.getId());
                                        payload.put("name", googleCred.getDisplayName() != null ? googleCred.getDisplayName() : "");
                                        payload.put(
                                            "picture",
                                            googleCred.getProfilePictureUri() != null
                                                ? googleCred.getProfilePictureUri().toString()
                                                : ""
                                        );
                                        dispatchGoogleSignInPayload(payload);
                                    } else {
                                        emitGoogleSignInError("UNEXPECTED_CREDENTIAL", "Unsupported Google credential type.");
                                    }
                                } catch (Exception e) {
                                    emitGoogleSignInError("PARSE_ERROR", e.getMessage());
                                }
                            }

                            @Override
                            public void onError(GetCredentialException e) {
                                if (e instanceof GetCredentialCancellationException) {
                                    emitGoogleSignInError("CANCELLED", "Google Sign-In was cancelled.");
                                } else {
                                    emitGoogleSignInError("CREDENTIAL_ERROR", e.getMessage());
                                }
                            }
                        }
                    );
                } catch (Exception e) {
                    emitGoogleSignInError("INIT_ERROR", e.getMessage());
                }
            });
        }
    }

    private void emitGoogleSignInError(String code, String message) {
        try {
            JSONObject payload = new JSONObject();
            payload.put("ok", false);
            payload.put("code", code);
            payload.put("message", message != null ? message : "");
            dispatchGoogleSignInPayload(payload);
        } catch (Exception ignored) {
        }
    }

    private void dispatchGoogleSignInPayload(JSONObject payload) {
        if (webView == null || payload == null) {
            return;
        }
        String script = "window.__onGoogleSignInResult && window.__onGoogleSignInResult(" + payload.toString() + ");";
        runOnUiThread(() -> webView.evaluateJavascript(script, null));
    }

    private void setUpVoice() {
        textToSpeech = new TextToSpeech(this, status -> isVoiceReady = status == TextToSpeech.SUCCESS);
        textToSpeech.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override
            public void onStart(String utteranceId) {
            }

            @Override
            public void onDone(String utteranceId) {
                emitSpeechDone();
            }

            @Override
            public void onError(String utteranceId) {
                emitSpeechDone();
            }
        });
    }

    private void emitSpeechDone() {
        runOnUiThread(() -> {
            if (webView != null && !isDestroyed()) {
                webView.evaluateJavascript("window.__onSpeechDone && window.__onSpeechDone();", null);
            }
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (isVoiceReady && textToSpeech.isSpeaking()) {
            textToSpeech.stop();
            emitSpeechDone();
        }
        if (webView != null) {
            webView.onPause();
        }
        CookieManager.getInstance().flush();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
        }
    }

    @Override
    protected void onDestroy() {
        exitFullscreenVideo();
        isVoiceReady = false;
        if (textToSpeech != null) {
            textToSpeech.shutdown();
        }
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }
}
