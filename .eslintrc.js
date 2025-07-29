/** @type {import('eslint').Linter.Config} */
module.exports = {
  parser: '@typescript-eslint/parser', // Analizador para TypeScript
  parserOptions: {
    ecmaVersion: 2020,
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true, // Habilita JSX
    },
    project: './tsconfig.json', // Opcional, útil para reglas más estrictas
  },
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  plugins: [
    'react',
    'react-hooks',
    '@typescript-eslint',
    'jsx-a11y',
    'import',
    'prettier',
  ],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended', // Reglas TS básicas
    'plugin:react/recommended',              // Reglas React
    'plugin:react-hooks/recommended',        // Reglas hooks
    'plugin:jsx-a11y/recommended',           // Accesibilidad
    'plugin:import/errors',
    'plugin:import/warnings',
    'plugin:import/typescript',
    'plugin:prettier/recommended',           // Prettier al final
  ],
  rules: {
    'prettier/prettier': 'error', // Marca como error si Prettier no está satisfecho
    'react/react-in-jsx-scope': 'off', // No necesario en React 17+
    'react/prop-types': 'off', // Usamos TypeScript, no PropTypes
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    'import/order': [
      'warn',
      {
        groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
        'newlines-between': 'always',
        alphabetize: {
          order: 'asc',
          caseInsensitive: true,
        },
      },
    ],
  },
  settings: {
    react: {
      version: 'detect', // Detecta versión automáticamente
    },
  },
};