import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-plugin-prettier'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: { prettier },
    rules: {
      '@next/next/no-document-import-in-page': 'off',
      'prettier/prettier': 'error',
      // Inherited base code uses these widely; keep as warnings.
      '@typescript-eslint/no-explicit-any': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
      'react-hooks/refs': 'warn',
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Build-time script (CommonJS)
    'generator_lang.ts',
    // Kịch bản Playwright chạy bằng node, không thuộc app
    'e2e/**',
  ]),
])

export default eslintConfig
