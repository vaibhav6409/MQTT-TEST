import {validateMobileNumber} from '../src/utils/mobileNumber';

const validGsm = value => /^[A-Za-z0-9-]{3,32}$/.test(String(value || '').trim());

describe('authentication form validation', () => {
  test('accepts a valid Indian mobile number', () => {
    expect(validateMobileNumber('9876543210').valid).toBe(true);
  });
  test('rejects empty, short and invalid-prefix mobile numbers', () => {
    expect(validateMobileNumber('').valid).toBe(false);
    expect(validateMobileNumber('98765').valid).toBe(false);
    expect(validateMobileNumber('5123456789').valid).toBe(false);
  });
  test('accepts a GSM IMEI or GSM identifier and rejects blank/invalid values', () => {
    expect(validGsm('866224080329922')).toBe(true);
    expect(validGsm('GSM-1001')).toBe(true);
    expect(validGsm('')).toBe(false);
    expect(validGsm('A'.repeat(33))).toBe(false);
  });
});
