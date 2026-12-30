# Integration details awaiting confirmation

## Scope interpretation

The Full Scope PDF describes the whole product program, including Admin Panel, Node.js MQTT router, .NET API and mobile deliverables. This repository change implements the mobile requirements explicitly given by the user. Where the supplied PDF's broader router/topology examples differ from the user's direct React Native-to-broker architecture, the user's architecture governs this app: the .NET API authorizes the mobile session and MQTT credentials/topics; the mobile client exchanges telemetry and commands with the broker directly. Admin Panel, router service and server deployment work remain with their owning project teams.

This list records facts that the mobile project cannot safely supply on its own. The app does not embed production API URLs, broker credentials, or guessed topics, command enum IDs, motor-state fields, or settings payloads. The ON/OFF command tokens shown in the app were copied from the supplied protocol file; live command construction remains blocked until the missing protocol identifiers are confirmed.

## .NET API team

- Confirm the DEV, UAT, and PROD HTTPS base URLs and whether they include the `/api/v1` prefix. Current example URLs are placeholders only. Build values can be selected with `APP_ENV` and optionally overridden with `APP_API_URL`.
- Confirm the agreed API version and the login/register/refresh/logout request and response schemas. The client currently expects an envelope with `data` containing `user`, `machine`, `association`, `machines`, `accessToken`, and `expiresAt`; refresh is expected to return a refreshed session in `data`. Each per-GSM `association` must return the trusted `role`, exact `clientIdentity` (MAIN or SUB1–SUB4), and independent permission flags; the app does not derive the identity or permissions from a display label.
- Confirm token type, expiry units and timezone, refresh-token rotation, refresh failure behavior, and logout/revocation semantics. Confirm whether logout and MQTT credential revocation must complete before local logout.
- Confirm whether the proposed route map in `src/constants/apiEndpoints.js` matches the server: `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/users/me`, `/users/me/machines`, `/machines`, `/machines/{gsmId}`, `/machines/{gsmId}/faults`, `/machines/{gsmId}/members`, `/members/{memberId}`, and `/members/{memberId}/permissions` (GET/PUT).
- Confirm that the current endpoint route proposals for MQTT authorization lifecycle are correct: POST `/machines/{gsmId}/mqtt-connection`, `/mqtt-refresh`, and `/mqtt-disconnect`. If the backend uses different route names or methods, provide the definitive contract before enabling live mode.
- Confirm response envelopes and fields for machine status/details, telemetry/fault REST data, GSM-to-user associations, member list/create/update/delete, and permissions. Specify whether permissions are included in login and member-list responses or need separate reads.
- Confirm canonical MAIN/SUB role values, active/inactive member behavior, member limit enforcement, duplicate mobile rules, and whether the server is authoritative for the one MAIN plus four SUB constraint.
- Confirm error response format and stable codes for validation, duplicate links, missing GSM/member, forbidden access, rate limiting, expired/invalid token, and server errors. The API client maps HTTP statuses but should map business error codes after confirmation.
- Confirm pagination, sorting, request-id header behavior, idempotency support for member creation and command requests, and any required client/app version headers.
- Provide a non-production test account and API environment for an authenticated mobile smoke test after the response contracts are confirmed.

## MQTT broker / service team

- Confirm MQTT.js compatibility and exact broker URL format for DEV/UAT/PROD, including `wss:` path, ports, TLS certificate chain, and any platform-specific certificate requirements. PROD currently rejects non-WSS URLs.
- Confirm the temporary authorization response fields and types. The live adapter currently consumes `brokerUrl`, `clientId`, `username`, `password`, `subscriptions` (strings or `{topic, kind}` entries), optional `commandTopic`, and optional `commandQos`.
- Confirm credential expiry, renewal timing, token rotation, revocation, client ID uniqueness, connection limits, keepalive, clean-session policy, reconnect/backoff policy, and whether subscriptions are restored server-side or by the client.
- Confirm per-GSM ACL behavior for `canRead` and `canCommand`, exact authorized subscription topics and QoS, whether retained messages are sent, and how permission revocation affects an already-connected client.
- Current local permissions are captured when the MQTT repository connects; this app has no confirmed API push/poll contract for permissions changing during an open session. Immediate revocation must be enforced by broker ACL/session revocation, with the API supplying a refreshed scoped authorization on reconnect. Confirm the expected behavior and refresh trigger.
- Current live subscriptions request QoS 0; live command publishing uses API `commandQos` or the adapter's QoS 1 fallback, and does not set `retain` (MQTT.js defaults false). These are implementation defaults, not confirmed GSM requirements. Confirm them per topic before any live publishing is enabled.
- Confirm whether a command-only authorization response should include no subscriptions, and whether API authorization must be refreshed after GSM switching or permission changes.
- Confirm delivery guarantees and what a successful publish callback means. The app distinguishes broker publish acknowledgement from a hardware/business acknowledgement; it does not treat MQTT PUBACK as proof that a machine executed a command.
- Provide broker test credentials, test GSM association, expected reconnect behavior, and a safe test topic/command before live broker verification.

## Hardware / protocol team

