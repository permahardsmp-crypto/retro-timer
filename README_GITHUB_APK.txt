RETRO TIMER - Android project + automatic APK build

HOW TO BUILD AN APK WITH GITHUB ACTIONS

1. On GitHub, sign in and create a new repository. Call it retro-timer.
   You can leave it Public or choose Private. Do not add a README or license.
2. Download and unzip this project on your computer.
3. Open the extracted retro_timer_android folder. It contains:
   - app/
   - build.gradle
   - settings.gradle
   - .github/workflows/build-apk.yml
4. Upload the CONTENTS of retro_timer_android to the root of your GitHub repository.
   Important: build.gradle and settings.gradle must be at the repository root,
   not buried inside another retro_timer_android folder.
5. Open the repository on GitHub and choose the Actions tab.
6. Open "Build RETRO TIMER APK". Press "Run workflow" if it did not start
   automatically after uploading the files.
7. Wait for the run to finish with a green check.
8. Open that completed run, scroll to Artifacts, and download RETRO-TIMER-APK.
9. Extract the downloaded artifact. Inside is app-debug.apk.
10. Send app-debug.apk to your Android phone and install it. Android may ask
    permission to install apps from that source.

NOTES
- GitHub Actions builds a debug APK, suitable for installing and testing.
- This is not a Play Store release-signed APK.
- The project uses Java 17, Android Gradle Plugin 8.7.3, and Gradle 8.9.
- The APK package is com.retrotimer.app; minimum Android is 6.0.
