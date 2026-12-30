# MQTT Mobile Application Development Progress

The repository did not contain a progress tracker when this work began. The baseline app had one MQTT console screen, a direct insecure broker URL, a wildcard subscription, and no shared architecture or navigation. This tracker records the work against the phases in the project brief.

## Phase 1 — Existing project analysis

**Status: COMPLETED**

- Inspected React Native 0.87.1 project, Android/Gradle setup, installed packages, existing MQTT service, and app entry point.
- Preserved the existing project and current app entry point. The old copied app file now routes through a mock MQTT compatibility shim rather than a direct broker implementation.
- No previous progress file was available to compare against.
- **Testing:** project dependency inspection; Android debug build completed successfully after adding the required native libraries. A `.debug` package suffix lets debug installs coexist with differently signed installed builds.

## Phase 2 — Theme, common components and navigation foundation

**Status: COMPLETED**

- Added shared buttons, text, inputs, headers, cards, icons, loaders, modals, dividers, empty states, error display and global toast presentation in `src/components/common/`.
- Added `react-native-toast-message` and `react-native-responsive-screen`; responsive width/height helpers now use percentage-based sizing with safety clamps.
- Added a common API entry point in `src/common/api/`; feature services route REST requests through it. Added reusable success/error/info toast helpers.
- Centralized theme colors, typography and spacing. Added responsive width/height/font helpers using a documented 375 × 812 logical point reference with clamped scaling.
- Refactored active screens to shared components and theme; added safe-area handling, keyboard avoiding behavior and Android hardware back routing.
- Added role-aware route access for dashboard, machine details, member management, settings and profile.
- **Testing:** lint passes with one pre-existing warning in `App copy.js`; Android debug APK built successfully. Device-size visual testing remains pending on physical/emulated small and large devices. Auth screens and dashboard card hierarchy received a second visual polish pass using the Medicine Reminder app's light, card-based design direction.

## Phase 3 — Mock data and repository architecture

**Status: COMPLETED**

- Added mutable mock users, machines, associations, members, permissions, telemetry, faults, MQTT messages and a clearly identified demo command.
- Added repository/service boundaries for authentication, members, machines, permissions and MQTT. Screens use hooks/services rather than mock arrays or HTTP directly.
- Added a shared API client and endpoint map for the proposed .NET contract; API environment URLs are centralized and remain placeholders.
- **Testing:** workflow tests cover role-specific associations, member rules, permission persistence and API error mapping.

## Phase 4 — Registration, login and session management

**Status: COMPLETED**

- Implemented mobile/GSM validation, login, registration, duplicate-association rejection, local logout and multiple-GSM access with per-machine roles.
- Session data and temporary tokens use Keychain secure storage; AsyncStorage is used for non-sensitive GSM selection/preferences. Session refresh, expiry and 401 cleanup are implemented.
- **Testing:** main/sub association login, duplicate registration, registering one mobile to multiple GSMs, secure-service calls, mock refresh/logout and expired-token handling are covered in Jest workflow tests.

## Phase 5 — Dashboard and GSM selection

**Status: COMPLETED**

- Added GSM selection, selected machine identity/status, MQTT status, permission-scoped demo telemetry, activity stream and empty/error states.
- Added profile association listing and a switch-GSM action. Same mobile can have a different role on each GSM.
- **Testing:** repository workflow checks cover multiple associations and offline machine status. Visual device-size testing is pending.

## Phase 6 — MAIN/SUB member management

**Status: COMPLETED**

- Added MAIN-only member list, add, edit name/status, remove confirmation and association-safe deletion.
- Added duplicate prevention and 4-SUB/5-total enforcement. Adding a member creates a login association; removal deletes only that GSM association and preserves the global account and other GSM access.
- SUB routes and repository operations are blocked.
- **Testing:** Jest covers role restriction, duplicate member, add, edit, fifth SUB rejection, deletion and preservation of another GSM association.

## Phase 7 — Permission management

**Status: COMPLETED**

- Added independent `canRead` and `canCommand` controls, centralized checks and immediate updates in the MAIN member screen.
- Live data and command UI are hidden when the selected association lacks the corresponding permission. Permission edits persist to mock association state.
- **Testing:** Jest verifies SUB denial and independent permission changes across a subsequent login.

## Phase 8 — Machine details and fault management

**Status: COMPLETED (mock/demo scope)**

