import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import { defineConfig, globalIgnores } from 'eslint/config'
import { importX } from 'eslint-plugin-import-x'
import tseslint from 'typescript-eslint'

export default defineConfig([
  globalIgnores([
    '**/build/',
    '**/dist/',
    '**/coverage/',
    '**/tap-snapshots/',
    'packages/console-client/src/kiota-client/',
  ]),
  {
    files: ['**/*.ts'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylisticTypeChecked,
      stylistic.configs.customize({ braceStyle: '1tbs' }),
    ],
    plugins: { 'import-x': importX },
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      'array-callback-return': 'error',
      'curly': 'error',
      'eqeqeq': 'error',
      'no-await-in-loop': 'error',
      'no-console': 'error',
      'no-else-return': 'error',
      'no-implicit-coercion': 'error',
      'no-nested-ternary': 'error',
      'no-param-reassign': 'error',
      'object-shorthand': 'error',
      'prefer-template': 'error',

      'import-x/order': ['error', { 'groups': [['builtin', 'external']], 'newlines-between': 'always' }],

      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/explicit-function-return-type': ['error', { allowExpressions: true }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/prefer-nullish-coalescing': 'off',

      '@stylistic/arrow-parens': 'off',
      '@stylistic/comma-dangle': ['error', {
        arrays: 'always-multiline',
        objects: 'always-multiline',
        imports: 'always-multiline',
        exports: 'always-multiline',
        enums: 'always-multiline',
        functions: 'ignore',
      }],
      '@stylistic/list-style': 'off',
      '@stylistic/max-len': ['error', {
        code: 120,
        ignoreTrailingComments: true,
        ignoreUrls: true,
        ignoreStrings: true,
        ignoreTemplateLiterals: true,
        ignoreRegExpLiterals: true,
      }],
      '@stylistic/max-statements-per-line': ['error', { max: 2 }],
      '@stylistic/member-delimiter-style': 'off',
      '@stylistic/no-multiple-empty-lines': ['error', { max: 2 }],
      '@stylistic/operator-linebreak': ['error', 'before', { overrides: { '=': 'ignore', '|': 'ignore', '&': 'ignore' } }],
      '@stylistic/quote-props': ['error', 'as-needed', { unnecessary: false }],
      '@stylistic/quotes': ['error', 'single', { avoidEscape: true, allowTemplateLiterals: 'always' }],
      '@stylistic/space-before-function-paren': ['error', {
        anonymous: 'never',
        asyncArrow: 'never',
        catch: 'always',
        named: 'never',
      }],
    },
  },
])
