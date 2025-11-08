import js from '@eslint/js';
import importPlugin from 'eslint-plugin-import';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import prettier from 'eslint-plugin-prettier';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config([
  // Archivos ignorados globalmente
  {
    ignores: ['dist/**', 'node_modules/**', '.vite/**', 'coverage/**'],
  },

  // Configuración para archivos TypeScript/React
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parser: tseslint.parser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
      globals: {
        ...globals.browser,
        ...globals.es2022,
      },
    },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      'jsx-a11y': jsxA11y,
      prettier,
      '@typescript-eslint': tseslint.plugin,
      import: importPlugin,
    },
    settings: {
      react: {
        version: 'detect', // Detecta automáticamente la versión de React
      },
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
        },
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      ...tseslint.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...reactHooks.configs['recommended'].rules,
      ...jsxA11y.configs.recommended.rules,

      // Prettier integration
      'prettier/prettier': 'error',

      // React 17+ JSX transform
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off', // Usamos TypeScript

      // Variables no usadas con patrón _
      'no-unused-vars': 'off', // Deshabilitamos el built-in
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: true,
          destructuredArrayIgnorePattern: '^_',
        },
      ],

      // React Refresh para desarrollo
      'react-refresh/only-export-components': [
        'warn',
        {
          allowConstantExport: true,
        },
      ],

      // TypeScript específico (sin reglas que requieran proyecto)
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'inline-type-imports',
        },
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
      // '@typescript-eslint/prefer-nullish-coalescing': 'error', // Requiere proyecto
      // '@typescript-eslint/prefer-optional-chain': 'error', // Requiere proyecto

      // Import ordering - migrado desde .eslintrc.js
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
  },

  // Configuración específica para archivos de test
  {
    files: ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.vitest,
      },
    },
    rules: {
      // Reglas más relajadas para tests
      '@typescript-eslint/no-explicit-any': 'off',
      'react-refresh/only-export-components': 'off',
    },
  },

  // Configuración para archivos de configuración JavaScript (sin TypeScript parsing)
  {
    files: ['*.config.js', 'eslint.config.js', 'prettier.config.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node,
        ...globals.es2022,
      },
    },
    plugins: {
      prettier,
    },
    rules: {
      // Reglas básicas para archivos de configuración JS
      'prettier/prettier': 'error',
    },
  },

  // Configuración para archivos de test y setup
  {
    files: [
      '**/__tests__/**/*.{ts,tsx}',
      '**/*.test.{ts,tsx}',
      '**/*.spec.{ts,tsx}',
      'src/__tests__/setup.ts',
      'e2e/**/*.{ts,tsx}',
    ],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parser: tseslint.parser,
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.es2022,
        global: 'readonly',
        process: 'readonly',
      },
    },
    rules: {
      // Reglas relajadas para archivos de test
      'no-undef': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      'react-refresh/only-export-components': 'off',
      'prettier/prettier': 'error',
    },
  },

  // Configuración específica para hooks con efectos complejos (SEO, Meta tags, Breadcrumbs)
  {
    files: ['src/hooks/useMetaTags.ts', 'src/hooks/useBreadcrumbs.ts'],
    rules: {
      'react-hooks/set-state-in-effect': 'off', // Estos hooks requieren setState en effects
    },
  },

  // Configuración para archivos de configuración TypeScript
  {
    files: ['*.config.ts', 'vite.config.ts'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parser: tseslint.parser,
      parserOptions: {
        project: ['./tsconfig.node.json'],
      },
      globals: {
        ...globals.node,
        ...globals.es2022,
      },
    },
    plugins: {
      prettier,
      '@typescript-eslint': tseslint.plugin,
    },
    rules: {
      // Reglas más relajadas para configs
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/prefer-nullish-coalescing': 'off',
      'prettier/prettier': 'error',
    },
  },
]);
