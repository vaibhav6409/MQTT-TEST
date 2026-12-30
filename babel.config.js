module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [function buildEnvironment() {
    return {
      name: 'mqtt-build-environment',
      visitor: {
        MemberExpression(path, state) {
          const node = path.node;
          if (node.computed || node.object?.type !== 'MemberExpression' || node.object.object?.name !== 'process' || node.object.property?.name !== 'env') return;
          const key = node.property?.name;
          if (!['APP_ENV', 'APP_API_URL', 'USE_MOCK_DATA'].includes(key)) return;
          const raw = process.env[key];
          if (raw === undefined) return;
          const value = key === 'USE_MOCK_DATA' ? !['false', '0', 'no'].includes(raw.toLowerCase()) : raw;
          path.replaceWith(require('@babel/types').valueToNode(value));
        },
      },
    };
  }],
};
