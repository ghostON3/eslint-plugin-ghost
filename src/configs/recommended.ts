export const recommended = {
  rules: {
    'ghost/no-date-in-domain': 'error',
    'ghost/no-process-env-in-method': 'error',
    'ghost/no-platform-branch': 'error',
    'ghost/no-test-only': 'error',
    'ghost/no-hardcoded-string-in-jsx': 'warn',
    'ghost/no-locale-method-without-locale': 'warn',
    'ghost/no-hardcoded-user-message': 'warn',
    'ghost/no-timezone-naive-date': 'warn',
    'ghost/no-catch-rewrap': 'warn',
    'ghost/require-error-logged': 'warn',
  },
} as const;
