# GSM Protocol Confirmation Questions

**Audience:** GSM firmware developer, MQTT broker owner, and .NET API team  
**Purpose:** Resolve the wire-contract gaps before enabling live mobile commands or claiming hardware compatibility.

The React Native app keeps live MQTT publishing disabled until these values are confirmed and reviewed. The sample protocol is C-like documentation rather than valid JSON in several places (symbolic enum constants, trailing commas, comments, and mixed `CmdType` arrays). Please provide valid, versioned JSON fixtures from the firmware.

## 1. Motor status telemetry

1. Which exact telemetry key reports the actual motor state? The supplied telemetry sample has `RYV`, `YBV`, `BRV`, `RC`, `YC`, `BC`, `BATV`, and `SIGP`, but no motor state. `MQTT_SEAT_MOTOR_ON` is a settings enum and is not evidence of a live status field.
2. What are the exact wire values for ON, OFF, transitioning, stopped by fault, and unavailable/unknown? Is the field in `Variables`, at the message top level, or in a separate topic?
3. Is motor state authoritative only from subsequent GSM telemetry? How quickly is it published after a command and is it retained?
4. Please provide ON, OFF, unknown, stale, and fault-stop telemetry fixtures, including `DT` format/timezone and the unit identifier.
5. Confirm the envelope schema and types for `FunctionName`, `UnitID`, `Username`, `Password`, `DT`, `DataType`, `Variables`, and the optional `GsmAsID` / `IMEI` entries. Are `Variables` arrays of one-key objects part of the real wire format or only a documentation convention?

## 2. `FunctionName` numeric IDs

1. Please provide the numeric `FunctionName` value for every message the mobile app may send or receive, especially `MQTT_BROKER_TOPIC_DATA_TO_GSM` for motor commands and the corresponding GSM/broker reply.
2. The sample telemetry uses literal `FunctionName: 10`, while the enum uses implicit values and registration reply names are referenced in examples but are not declared in the shown enum. Which firmware enum/version is authoritative, and can you supply an explicit numeric table?
3. Confirm whether IDs are stable across firmware versions and what the app should do with unknown IDs.

For completeness, the enum lists `MQTT_GSM_REGISTRATION`, `MQTT_MASTER_REGISTRATION`, `MQTT_SUB1_REGISTRATION` through `MQTT_SUB5_REGISTRATION`, `MQTT_CLIENT_DATA_TO_BROKER_TOPIC`, `MQTT_BROKER_TOPIC_DATA_TO_CLIENT`, `MQTT_GSM_DATA_TO_BROKER_TOPIC`, `MQTT_BROKER_TOPIC_DATA_TO_GSM`, `MQTT_CLIENT_SEATTING_DATA_TO_BROKER_TOPIC`, `MQTT_BROKER_TOPIC_SEATTING_DATA_TO_CLIENT`, `MQTT_GSM_SEATTING_DATA_TO_BROKER_TOPIC`, `MQTT_BROKER_TOPIC_SEATTING_DATA_TO_GSM`, and `MQTT_SEATTING_FUNCTION`. The examples also reference reply symbols such as `MQTT_GSM_REGISTRATION_REPLY`, `MQTT_MASTER_CLIENT_REGISTRATION_REPLY`, `MQTT_SUB1_REGISTRATION_REPLY` through `MQTT_SUB4_REGISTRATION_REPLY`, and `MQTT_CLIENT_SEATTING_DATA_TO_GSM_CONTROLLER`, which are not declared in the displayed enum. Please identify the actual symbols and explicit numeric values for each supported message.

## 3. Client ID numeric values

1. Please give explicit numeric `ClintID` values for exactly `MAIN`, `SUB1`, `SUB2`, `SUB3`, and `SUB4`.
2. Confirm how the mobile user's identity is bound to a GSM association and which client value the backend authorizes for that session. Do not assume the MQTT broker's string `clientId` equals this payload enum.
3. The C file also declares `SUB5` and an `MQTT_DT_APP_SUB5` device type. Confirm these are obsolete for this product and that firmware rejects or ignores SUB5. This app supports only MAIN plus SUB1–SUB4 per GSM.

## 4. Final MQTT topics and directions

The file shows multiple incompatible candidates. Please select one final case-sensitive topic map and specify `{GSM_ID}` / mobile substitutions:

| Candidate shown in supplied files | Example paths | Direction that needs confirmation |
| --- | --- | --- |
| `gsmmqttas/{identity}/...` | `/register`, `/data`, `/command` for GSM, MAIN and SUB identities | The examples do not establish the mobile's final subscribe/publish paths or routing rules. |
| `devices/{GSM_ID}/...` | `/register`, `/data`, `/command`, `/client/data`, `/client/command` | The prose labels GSM→broker data, broker→GSM command, client→broker data and broker→client command, but the exact endpoints and client identity path are unclear. |
| Full Scope PDF proposal | `gsmmqttas/{GSM_ID}/data`, `/command`, `/register`, plus `/users/{MOBILE}/data` and `/users/{MOBILE}/command` | The PDF explicitly describes these as illustrative; confirm whether they are adopted. |

Please confirm for each topic: publisher, subscribers, GSM/user authorization scope, payload type, whether registration is required, and the exact topic ACL. The app will continue using only exact topics returned by API authorization; it will not choose among these examples itself.

## 5. Command payload and acknowledgement

