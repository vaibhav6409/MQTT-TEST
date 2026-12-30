export const APP_NAME = 'SNR Motor Control';
const requestedEnvironment = process.env.APP_ENV || 'DEV';
export const APP_ENV = ['DEV', 'UAT', 'PROD'].includes(requestedEnvironment) ? requestedEnvironment : 'DEV';
export const USE_MOCK_DATA = process.env.USE_MOCK_DATA === undefined ? true : !['false', '0', 'no'].includes(String(process.env.USE_MOCK_DATA).toLowerCase());
