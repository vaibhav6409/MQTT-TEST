export const APP_NAME = 'SNR Motor Control';
const requestedEnvironment = process.env.APP_ENV || 'DEV';
export const APP_ENV = ['DEV', 'UAT', 'PROD'].includes(requestedEnvironment) ? requestedEnvironment : 'DEV';
