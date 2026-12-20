import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'

export default [
  { ignores: ['dist'] },
  {
    // Build/config files run in Node, not the browser
    files: ['vite.config.js', '*.config.{js,cjs}'],
    languageOptions: { globals: globals.node },
  },
  {
    // Build scripts (Node ES modules)
    files: ['scripts/**/*.mjs'],
    languageOptions: { globals: globals.node, ecmaVersion: 'latest', sourceType: 'module' },
    rules: js.configs.recommended.rules,
  },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...js.configs.recommended.rules,
      // The two classic hook rules. react-hooks 7's recommended set adds the
      // React Compiler rules (set-state-in-effect, immutability, purity, ...),
      // which flag ~40 existing spots: adopt those in their own PR.
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
  {
    // No console.log in the app: debug logs leaked passwords and tokens to the
    // browser console (sign-up payload, login credentials). Errors and warnings
    // may stay; ApiClient._log uses console.debug in development only.
    files: ['src/**/*.{js,jsx}'],
    rules: { 'no-console': ['error', { allow: ['warn', 'error', 'debug'] }] },
  },
]
