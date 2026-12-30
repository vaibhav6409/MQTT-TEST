# SNR Motor Control — React Native Mobile App

React Native 0.87.1 application for GSM machine monitoring and control. Includes MAIN/SUB roles, member management, permission-gated telemetry and commands, and direct MQTT connectivity using server-issued credentials.

## Requirements
- Node.js >= 22.11.0
- Java 17+ and Android Studio / Android SDK for Android
- macOS, Xcode and CocoaPods for iOS

## Install
```bash
npm ci
npm start
```
In a second terminal run `npm run android`; on macOS install pods with `cd ios && bundle exec pod install && cd ..` then run `npm run ios`.

## Environment variables
- APP_ENV: DEV, UAT, or PROD
- APP_API_URL: full HTTPS API base URL with agreed /api or /api/v1 prefix
- USE_MOCK_DATA: true for mock workflows, false for .NET API and live MQTT authorization

PowerShell UAT example:
```powershell
$env:APP_ENV="UAT"
$env:APP_API_URL="https://your-uat-host/api/v1"
$env:USE_MOCK_DATA="false"
npm run android
```
There is no fake API host fallback. Configure APP_API_URL for every live environment. Never commit credentials or signing passwords.

## Registration and login
The mobile flow uses a 10-digit mobile number and GSM IMEI/GSM ID. After the user taps Register or Login, the app requests one foreground location fix and sends latitude, longitude, accuracy and capture timestamp. It does not request background tracking or ask for a password. Confirm REST field names and OTP/device-verification requirements with .NET in MQTT_API_CONTRACT.md.

## MQTT
The API authorizes a GSM association and returns short-lived MQTT credentials, exact permitted topics and read/command grants. Live motor publishing remains disabled until firmware numeric protocol IDs, final topics and command/ack payloads are confirmed.

## Checks
```bash
npm test -- --runInBand
npm run lint
cd android && ./gradlew assembleDebug
```

## Application architecture

The app entry point is intentionally small:
- `App.js`: safe-area provider and navigator only.
- `src/navigation/AppNavigator.js`: startup flow, permission gate, auth routes and authenticated screen routing.
- `src/screens/SplashScreen.js`: branded in-app loading/restore screen.
- `src/screens/Auth/LoginScreen.js` and `RegisterScreen.js`: separate forms and validation.
- `src/components/common/`: reusable text, input, button, card, brand, screen, loader and toast components.
- `src/common/api/`: shared API request entry point used by feature services.
- `src/common/toast.js`: centralized success, error and info toast helpers.
- `react-native-responsive-screen`: percentage-based responsive sizing used by the shared responsive helpers.
- `src/theme/typography.js`: central font family, font weight, font size and line-height tokens.

## Typography rule

Use `AppText` instead of raw React Native `Text`, and `AppTextInput` instead of raw `TextInput`. Use `showToast.success/error/info` from `src/common/toast.js` for action feedback. Feature services should use the common API entry point in `src/common/api/` rather than calling `fetch` directly. Both shared components apply the central typography defaults. Inputs also accept explicit `fontSize` and `fontFamily`; the login and registration screens pass both explicitly. For any new UI, use the shared components and typography tokens rather than screen-specific font values.

## Location permission lifecycle

The app requests foreground location permission during startup before showing authentication. Login and registration obtain a fresh foreground coordinate fix immediately before their API request. No background location permission or tracking is used. If permission is denied or device location is disabled, the user sees an actionable message and can retry. Location values are not stored in local preferences.
