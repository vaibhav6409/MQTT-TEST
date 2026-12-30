# MQTT Mobile API Contract — GSM authentication

The mobile app does not request or send a user password. Registration and login use the mobile number and GSM device IMEI/GSM ID. After the user taps Register or Login, the phone obtains one foreground location fix and sends latitude/longitude with the request. No background tracking is requested.

## Proposed authentication body (confirm field names with .NET)
```json
{
  "mobileNumber": "9876543210",
  "gsmImeiNumber": "866224080329922",
  "latitude": 16.8524,
  "longitude": 74.5815,
  "locationAccuracy": 18.5,
  "locationCapturedAt": "2026-12-30T07:30:00.000Z"
}
```
Values are illustrative. Coordinates are validated, permission denial / disabled location services blocks submit, and coordinates are not persisted locally.

## Routes from supplied Postman collection
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/profile
- POST /api/auth/refresh
- POST /api/auth/add-gsm

Confirm whether API base URL includes /api or /api/v1. Repository route constants omit the shared prefix.

## Required successful session response
The current auth hook expects a data object containing user, machine, association and accessToken. association must carry backend-authoritative role (MAIN/SUB), clientIdentity (MAIN/SUB1-SUB4), and independent permissions.canRead, permissions.canCommand and permissions.canManageMembers. Return accessible machines for profile display if users can have multiple GSM associations; return refreshToken and expiresAt for session renewal.

The backend must enforce active user/device state, duplicate mapping prevention, one MAIN plus maximum four SUB users, ownership and permissions. Never rely on UI visibility alone.

## Questions for the .NET API owner
1. Confirm exact GSM request field: gsmImeiNumber, imeiNumber, gsmNumber, gsmId or unitId. The firmware file documents IMEI and UnitID as GSM-{IMEI}, but not REST property names.
2. Confirm route prefix and actual DEV/UAT/PROD HTTPS URLs.
3. Confirm whether location is mandatory for login and registration, its purpose, retention, and whether denied location can proceed.
4. Confirm the authentication proof: scope says authentication/verification method is subject to agreement. Is OTP or device proof required? Mobile number + IMEI alone is not strong proof of ownership.
5. Supply successful and error responses, token expiry/refresh rotation and stable error codes.

## Security and privacy
- Foreground location only at user-initiated login/register; no background access.
- Do not log or store raw coordinates locally. Document server retention.
- Keep JWT material in Keychain/Android Keystore.
- MQTT secrets must be short-lived and returned by the authorized API; do not embed them in app code.
- Enforce role, account/device status and topic permissions in backend and broker ACLs.
