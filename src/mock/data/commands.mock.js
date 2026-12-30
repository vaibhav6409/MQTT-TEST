// Demonstration command only; hardware command names and parameters are unconfirmed.
export const demoCommands = [{
  id: 'DEMO_PING',
  label: 'Send demo ping',
  topic: 'demo/commands/authorized',
  payload: {action: 'DEMO_PING'},
  mockOnly: true,
}];
export default demoCommands;
