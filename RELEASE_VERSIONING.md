# Release versioning

`package.json` is the single version source. Android reads that value during Gradle configuration for `versionName`; Android `versionCode` is derived as `major * 10000 + minor * 100 + patch` (for example, `1.2.3` becomes `10203`).

Before a release:

1. Update `version` in `package.json` using semantic versioning.
2. Confirm the derived Android `versionCode` is greater than the last version distributed through the target store. Keep each component below 100.
3. Build and verify the release variant for DEV, UAT or PROD using the corresponding API environment configuration.
4. Provide signing data through `ANDROID_RELEASE_STORE_FILE`, `ANDROID_RELEASE_STORE_PASSWORD`, `ANDROID_RELEASE_KEY_ALIAS` and `ANDROID_RELEASE_KEY_PASSWORD`. Do not put signing passwords in Gradle files or the JavaScript bundle.
5. Confirm the Settings screen shows the installed version and build number.

The app version shown in the UI comes from `react-native-device-info`, so it reflects the version installed in the native Android package. API base URLs are configured in `src/config/apiConfig.js`; the sample domains there are placeholders until backend URLs are supplied.
