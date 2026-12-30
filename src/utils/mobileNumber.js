export const normalizeMobileNumber = value => String(value ?? '').trim();

export const sanitizeMobileNumberInput = value => String(value ?? '').replace(/\D/g, '');

export const validateMobileNumber = value => {
  const mobile = normalizeMobileNumber(value);
  if (!mobile) return {valid: false, value: '', message: 'Enter your 10-digit mobile number.'};
  if (!/^\d+$/.test(mobile)) return {valid: false, value: mobile, message: 'Use digits only.'};
  if (mobile.length !== 10) return {valid: false, value: mobile, message: 'Mobile number must contain exactly 10 digits.'};
  if (!/^[6-9]/.test(mobile)) return {valid: false, value: mobile, message: 'Indian mobile numbers must start with 6, 7, 8 or 9.'};
  return {valid: true, value: mobile, message: ''};
};

export default {normalizeMobileNumber, sanitizeMobileNumberInput, validateMobileNumber};
