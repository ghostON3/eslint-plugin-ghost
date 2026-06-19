import rule from '../rules/no-bare-api-fetch.js';
import { makeTester } from '../test-utils.js';

const ruleTester = makeTester();
ruleTester.run('no-bare-api-fetch', rule, {
  valid: [
    // apiFetch is the sanctioned path
    { code: `apiFetch('/api/voice/sfx')` },
    { code: 'apiFetch(`/api/projects/${id}`)' },
    // non-/api fetch is none of this rule's business
    { code: `fetch('/inbox/files')` },
    { code: `fetch('https://example.com/api/x')` },
    { code: 'fetch(`/openclaw/${path}`)' },
    // member fetch (e.g. obj.fetch) is not the global bare fetch
    { code: `obj.fetch('/api/x')` },
    // no args / non-string first arg
    { code: `fetch(req)` },
  ],
  invalid: [
    { code: `fetch('/api/auth/me')`, errors: [{ messageId: 'useApiFetch' }] },
    { code: `fetch('/api/voice/sfx', { method: 'POST' })`, errors: [{ messageId: 'useApiFetch' }] },
    { code: 'fetch(`/api/projects/by-screen/${screenId}`)', errors: [{ messageId: 'useApiFetch' }] },
  ],
});
