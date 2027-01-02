# Mainit Pa! for Android

The website version of the game, packed inside a small Android app (`com.mainitpa.game`). It plays offline; only the leaderboard uses the internet.

1. `python3 android/build.py` packs the game files. Run it again after every change to the game.
2. Raise `versionCode` in `app/build.gradle` for every upload to Google Play.
3. In `android/`: `MAINIT_SIGNING=/path/to/signing.properties gradle assembleRelease bundleRelease` (JDK 17 or newer, Android SDK 36, Gradle 8.13 or newer 8.x).

The APK is for trying on a phone. The AAB is the file Google Play takes. The upload key is kept out of this repository.

- `app.json`: website address, privacy policy and contact email.
- `web/before.js`, `web/after.js`: what the app adds to the game: sharing, the back button, leaderboard rules, hide, report and delete.