- Added machine details, online/offline state, demonstration telemetry fields, fault list, severity and timestamp display.
- Mock fault text is explicitly labeled as a demonstration and not a hardware diagnosis; final telemetry payload fields remain pending hardware confirmation.
- **Testing:** mock machine data and offline state are covered; incoming demo telemetry/fault events are covered by MQTT workflow tests.

## Phase 9 — MQTT connection and subscription foundation

**Status: COMPLETED (mock scope)**

- Added `connect`, `disconnect`, `subscribe`, `unsubscribe`, `publish`, `refreshAuthorization` and `getConnectionStatus` service functions, selected through a mock/live repository boundary.
- Mock mode simulates connecting, connection failure, reconnect, subscription failure, scoped subscription restoration and incoming sample messages. Live mode requests short-lived scoped MQTT credentials from the API, enforces WSS in PROD, keeps credentials in memory, and resubscribes only to API-authorized exact topics. No broker URL or credentials are embedded; unrestricted wildcard subscriptions are rejected.
- **Testing:** Jest covers connection failure/reconnect, re-delivery after reconnect, subscription failure, wildcard rejection and status changes.

## Phase 10 — Live telemetry and command functionality

**Status: COMPLETED (mock/demo scope); live integration pending**

- Dashboard displays permission-scoped demonstration telemetry/fault samples. MAIN command-enabled associations can send a single explicit demo ping and receive a simulated acknowledgement.
- Mock service handles rejected commands, acknowledgement timeout, disconnect during pending commands, and command-permission checks. No real GSM command names or topic structures are assumed.
- **Testing:** successful acknowledgement, rejected command, timeout, permission rejection and topic validation are covered in Jest tests.
- **Pending:** replace demo command and mock messages only after API/MQTT credentials, topic ACLs, payloads and hardware command contract are issued by backend/hardware teams.

## Phase 11 — Role-based navigation and UI refinement

**Status: COMPLETED (current mock app scope)**

- MAIN sees member management; SUB does not. Read/command controls respond to the selected GSM association. Settings, profile, machine details, GSM selection and Android back handling are available.
- Settings shows installed app version/build and environment; profile shows each association and its role/permissions.
- **Testing:** component smoke render, lint and Android debug build. Physical small/large-screen visual review remains pending.

## Phase 12 — Workflow testing and integration readiness

**Status: IN_PROGRESS**

- **Completed:** 9 Jest tests cover login roles, multi-GSM associations, registration, refresh/logout/storage, member limit/CRUD, permissions, API 401/403/404/422/429/500/network handling, offline machine state, MQTT reconnection/subscription/telemetry/fault/command outcomes, and app rendering.
- **Build:** `.\gradlew.bat assembleDebug` succeeds; `npx react-native bundle --platform android --dev false` succeeds.
- **Lint:** `npm run lint` exits successfully with one warning in the pre-existing unused `App copy.js` draft.
- **Device check:** debug APK installed as `com.mqtttester.debug` without removing the existing differently signed app. The connected Android device was locked during this run, so interactive screen review could not proceed. Metro JS bundle generation succeeded; interactive runtime checks remain pending.
- **Pending:** repeat interactive login → GSM switch → member/permission management → dashboard → logout on an unlocked device/emulator; test Android secure-session persistence and expiry in native runtime; test responsive layouts on multiple Android sizes; complete live API/MQTT integration when endpoint response schemas, credentials, topic grants and the hardware command/ack contract are supplied.

## Current configuration and changed areas

- Common UI/theme: `src/components/common/`, `src/theme/`, `src/utils/responsive.js`.
- API/config/storage/session/version: `src/config/`, `src/constants/`, `src/services/`, `src/utils/versionUtils.js`.
- Mock domain/repositories/screens: `src/mock/`, `src/repositories/`, `src/hooks/`, `src/screens/`, `App.js`.
- Android package version is sourced from `package.json`; release signing values are read from environment variables. See `RELEASE_VERSIONING.md`.
- Test additions: `__tests__/workflow.test.js`, `jest.setup.js`.

### Files created or updated

