module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        safe: false,
        allowUndefined: true,
      },
    ],
    // A-5 spike: @formatjs/intl-pluralrules 6.x ships static class blocks, which the RN preset does not lower.
    '@babel/plugin-transform-class-static-block',
    'react-native-worklets/plugin',
  ],
};
