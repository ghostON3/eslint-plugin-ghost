import { recommended } from './configs/recommended.js';
import noBareApiFetch from './rules/no-bare-api-fetch.js';
import noCatchRewrap from './rules/no-catch-rewrap.js';
import noDateInDomain from './rules/no-date-in-domain.js';
import noHardcodedStringInJsx from './rules/no-hardcoded-string-in-jsx.js';
import noHardcodedUserMessage from './rules/no-hardcoded-user-message.js';
import noLocaleMethodWithoutLocale from './rules/no-locale-method-without-locale.js';
import noPlatformBranch from './rules/no-platform-branch.js';
import noProcessEnvInMethod from './rules/no-process-env-in-method.js';
import noTestOnly from './rules/no-test-only.js';
import noTimezoneNaiveDate from './rules/no-timezone-naive-date.js';
import requireErrorLogged from './rules/require-error-logged.js';

const plugin = {
  rules: {
    'no-test-only': noTestOnly,
    'no-platform-branch': noPlatformBranch,
    'no-date-in-domain': noDateInDomain,
    'no-process-env-in-method': noProcessEnvInMethod,
    'no-catch-rewrap': noCatchRewrap,
    'require-error-logged': requireErrorLogged,
    'no-hardcoded-string-in-jsx': noHardcodedStringInJsx,
    'no-locale-method-without-locale': noLocaleMethodWithoutLocale,
    'no-hardcoded-user-message': noHardcodedUserMessage,
    'no-timezone-naive-date': noTimezoneNaiveDate,
    'no-bare-api-fetch': noBareApiFetch,
  },
  configs: { recommended },
};

export default plugin;
export const { rules, configs } = plugin;
