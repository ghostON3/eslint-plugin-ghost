import { RuleTester } from '@typescript-eslint/rule-tester';
import { afterAll, describe, it } from 'vitest';

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

import * as parser from '@typescript-eslint/parser';

export { RuleTester };

export function makeTester(): RuleTester {
  return new RuleTester({
    languageOptions: {
      parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  });
}

export function makeTypedTester(): RuleTester {
  return new RuleTester({
    languageOptions: {
      parser,
      parserOptions: {
        projectService: { allowDefaultProject: ['*.ts*', '*.tsx*'] },
        tsconfigRootDir: new URL('../', import.meta.url).pathname,
        ecmaFeatures: { jsx: true },
      },
    },
  });
}
