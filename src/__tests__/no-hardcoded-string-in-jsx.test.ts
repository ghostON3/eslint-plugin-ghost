import rule from '../rules/no-hardcoded-string-in-jsx.js';
import { makeTester } from '../test-utils.js';

const JSX = { languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } };
const ruleTester = makeTester();
ruleTester.run('no-hardcoded-string-in-jsx', rule, {
  valid: [
    { ...JSX, code: `<Text>{t('home.welcome')}</Text>` },
    { ...JSX, code: `<Text>{t('items.count', { count })}</Text>` },
    { ...JSX, code: `<View testID="home-screen" />` },
    { ...JSX, code: `<Icon name="arrow-right" />` },
    { ...JSX, code: '<Text> · </Text>' },
    { ...JSX, code: `<View className="flex-1" />` },
    { ...JSX, code: `<a href="/about" />` },
    { ...JSX, code: `<img src="/logo.png" />` },
  ],
  invalid: [
    {
      ...JSX,
      code: '<Text>Welcome back</Text>',
      errors: [
        {
          messageId: 'hardcodedString',
          suggestions: [{ messageId: 'wrapWithT', output: `<Text>{t('Welcome back')}</Text>` }],
        },
      ],
    },
    {
      ...JSX,
      code: '<Text>{count} items</Text>',
      errors: [
        {
          messageId: 'hardcodedString',
          suggestions: [{ messageId: 'wrapWithT', output: `<Text>{count}{t('items')}</Text>` }],
        },
      ],
    },
    {
      ...JSX,
      code: `<Input placeholder="Enter your name" />`,
      errors: [{ messageId: 'hardcodedString' }],
    },
    { ...JSX, code: `<Image alt="Profile photo" />`, errors: [{ messageId: 'hardcodedString' }] },
    {
      ...JSX,
      code: `<Button>{"You have " + count + " items"}</Button>`,
      errors: [{ messageId: 'hardcodedString' }],
    },
  ],
});
