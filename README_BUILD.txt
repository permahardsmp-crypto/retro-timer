RETRO TIMER - Android project

This is the Android Studio project wrapping the offline Retro Timer web app in a native Android WebView.

Build an APK:
1. Install Android Studio (with Android SDK Platform 35 and Android Build Tools).
2. Open this folder in Android Studio.
3. Let Gradle sync complete (the first sync needs internet to fetch Android Gradle Plugin 8.7.3).
4. Select Build > Build Bundle(s) / APK(s) > Build APK(s).
5. The debug APK will be at app/build/outputs/apk/debug/app-debug.apk.

Package: com.retrotimer.app
Minimum Android: 6.0 (API 23)
Version: 1.0

All app HTML/CSS/JS assets are bundled locally, so the timer works offline. Solve history and settings use WebView local storage.
