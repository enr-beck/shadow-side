/* ESLint for the code. Layout (line width, quotes, commas) is Prettier's job: npm run format. */
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  /* The intro is the same file in all games of Soft Cap Games, copied unchanged from soft-cap-brand. */
  globalIgnores([
    'dist/',
    'dist-move/',
    'test-results/',
    'playwright-report/',
    'public/softcap-splash.js',
    /* A quick page to try the idea, not part of the game. */
    'planning/prototype/',
  ]),
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  js.configs.recommended,
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      /* Without storage the game simply forgets, so there is nothing to do in "catch {}". */
      'no-empty': ['error', { allowEmptyCatch: true }],
      /* Numbers in template strings are fine, objects and null stay errors. */
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
    },
  },
  {
    /* The service worker has a type check of its own. */
    files: ['src/service-worker.ts', 'src/move/service-worker.ts'],
    languageOptions: {
      parserOptions: { projectService: false, project: './tsconfig.worker.json' },
    },
  },
  {
    files: ['tests/**', 'scripts/**'],
    rules: {
      /* A wrong "!" makes the test or script fail at once. */
      '@typescript-eslint/no-non-null-assertion': 'off',
      /* Playwright wants "{}" for a fixture that needs no others. */
      'no-empty-pattern': 'off',
    },
  },
);
