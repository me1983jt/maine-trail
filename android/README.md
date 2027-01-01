# Maine Trail for Android

A minimal native WebView wrapper that bundles the game for fully offline play. It requires Android 7.0 (API 24) or newer, requests no Internet permission, and runs in immersive landscape.

From this directory, with Gradle 8.7, Java 17 and Android SDK 34, run:

    gradle assembleDebug

The build copies the current HTML game into the APK. GitHub Actions builds and uploads a debug APK on every push.

CI signs with a debug key stored in repository secrets. Without those secrets (for example, in forks), Android generates a default debug key. If the signing key changes, uninstall the previous APK before installing the update; uninstalling removes locally saved progress. Never commit a keystore or its password.
