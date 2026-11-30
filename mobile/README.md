# Android internal alpha

The APK bundles docs/ locally using Capacitor. Existing email accounts can sign in; create/confirm accounts on the web first. Guest sessions are device-specific until linked. Native email callback/deep link, store signing, billing, and authoritative rewards are not implemented.

Build on a machine with Node 22, JDK 21 and Android SDK installed:

```sh
cd mobile
npm install
mkdir -p www
cp -R ../docs/. www/
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

APK: android/app/build/outputs/apk/debug/app-debug.apk. Debug builds are for internal testing only.