- Provide the versioned telemetry payload schema, field names, data types, units, valid ranges, machine identity mapping, timestamp format/timezone, and behavior for missing, stale, or malformed readings.
- Provide the fault/alarm payload schema, stable fault codes, severity mapping, clear/resolve behavior, timestamp format, and whether faults arrive as retained or repeated messages.
- Provide the approved command catalog with parameter schema, validation, units, safety limits, authorization rules, and the exact topic mapping supplied or authorized by the API. The generic `DEMO_PING` sample remains mock-only; the supplied `json.c` also lists candidate motor ON/OFF command values, but its unresolved enum IDs prevent live publishing for now.
- Provide the command acknowledgement schema, correlation identifier, accepted/rejected/running/completed states, negative acknowledgement details, timeout expectations, retry/idempotency rules, and behavior for duplicate/out-of-order acknowledgements.
- Provide sanitized sample telemetry, fault, command, and acknowledgement payload fixtures for automated tests, plus a safe non-production GSM/controller for end-to-end verification.
- Confirm payload encoding (JSON or otherwise), schema-version negotiation, and compatibility behavior when a device sends an unknown field or version.

### Follow-up after reviewing the supplied Full Scope PDF and `json.c`

- `json.c` supplies telemetry keys `RYV`, `YBV`, `BRV`, `RC`, `YC`, `BC`, `BATV`, and `SIGP`, with timestamp `DT`, unit identifier `UnitID`, and the fault container spelled `FoultFlag`. The parser accepts that spelling and the requested `FaultFlag` spelling. Confirm whether the misspelling is the deployed wire contract and provide flag data types, meanings, active polarity, and clear behavior.
- The example command names/values are `MOTOR_CMD` / `onmotor` and `MOTOR_OFF` / `offmotor`, grouped under `CmdType` category `MoterCmd`. The sample response uses `ClintResponse: "CMD PROCESSED OK"`. The mobile app has a confirmation UI and demo workflow for both commands. A live payload is blocked unless the protocol function enum value and authenticated client ID value are provided; these must not be guessed from enum order.
- Confirm the authoritative motor state field and state values. Neither the supplied telemetry example nor the rest of the inspected `json.c` defines an authoritative motor ON/OFF telemetry value, so the dashboard currently displays Unknown and never mirrors a button press.
- Confirm the full positive and negative acknowledgement schemas, which topic carries them, and add a command correlation identifier. The example response has no identifier; the app can time out and recognize the exact success string but cannot safely attribute an uncorrelated response to a specific command in a multi-message stream.
- `json.c` contains two incompatible example topic families (`gsmmqttas/{ID}/...` and `devices/{ID}/...`) and the PDF explicitly calls its proposed topics illustrative. Provide the final broker topic directions, topic ACLs, QoS and retained-message policy through the API contract. Live mobile code uses API-authorized exact topics only.
- Confirm final normalized JSON schema. The supplied C-like samples contain symbolic enum constants, comments, trailing commas, mixed array/scalar `CmdType` entries, and spelling inconsistencies, so they are not directly valid JSON fixtures. Provide valid wire payloads for telemetry, faults, ON/OFF, settings read/write, success/rejection acknowledgement, timeout/retry, and reconnect tests.
- Confirm whether settings identifiers are readable/writable via MQTT and provide request and response payloads for Device Information, SIM Information, System Settings, Motor Settings, Overload Protection, No Load Protection, and No Load Reset. The app lists the supplied symbolic field identifiers in read-only sections until those operations are defined.
- Provide the numeric mapping from MAIN/SUB1–SUB4 identity to protocol `ClintID`, and confirm whether `SUB5` enum entries in `json.c` are obsolete for this product. The mobile app enforces MAIN + SUB1–SUB4 and never assigns SUB5.

## Product / release owners

- Confirm the app name, support/privacy URLs, required legal text, production signing-key ownership, application ID, release track, and final version-number policy. Signing key/password must be supplied through the documented build environment and must not be committed.
- Confirm expected behavior for an inactive association, machine marked offline, no telemetry, telemetry timeout, permission changes during an open session, and whether MAIN users may also have SUB associations on other GSMs (the mock supports per-GSM roles).
- Provide an unlocked Android test device/emulator and screen sizes for interactive workflow and layout verification. The prior connected device was locked, so native interactive verification remains incomplete.

## Current implementation boundary

- DEV/UAT/PROD base selection is centralized. Base URLs remain explicit placeholders until the API owner provides actual values. `APP_ENV` accepts `DEV`, `UAT`, or `PROD`; `USE_MOCK_DATA` defaults to `true` and can be set to `false` at bundle time.
- Live MQTT credentials and exact topics are consumed only from API authorization data. Wildcard subscriptions are rejected; read permission is required to subscribe; command permission is required to publish.
- Live incoming data is parsed as JSON when possible and tagged with a `kind` only when the API provides topic metadata. Raw message text is retained for non-JSON frames.
- Live publish completion reports broker acknowledgement only; the dashboard waits separately for `ClintResponse: "CMD PROCESSED OK"` and times out if no response arrives. The supplied response has no command ID, so confirm delivery ordering/retained-message behavior and add correlation before production use.
- `GSM_PROTOCOL_LIVE_PUBLISH_CONFIRMED` is explicitly `false`. Both the repository and live adapter reject all publish attempts while it remains false; mock/demo commands still use only the isolated mock service. Change this gate only after firmware/broker confirmation and live tests.
- Live connect restores authorized subscriptions after each reconnect. The subsequent repository subscription call is idempotent for that connection, avoiding duplicate SUBSCRIBE packets. Explicit unsubscribe suppresses automatic subscription restoration until a new subscribe/connect operation.
- Mock data remains the default and supports the current full workflow. Mock telemetry, fault examples, and demo command are clearly marked as samples.
