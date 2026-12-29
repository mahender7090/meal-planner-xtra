const preset = require('@react-native/jest-preset/jest-preset');

// React Navigation, react-native-screens and urql ship ES modules; let babel transform them too.
const esm = ['@react-navigation', 'react-native-screens', 'react-native-safe-area-context', 'urql', '@urql', 'wonka', 'graphql'];
module.exports = {
  preset: '@react-native/jest-preset',
  transformIgnorePatterns: [`node_modules/(?!(?:.pnpm/)?((jest-)?react-native|@react-native(-community)?|${esm.join('|')})/)`],
};
