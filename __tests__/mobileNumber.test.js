import {normalizeMobileNumber, sanitizeMobileNumberInput, validateMobileNumber} from '../src/utils/mobileNumber';
import * as AuthService from '../src/services/AuthService';

test.each(['6123456789', '7123456789', '8123456789', '9123456789'])('accepts an Indian mobile number beginning %s', value => {
  expect(validateMobileNumber(value)).toMatchObject({valid: true, value, message: ''});
});

test('trims outer whitespace, rejects short and long numbers, and rejects letters and punctuation', () => {
  expect(validateMobileNumber(' 9876543210 ')).toMatchObject({valid: true, value: '9876543210'});
  expect(normalizeMobileNumber(' 9876543210 ')).toBe('9876543210');
  expect(validateMobileNumber('987654321')).toMatchObject({valid: false, message: 'Mobile number must contain exactly 10 digits.'});
  expect(validateMobileNumber('98765432101')).toMatchObject({valid: false, message: 'Mobile number must contain exactly 10 digits.'});
  expect(validateMobileNumber('98ab543210')).toMatchObject({valid: false, message: 'Use digits only.'});
  expect(validateMobileNumber('98-6543210')).toMatchObject({valid: false, message: 'Use digits only.'});
  expect(sanitizeMobileNumberInput(' 98a-765 43210 ')).toBe('9876543210');
});

test('rejects Indian mobile numbers beginning with 0 through 5 at form and service boundaries', () => {
  expect(validateMobileNumber('5123456789')).toMatchObject({valid: false, message: 'Indian mobile numbers must start with 6, 7, 8 or 9.'});
  expect(() => AuthService.login({mobile: '5123456789', gsmNumber: 'GSM-1001'})).toThrow(/start with 6, 7, 8 or 9/);
  expect(() => AuthService.register({mobile: '12345', gsmNumber: 'GSM-1001'})).toThrow(/exactly 10 digits/);
});