- Updated: `App.js`, `package.json`, `package-lock.json`, `jest.config.js`, `android/app/build.gradle`, `android/app/src/main/AndroidManifest.xml`, `src/mqtt/mqttService.js`, `src/mqtt/mqttService copy.js`.
- Common components: `src/components/common/AppButton.js`, `AppCard.js`, `AppDivider.js`, `AppEmptyState.js`, `AppError.js`, `AppHeader.js`, `AppIcon.js`, `AppLoader.js`, `AppModal.js`, `AppText.js`, `AppTextInput.js`, `index.js`.
- Theme and config: `src/theme/colors.js`, `typography.js`, `spacing.js`, `index.js`; `src/config/apiConfig.js`, `appConfig.js`, `mqttConfig.js`.
- Constants: `src/constants/apiEndpoints.js`, `appConfig.js`, `appConstants.js`, `permissions.js`, `roles.js`, `statuses.js`, `storageKeys.js`, `urls.js`.
- Services and repositories: `src/services/apiClient.js`, `AuthService.js`, `LiveMQTTService.js`, `MachineService.js`, `MemberService.js`, `MQTTService.js`, `PermissionService.js`, `secureSessionService.js`, `storageService.js`; `src/repositories/AuthRepository.js`, `MachineRepository.js`, `MemberRepository.js`, `MQTTRepository.js`, `PermissionRepository.js`.
- Screens, hooks, mocks and utilities: `src/hooks/useAuth.js`; `src/screens/Machine/MachineDetailsScreen.js`, `Members/MemberManagementScreen.js`, `Profile/ProfileScreen.js`, `Settings/SettingsScreen.js`; `src/mock/data/associations.mock.js`, `commands.mock.js`, `faults.mock.js`, `machines.mock.js`, `members.mock.js`, `mockState.js`, `mqtt.mock.js`, `permissions.mock.js`, `telemetry.mock.js`, `users.mock.js`; `src/utils/permissions.js`, `responsive.js`, `versionUtils.js`.
- Documentation/tests: `DEVELOPMENT_PROGRESS.md`, `RELEASE_VERSIONING.md`, `__tests__/workflow.test.js`, `jest.setup.js`.

## Next development task

Run the interactive workflow on an unlocked Android device/emulator, then complete live API/MQTT integration after the external contracts listed in `INTEGRATION_PENDING.md` are confirmed.

## Phase 12 integration pass update (2026-12-11)

This update supersedes the Phase 12 test count and pending integration notes above.

- **Status:** mock workflow and code integration checks are complete; live API/broker/hardware contracts and interactive Android verification remain pending.
- **Permission fixes:** machine telemetry and fault retrieval require read permission in service and mock repository. Member and permission services enforce MAIN access before mock or live API calls. MQTT subscriptions require read permission; command publishing requires the selected association's command permission at the repository boundary and MQTT service. Command-only associations can connect without subscribing; associations with neither capability skip broker connection.
- **Connection permission source:** MQTT repository authorization is captured from the selected association at connection time; subscribe/publish use those stored grants rather than caller-supplied flags.
- **MQTT integration readiness:** live authorization accepts API-provided exact topics and optional `{topic, kind}` metadata; PROD enforces WSS; reconnect connect events reapply subscriptions; live UI no longer labels every event DEMO. Live publish completion identifies broker acknowledgement separately from the unconfirmed hardware/business acknowledgement.
- **Environment configuration:** bundle-time `APP_ENV`, `APP_API_URL`, and `USE_MOCK_DATA` values are supported by the local Babel transform. Defaults remain DEV/mock; actual API base URLs remain placeholders.
- **Current tests:** 14 workflow tests cover roles, multi-GSM associations, registration, session/storage, member cap/CRUD, permissions at service/repository boundaries, environment mapping, app version display, API status/network/timeout errors, offline state, mock MQTT outcomes, live MQTT authorization/topic-kind routing/reconnect subscription restoration/publish acknowledgement boundaries, plus app rendering.
- **Remaining:** unlocked-device interactive workflow, Android secure storage runtime check, multiple screen sizes, and live integration after teams supply the external contracts in `INTEGRATION_PENDING.md`.

### Integration pass validation results

- `npx jest --runInBand`: passed, 2 suites and 15 tests.
- `npm run lint`: passed with 0 errors and 1 pre-existing warning in inactive `App copy.js`.
- `gradlew assembleDebug` from `android/`: passed.
- `npx react-native bundle --platform android --dev false --entry-file index.js ...`: DEV bundle passed.
- UAT/live bundle with `APP_ENV=UAT` and `USE_MOCK_DATA=false`: passed; the bundle contains the configured UAT placeholder base URL. PROD environment mapping and WSS validation are covered by tests; actual PROD server URL is still pending.
- Live broker and hardware acknowledgement were not available, so those flows are covered with the fake MQTT client and remain externally pending as listed in `INTEGRATION_PENDING.md`.

