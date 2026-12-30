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
