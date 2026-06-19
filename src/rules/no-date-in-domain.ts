import { AST_NODE_TYPES, AST_TOKEN_TYPES, ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

const createRule = ESLintUtils.RuleCreator(() => '');

function lineHasEscapeHatch(
  node: TSESTree.Node,
  ctx: TSESLint.RuleContext<'noDomain', []>,
): boolean {
  const src = ctx.sourceCode;
  const after = src.getTokenAfter(node, { includeComments: true });
  if (after?.type === AST_TOKEN_TYPES.Line && after.value.includes('@inline-time-ok')) return true;
  return src
    .getCommentsAfter(node)
    .some((c) => c.value.includes('@inline-time-ok'));
}

export default createRule({
  name: 'no-date-in-domain',
  meta: {
    type: 'problem',
    docs: { description: 'Disallow wall-clock reads in domain files.' },
    messages: {
      noDomain:
        'Wall-clock reads forbidden in domain. Inject ClockService. Add // @inline-time-ok: <reason> to suppress.',
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    if (!context.filename.includes('/domain/')) return {};
    return {
      NewExpression(node) {
        if (
          node.callee.type === AST_NODE_TYPES.Identifier &&
          node.callee.name === 'Date' &&
          node.arguments.length === 0 &&
          !lineHasEscapeHatch(node, context)
        ) {
          context.report({ messageId: 'noDomain', node });
        }
      },
      CallExpression(node) {
        if (
          node.callee.type === AST_NODE_TYPES.MemberExpression &&
          node.callee.object.type === AST_NODE_TYPES.Identifier &&
          node.callee.object.name === 'Date' &&
          node.callee.property.type === AST_NODE_TYPES.Identifier &&
          node.callee.property.name === 'now' &&
          node.arguments.length === 0 &&
          !lineHasEscapeHatch(node, context)
        ) {
          context.report({ messageId: 'noDomain', node });
        }
      },
    };
  },
});