The next task is to run the interactive workflow on an unlocked Android device/emulator and complete live integration from the confirmed contracts. The prior connected Android device was locked, so UI and secure-storage behavior still need native interactive verification.

## Android Keychain module launch fix (2026-12-12)

- **Cause:** the device was running the older `com.mqtttester` package. The current Android debug build has `applicationIdSuffix ".debug"`, so it includes the autolinked `RNKeychainManager` as `com.mqtttester.debug`; refreshing JavaScript in the old binary cannot register the newly added native module.
- **Fix:** installed and launched the current debug APK as `com.mqtttester.debug`, preserving the older package and its data. Updated `npm run android` to explicitly launch `com.mqtttester.debug`.
- **Usability:** the debug launcher label is now `GSM Controller (Debug)` so it is distinguishable from the existing `MqttTester` app.
- **Verification:** generated Android `PackageList.java` includes `KeychainPackage`; debug APK install succeeded; device foreground activity is `com.mqtttester.debug/com.mqtttester.MainActivity`; no `RNKeychainManager`, `TurboModuleRegistry`, `readSession`, or fatal exception appeared in the recent device log.
- **Follow-up:** when adding or changing native dependencies, rebuild and reinstall the Android app; Metro reloads only JavaScript and cannot add native modules to an already-installed APK.
- **Repeat report:** the next pasted stack again identified `app=com.mqtttester`, so it came from the old package rather than the debug build. Rebuilt/reinstalled the debug APK with its distinct launcher label, force-stopped only the old app process, then opened `com.mqtttester.debug`; it is foregrounded and no matching Keychain/TurboModule error appears in its launch logs.

## Android device verification and bug fixes (2026-12-12)

This update supersedes the earlier note that interactive device checks were blocked.

- **Package selection:** verified `com.mqtttester.debug` is the foreground development app. The older `com.mqtttester` package remains installed but was force-stopped; it is not the active development app. The debug launcher label is `GSM Controller (Debug)`, and `npm run android` targets that application ID.
- **Runtime issue fixed:** the first debug launch could not load its JavaScript bundle. Metro was not running, and Android also rejected cleartext requests to `localhost:8081`. Added `android/app/src/debug/AndroidManifest.xml` with `usesCleartextTraffic="true"` for debug builds only, started Metro, and configured `adb reverse tcp:8081 tcp:8081`. Reinstalled and relaunched; the app now loads and reaches sign-in.
- **Runtime logs:** after successful launch, the app logged `Running "MqttTester"` under the debug process. No Keychain/TurboModule error, script-load error, React Native JS exception, or fatal exception appeared in the current debug launch log.
- **Interactive authentication/session:** signed in as MAIN `9000000001` on `GSM-1001`, switched the same mobile to SUB on `GSM-1002`, signed in as SUB `9000000002` on `GSM-1001`, force-stopped and relaunched the app, and verified that the SUB session and selected GSM restored from Keychain. Sign-out returned to sign-in.
- **Interactive role/navigation:** MAIN displayed Manage members and opened the member screen; the SUB dashboard omitted member management. Machine details, Settings, Profile, GSM selection, and Android back navigation opened successfully. The offline badge for `GSM-1002` displayed.
- **Interactive permissions/MQTT:** changed a SUB association to `canRead=false`, `canCommand=true` from MAIN. The SUB then saw no telemetry/fault events or read data, while the demo command remained available and returned a visible mock acknowledgement. With MAIN read enabled, dashboard mock telemetry and fault events appeared. Jest also covers member cap enforcement, command/read service boundaries, MQTT failure/reconnect, and timeout behavior.
- **Tests/build:** `npx jest --runInBand` passed (2 suites, 15 tests); `npm run lint` passed (0 errors, 1 existing warning in inactive `App copy.js`); `gradlew assembleDebug` passed after the debug manifest and launcher-label changes.
- **Manual checks still pending:** run add-member on device until four SUB associations exist and confirm the fifth is blocked (repository/workflow test already verifies the limit); exercise registration UI and failed/reconnecting MQTT states interactively; verify expiry timing and non-sensitive AsyncStorage preferences on native runtime; repeat layout review on another screen size/device. Live API and broker/hardware workflows remain pending until contracts and test credentials are supplied.

