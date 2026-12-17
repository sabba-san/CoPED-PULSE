# Keep WebView and FileProvider classes intact
-keepattributes JavascriptInterface
# Bridge methods are called by name from JavaScript; R8 must not strip or rename them.
-keepclassmembers class my.edu.uum.coped.pulse.MainActivity$CertificateBridge {
    @android.webkit.JavascriptInterface <methods>;
}
