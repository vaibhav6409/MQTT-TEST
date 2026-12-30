export const APP_NAME = 'SNR Motor Control';
const requestedEnvironment = process.env.APP_ENV || 'DEV';
export const APP_ENV = ['DEV', 'UAT', 'PROD'].includes(requestedEnvironment) ? requestedEnvironment : 'DEV';

// Live backend calls are the default in every environment. Mock data is disabled.
export const USE_MOCK_DATA = false;