## GSM dashboard, identity and protocol implementation (2026-12-12)

This implementation follows the user's final identity and dashboard requirements, using the supplied Full Scope PDF and `json.c` as technical references. Their example topic names are treated as illustrative, consistent with the PDF; live subscriptions and publishing still require exact topic authorization from the API.

- **Identity:** mock associations and created SUB users now carry exactly MAIN or SUB1–SUB4 per GSM. The member repository assigns the next open SUB identity and enforces the existing four-member limit. Dashboard, GSM picker, profile and member cards display the backend/mock `clientIdentity`; the UI shows “Identity pending” when it is absent instead of inferring an identity from role.
- **Dashboard:** added a dedicated dashboard screen with the selected GSM, MQTT state, Machine Settings, Profile and MAIN-gated User Management shortcuts. The responsive metric cards show RYV, YBV, BRV, RC, YC, BC, BATV and SIGP. A dedicated parser handles `Variables` arrays and both `FoultFlag` (wire spelling in the supplied sample) and `FaultFlag`. Data source is labeled LIVE or DEMO. `DT` is shown as the device timestamp. Fault status is derived from set flags.
- **Motor state and commands:** the protocol file provides `MOTOR_CMD`/`onmotor`, `MOTOR_OFF`/`offmotor`, `MoterCmd`, and the positive response text `CMD PROCESSED OK`; these are used by the demo UI/test and command builder. ON and OFF each require native confirmation; Cancel does not publish. The mock service returns a visible demo acknowledgement. Live publish uses the API-authorized topic and distinguishes broker acknowledgement from device acknowledgement; the UI waits up to 15 seconds for the exact protocol success response and handles disconnect/timeout. Button presses do not change displayed motor state.
- **Safety of unknown wire values:** `json.c` does not define an authoritative motor-status field, final numeric FunctionName/ClintID values, a correlated command acknowledgement, or one definitive topic family. Therefore the live dashboard reports Unknown motor state and the live command builder refuses to send without confirmed function/client enum IDs. No motor state, enum numbers, units, topic paths, or settings request payloads are invented.
- **Machine settings:** added all seven requested sections with identifiers from `json.c`. They remain read-only placeholders because the protocol sample does not supply a confirmed settings read/write exchange.
- **Access:** MAIN-only user management remains guarded in the UI, service and repository. Command controls are separate from read telemetry, so a command-only SUB can see the authorized controls while the data area stays hidden. MQTT repository and service permission checks remain in place.
- **Changed files:** `App.js`; `src/screens/DashboardScreen.js`; `src/screens/Machine/MachineSettingsScreen.js`; `src/screens/Members/MemberManagementScreen.js`; `src/screens/Profile/ProfileScreen.js`; `src/services/gsmTelemetryParser.js`; `src/services/LiveMQTTService.js`; `src/constants/gsmProtocol.js`; `src/constants/clientIdentities.js`; `src/mock/data/mqtt.mock.js`; `src/mock/data/mockState.js`; `src/repositories/AuthRepository.js`; `src/repositories/MemberRepository.js`; `__tests__/DashboardCommands.test.js`; `__tests__/workflow.test.js`; `INTEGRATION_PENDING.md`.
- **Automated results:** `npx jest --runInBand` passed, 3 suites / 19 tests. Tests include parser field/fault handling, unknown motor status, identity set, settings sections, command structure, confirmation/cancel, live pending-to-acknowledged UI, and existing workflow/access coverage. `npm run lint` passed with 0 errors and one pre-existing warning in inactive `App copy.js`. `android/gradlew.bat assembleDebug` succeeded. Release-mode Android JS bundle generation succeeded.
- **Device/hardware status:** no ADB device was attached during this run (`adb devices` returned an empty device list). The local mock workflow is covered by tests; actual GSM motor status, broker command delivery, settings exchange and correlated acknowledgements are not hardware-tested.
- **Next task:** obtain normalized protocol values and response fixtures, especially the motor-state telemetry field, numeric `FunctionName` and `ClintID` mapping, command ack correlation/status schema, and final topics. Update the API session model to return `clientIdentity`, then verify against the live API/broker and an available controller. The outstanding external details are tracked in `INTEGRATION_PENDING.md`.

