import { AST_NODE_TYPES, ESLintUtils } from '@typescript-eslint/utils';

const createRule = ESLintUtils.RuleCreator(
  () =>
    'https://github.com/ghostON3/elo-evolution-v2/blob/main/docs/agentic/plans/2026-06-14-layered-architecture-audit.md',
);

/**
 * Bare `fetch('/api/…')` omits `credentials`, so the HTTP-only session cookie is
 * not attached — calls to authed endpoints silently run unauthenticated (this
 * was a real, recurring bug: even `/api/auth/me` was called cookie-less). Route
 * every same-origin /api call through `apiFetch` (apps/web/src/lib/api-fetch.ts),
 * which sets `credentials: 'same-origin'` and is the seam for future
 * cache/dedup/retry. Audit lever #1.
 */
export default createRule({
  name: 'no-bare-api-fetch',
  meta: {
    type: 'problem',
    docs: {
      description: "Disallow bare fetch() to /api endpoints; use apiFetch so the session cookie is sent.",
    },
    messages: {
      useApiFetch:
        "Call /api via apiFetch (apps/web/src/lib/api-fetch.ts), not bare fetch() — bare fetch omits the session cookie. import { apiFetch } from the web api-fetch lib.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      CallExpression(node) {
        const callee = node.callee;
        // Only the bare global `fetch(...)`. apiFetch(...), this.fetch(...),
        // obj.fetch(...) are all fine.
        if (callee.type !== AST_NODE_TYPES.Identifier || callee.name !== 'fetch') return;

        const arg = node.arguments[0];
        if (!arg) return;

        let url: string | null = null;
        if (arg.type === AST_NODE_TYPES.Literal && typeof arg.value === 'string') {
          url = arg.value;
        } else if (arg.type === AST_NODE_TYPES.TemplateLiteral && arg.quasis.length > 0) {
          // first quasi holds the static prefix, e.g. `/api/x/${id}`
          url = arg.quasis[0]?.value.cooked ?? arg.quasis[0]?.value.raw ?? null;
        }

        if (url && url.startsWith('/api')) {
          context.report({ messageId: 'useApiFetch', node });
        }
      },
    };
  },
});
