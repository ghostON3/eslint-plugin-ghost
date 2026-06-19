import rule from '../rules/no-locale-method-without-locale.js';
import { makeTester } from '../test-utils.js';
const ruleTester = makeTester();
ruleTester.run('no-locale-method-without-locale', rule, {
  valid: [
    { code: 'new Intl.DateTimeFormat(userLocale, { timeZone })' },
    { code: `new Intl.NumberFormat(locale, { style: 'currency' })` },
    { code: 'new Intl.RelativeTimeFormat(locale)' },
    { code: 'new Intl.Collator(locale)' },
  ],
  invalid: [
    { code: 'new Intl.DateTimeFormat()', errors: [{ messageId: 'missingLocale' }] },
    { code: 'new Intl.NumberFormat()', errors: [{ messageId: 'missingLocale' }] },
    { code: 'new Intl.RelativeTimeFormat()', errors: [{ messageId: 'missingLocale' }] },
    { code: 'new Intl.Collator()', errors: [{ messageId: 'missingLocale' }] },
  ],
});