## Real GSM protocol integration preparation (2026-12-12)

- **Protocol review:** reviewed all supplied `json.c` message examples/enums, the Full Scope PDF topic proposals, current live/mock MQTT service and repository paths, dashboard send path, compatibility MQTT shim, and settings enum.
- **Confirmation document:** added `GSM_PROTOCOL_CONFIRMATION.md` with explicit firmware/broker/API questions for motor status, enum IDs, topic candidates/directions, command and acknowledgement schemas, QoS/retain, telemetry/fault keys, settings identifiers, SUB5 conflict, and sign-off.
- **Telemetry verification:** added a normalized JSON fixture test matching the supplied packet's `UnitID`, `DT`, `Variables` array and misspelled `FoultFlag` container. All eight telemetry fields parse; the parser intentionally leaves motor status `UNKNOWN` because no authoritative status key is present. The supplied file itself is C-style sample text with trailing commas and symbolic enum tokens in later examples, so it is not wholly valid JSON as-is.
- **Settings audit:** the seven settings sections now include every supported setting enum: device/unit and allowed user-number fields; SIM fields; system, motor, overload, no-load and no-load-reset settings. `MQTT_SEAT_SUB_E_NO` is deliberately excluded under the explicit four-SUB product rule and called out for firmware confirmation.
- **Live publish safety:** added `GSM_PROTOCOL_LIVE_PUBLISH_CONFIRMED = false`; live Motor ON/OFF controls are disabled with an explanation, and both MQTT repository and live adapter reject live publishes while false. Mock mode routes to the mock service only. Tests verify the live adapter cannot publish and demo command publishing never calls the live adapter. No missing IDs/topics/status fields were guessed and no live command was enabled.
- **MQTT review/fix:** live topics still come only from the API authorization response. Found and fixed a duplicate SUBSCRIBE: the adapter subscribes on connect and the dashboard's follow-up subscribe call now reuses that established subscription. Reconnect still reapplies authorized subscriptions. Explicit unsubscribe suppresses reconnect resubscription until a new subscribe/connect.
- **Revocation/error boundary:** the app captures `canRead`/`canCommand` at connect and has no confirmed server push/poll permission-update contract. Immediate revocation must therefore be enforced by broker ACL/session revocation; refresh routes and revoke semantics remain pending with the API/broker teams. Error events, connect timeout, subscription errors, reconnect and publish errors remain surfaced. Current QoS 0 subscription, QoS 1 fallback for commands, no-retain default, clean sessions, and fixed 3-second reconnect are recorded as unconfirmed implementation defaults.
- **Changed files:** `GSM_PROTOCOL_CONFIRMATION.md`; `src/constants/gsmProtocol.js`; `src/services/LiveMQTTService.js`; `src/repositories/MQTTRepository.js`; `src/screens/DashboardScreen.js`; `__tests__/workflow.test.js`; `INTEGRATION_PENDING.md`; `DEVELOPMENT_PROGRESS.md`.
- **Validation:** `npx jest --runInBand` passed (3 suites, 20 tests). `npm run lint` passed with 0 errors and one existing warning in inactive `App copy.js`. `android/gradlew.bat assembleDebug` succeeded after the final MQTT safety changes. `git diff --check` found no whitespace errors. No Android device or GSM controller was attached, so only automated mock/fake-client verification was possible.
- **Next task:** obtain firmware/broker/API answers and valid JSON fixtures listed in `GSM_PROTOCOL_CONFIRMATION.md`; implement only confirmed values and schemas, then run tests against the API-authorized broker and controller before changing the live publish gate.

## UI/UX consistency and validation phase (2026-12-12)