1. Confirm the exact valid JSON for Motor ON and OFF. The file shows candidate values `MOTOR_CMD` / `onmotor` and `MOTOR_OFF` / `offmotor` in the `MoterCmd` category. Confirm spelling, casing, nesting, required `UnitID`, `Phno`, `Username`, `Password`, and `DT` fields, and whether credentials must be blank/omitted.
2. Confirm the numeric `FunctionName` and `ClintID` fields required in those payloads; both remain unresolved in the app.
3. The only positive response example is `Variables: [{"ClintResponse":"CMD PROCESSED OK"}]`. Confirm which device/broker publishes it and to which topic. Provide exact rejected, malformed, unauthorized, busy, expired, and execution-failed responses.
4. Add a command correlation ID or confirm a strict single-command request/response ordering with no retained/stale acknowledgements. State whether `CMD PROCESSED OK` means broker accepted, controller accepted, or motor actually changed state. These are separate outcomes.
5. Confirm acknowledgement timeout, retry, idempotency, duplicate command, and out-of-order behavior. The current 15-second UI timeout is a provisional client timeout, not a firmware contract.

## 6. QoS, retained messages, and connection lifecycle

1. Confirm QoS independently for registration, telemetry, fault, command, and acknowledgement topics, and what PUBACK means for each.
2. Confirm retained-message policy per topic. In particular, must commands/acks never be retained, and should latest telemetry or status be retained?
3. The live adapter currently subscribes at QoS 0, sets MQTT.js `clean: true`, reconnects every 3 seconds, and re-subscribes in each `connect` event. Commands use API `commandQos` or an existing fallback of QoS 1; publish does not set retain, so MQTT.js defaults it to false. Confirm all of these against the broker and firmware requirements.
4. Confirm keepalive, connection timeout, client ID uniqueness, credential TTL/refresh, TLS/WSS requirements, and how broker ACL changes terminate existing sessions.

## 7. Telemetry and fault fields

1. Confirm the supported keys and value types/units/ranges for `RYV`, `YBV`, `BRV`, `RC`, `YC`, `BC`, `BATV`, and `SIGP`; whether zero means a valid reading or missing data; and how stale data is identified.
2. The supplied packet spells the fault container `FoultFlag`; the product requirement spells it `FaultFlag`. Confirm deployed spelling and whether both can occur.
3. Confirm each flag's meaning, active value/polarity, clear behavior, and if any flag (for example `Statripflag`) implies motor state. The UI currently reports active flags where value is numeric/string `1` or boolean `true`; do not interpret flags as motor ON/OFF without confirmation.
4. Confirm whether faults share the telemetry topic/message or have a separate topic and message schema.

The sample flag names whose meanings and active/clear values need confirmation are `Uvflag`, `Ovflag`, `VLEDflag`, `OVCflag`, `UDCflag`, `Cledflag`, `Rsppflag`, `Vsppflag`, `Vsledflag`, `Csppflag`, `Statripflag`, `Powoffflag`, and `Cablflag`. Confirm exact spelling and whether these names/casing are stable wire keys. The surrounding fault envelope is shown only as `FoultFlag` in the supplied sample.

## 8. Settings identifiers

The settings enum lists the following identifiers. Please confirm which are readable, writable, sensitive, or unsupported, their payload and value schemas, and how the seven mobile sections map to firmware operations.

| Mobile section | Identifiers found in `MQTT_SEATTING_FUNCTION_E` |
| --- | --- |
| Device Information | `MQTT_SEAT_FW_NO`, `MQTT_SEAT_IMEI_NO`, `MQTT_SEAT_COMPANY_NO`, `MQTT_SEAT_SERVICE_NO`, `MQTT_SEAT_MAS_P_NO`, `MQTT_SEAT_SUB_A_NO`, `MQTT_SEAT_SUB_B_NO`, `MQTT_SEAT_SUB_C_NO`, `MQTT_SEAT_SUB_D_NO`, `MQTT_SEAT_PHONE_NO` |
| SIM Information | `MQTT_SEAT_IMSI_NO`, `MQTT_SEAT_ICCID_NO`, `MQTT_SEAT_SIM_USE_NAME`, `MQTT_SEAT_SIM_USE_PASS`, `MQTT_SEAT_SIM_APN_NAME`, `MQTT_SEAT_SIM_APN_PASS`, `MQTT_SEAT_SIM_OPT_NAME`, `MQTT_SEAT_PDP_CONTEXT` |
| System Settings | `MQTT_SEAT_UFS_ERASED`, `MQTT_SEAT_SMS_LANGUAGE`, `MQTT_SEAT_AM_SWITCH`, `MQTT_SEAT_CABLE_ON` |
| Motor Settings | `MQTT_SEAT_MOTOR_ON` |
| Overload Protection | `MQTT_SEAT_OL_ON`, `MQTT_SEAT_OLA`, `MQTT_SEAT_OLTD` |
| No Load Protection | `MQTT_SEAT_NL_ON`, `MQTT_SEAT_NLA`, `MQTT_SEAT_NLTD` |
| No Load Reset | `MQTT_SEAT_NL_RST_ON`, `MQTT_SEAT_NL_RST_PW`, `MQTT_SEAT_NL_RST_HH`, `MQTT_SEAT_NL_RST_MM` |

`MQTT_SEAT_SUB_E_NO` also exists in the source enum. It is intentionally excluded from the mobile sections because the confirmed mobile product limit is four SUB identities. Confirm whether the firmware enum should remove/disable that fifth slot.

## Review and sign-off

- Firmware owner / version: ____________________
- Broker owner: ____________________
- API owner: ____________________
- Confirmed fixture/version/date: ____________________
- Approval to enable live command gate after implementation and test: ____________________