- **Mobile validation:** added `validateMobileNumber()` and input sanitization in `src/utils/mobileNumber.js`. Login, registration, SUB add/edit UI, AuthService/AuthRepository, and MemberService/MemberRepository now share India-only validation: exactly ten digits, first digit 6–9. Text inputs use the numeric phone keyboard, show inline errors, and reject invalid form/service calls. Whitespace is trimmed at service boundaries; non-digits are rejected there and removed as typed in the UI.
- **GSM selection lifecycle:** removed post-login switching UI/actions from dashboard and profile. A session stays associated with the GSM returned for login. The profile can show linked GSMs as read-only information. Logout disconnects MQTT and clears the secure session and legacy selected-GSM key; logging in again with the same mobile and another GSM obtains that association from the auth repository/backend.
- **Shared visual system:** centralized system font family, weights, sizes and line heights; shared text/input components apply them consistently. Refined shared input focus/error/accessibility behavior, modal keyboard/scroll handling, button minimum height, muted text contrast, and the motor confirmation dialog. Existing industrial visual style and responsive dimension helpers remain in use. No custom font assets were present; Android's built-in sans-serif family is used.
- **MQTT scope:** logout cleanup unsubscribes authorized topics and ends the live connection, while preserving the reviewed topic/payload protocol and live publish safety gate. Mock disconnect clears listeners, topics and permission state.
- **Tests added/updated:** mobile number cases cover valid numbers, short/long values, letters, special characters, whitespace/sanitizing, and invalid leading digits. Session coverage verifies GSM-1001 logout followed by same-mobile GSM-1002 login and absence of profile switch controls. Dashboard command tests verify confirmation cancellation publishes nothing, confirmation publishes only through the demo workflow, and live command status waits for acknowledgement.
- **On-device review:** the connected `com.mqtttester.debug` app launched on a 1080×2400 Android device. Reviewed the sign-in and SUB dashboard screens; dashboard showed no user-management or GSM-switch controls and clearly labeled demo telemetry. Signed out on-device and confirmed return to sign-in. Metro was started with `adb reverse tcp:8081 tcp:8081`; the earlier no-Metro warning was from the first launch before forwarding. Full interactive registration/member CRUD, additional screen sizes and hardware-backed MQTT remain unverified in this phase.
- **Validation:** `npx jest --runInBand` passed (5 suites, 30 tests). `npm run lint` passed with 0 errors and one existing warning in inactive `App copy.js`. `android/gradlew.bat assembleDebug` succeeded. `git diff --check` passed (Git emitted only existing line-ending conversion notices). The test suite emits an expected storage parse warning in the malformed-storage recovery case.
- **Changed files:** `App.js`; `src/hooks/useAuth.js`; `src/utils/mobileNumber.js`; `src/services/AuthService.js`; `src/repositories/AuthRepository.js`; `src/services/MemberService.js`; `src/repositories/MemberRepository.js`; `src/screens/Members/MemberManagementScreen.js`; `src/screens/Profile/ProfileScreen.js`; `src/screens/DashboardScreen.js`; `src/components/common/AppText.js`; `src/components/common/AppTextInput.js`; `src/components/common/AppModal.js`; `src/theme/typography.js`; `src/theme/colors.js`; `__tests__/mobileNumber.test.js`; `__tests__/AuthSession.test.js`; `__tests__/DashboardCommands.test.js`; `DEVELOPMENT_PROGRESS.md`.
- **Next task:** complete a focused on-device registration and MAIN member add/edit/remove review across a compact Android layout, then continue only after firmware/API confirmation items in `GSM_PROTOCOL_CONFIRMATION.md` are answered.


# Setup / integration update — 2026-12-30

## Completed on branch setup/gsm-auth-location
- Login and registration API requests omit user password and send mobileNumber, gsmImeiNumber, latitude, longitude, locationAccuracy and locationCapturedAt.
- Added one-time foreground location acquisition with Android permission request and device location-services check.
- Added Android coarse/fine location permissions and iOS When-In-Use purpose text.
- Added a passwordless Postman proposal and MQTT_API_CONTRACT.md with request/response expectations and unresolved .NET questions.
- Removed example API host fallbacks. Live requests fail with API_BASE_URL_MISSING until APP_API_URL is configured.
- Mock mode defaults to DEV only; UAT/PROD defaults to live mode. Babel build-time handling respects explicit USE_MOCK_DATA=true/false.
- Updated README with Node/Java/native install and environment setup.
- Added automated auth request tests for coordinates, password omission and coordinate validation.
- Preserved existing MAIN/SUB, member management, permissions, telemetry parsing and fail-closed live MQTT command gate.

## Validation limitation
Edits were made through GitHub file operations. A local checkout/build/test run was not available in this session; do not treat tests as passed. Run npm ci, npm test -- --runInBand, npm run lint, Android assembleDebug, and iOS pod install/build after checkout. The package-lock root dependency list was synchronized, but full transitive dependency resolution should be checked with npm install if npm reports a lock mismatch.

## API decisions still required
- Confirm exact GSM identifier request key. gsmImeiNumber is a client-side proposal; the existing Postman request does not define it.
- Confirm whether coordinates are required on both register and login, and the server privacy/retention policy.
- Confirm OTP/device verification because the project scope leaves authentication/verification subject to agreement. Mobile number plus IMEI alone must not be treated as proof of identity.
- Confirm successful response schema: user, machine, association with role/clientIdentity/permissions, accessToken, refreshToken and expiresAt.
- Confirm actual DEV/UAT/PROD base URLs and whether /api or /api/v1 belongs in APP_API_URL.
- Confirm token lifecycle and stable API error formats.

## Protocol items retained as blocked
The supplied C file has ambiguous topic families, symbolic numeric enum constants and partial/inconsistent command examples. Live publishing remains disabled until final topic/ACLs, FunctionName and ClintID numeric IDs, acknowledgement correlation, telemetry motor-state field, QoS and retained-message policy are confirmed by firmware/broker owners.

# Setup / integration update — 2026-12-30

## Completed on branch setup/gsm-auth-location
- Updated mobile login and registration request handling to use mobile number + GSM IMEI/GSM ID instead of password fields.
- Added a one-time, foreground location acquisition step before submitting authentication; sends latitude, longitude, accuracy and capture timestamp.
- Added Android coarse/fine location permission declarations and iOS location usage purpose text.
- Added a passwordless Postman request proposal and MQTT_API_CONTRACT.md documenting request/response expectations and open questions.
- Removed fake API host defaults; live requests fail with API_BASE_URL_MISSING until APP_API_URL is supplied.
- Mock mode defaults to DEV only; UAT/PROD defaults to live mode unless USE_MOCK_DATA is explicitly enabled.
- Updated README installation and DEV/UAT/PROD build setup.
- Added tests for live auth request payloads, password omission and coordinate validation.
- Existing MAIN/SUB, member cap, permission separation, MQTT service and fail-closed live command gate remain in place.

## Validation status
This work was committed using GitHub file operations. No local checkout, npm install, Jest, lint, Android Gradle build, iOS pod install or physical-device location test was run in this session. Do not treat these tests/builds as passed. The location provider is currently isolated through React Native's navigator geolocation provider; the installed native provider implementation and Android/iOS runtime permission prompt must be verified on an actual build. If the target React Native runtime does not expose navigator.geolocation, add and install the community geolocation native package and regenerate package-lock via npm install.

## API confirmation still required
- Confirm REST GSM field name: gsmImeiNumber is a proposed client property; Postman does not define it.
- Confirm whether coordinates are required on register and login, and document purpose/retention.
- Confirm OTP or device verification. The scope leaves verification method subject to agreement; mobile number + IMEI alone is not sufficient proof of ownership.
- Confirm response schema: user, machine, association with role/clientIdentity/permissions, accessToken, refreshToken, expiresAt.
- Confirm real DEV/UAT/PROD hosts and /api versus /api/v1 base prefix.
- Confirm refresh-token expiry/rotation and business error codes.

## MQTT firmware/broker blockers
The supplied C source has multiple candidate topic structures, symbolic function/client IDs and incomplete sample payloads. Live command publishing remains disabled until final topics and ACLs, numeric FunctionName and ClintID, command/ack correlation, authoritative motor-state telemetry key, QoS and retained-message policy are confirmed.


## UI architecture and auth flow update — 2026-12-30
- Reduced App.js to the SafeAreaProvider + AppNavigator app shell.
- Added dedicated AppNavigator, startup splash, login and registration screens.
- Added shared AppScreen and AppBrand components and exported them through common components.
- Added startup foreground location permission request; a fresh coordinate fix is acquired only on login/register submit. No background location access is requested.
- Centralized AppText font family/font size and made AppTextInput accept explicit fontFamily/fontSize with typography defaults. Auth screens pass both explicitly.
- Added form-level validation for Indian mobile number and GSM identifier, inline errors, disabled submit during requests, and loading state on API calls.
- Updated Android and iOS native launch screen branding and added authentication form validation tests.
- Added Settings entry point in the dashboard navigation actions.
- Updated README with architecture, typography and permission lifecycle.

## Validation
GitHub source edits only; no local npm install, Jest, lint, Android build, iOS build or device permission test has been run. Confirm package-lock with npm install/npm ci and run all native checks after checkout.