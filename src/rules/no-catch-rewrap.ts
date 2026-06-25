import { AST_NODE_TYPES, ESLintUtils } from '@typescript-eslint/utils';
import type { TSESTree } from '@typescript-eslint/utils';

const createRule = ESLintUtils.RuleCreator(() => '');

function catchParamName(c: TSESTree.CatchClause): string | null {
  if (!c.param) return null;
  return c.param.type === AST_NODE_TYPES.Identifier ? c.param.name : null;
}

function refsName(node: TSESTree.Node, name: string): boolean {
  if (node.type === AST_NODE_TYPES.Identifier && node.name === name) return true;
  for (const key of Object.keys(node)) {
    if (key === 'parent') continue;
    const v = (node as unknown as Record<string, unknown>)[key];
    if (v && typeof v === 'object' && 'type' in v) {
      if (refsName(v as TSESTree.Node, name)) return true;
    }
    if (Array.isArray(v)) {
      for (const item of v) {
        if (item && typeof item === 'object' && 'type' in (item as object)) {
          if (refsName(item as TSESTree.Node, name)) return true;
        }
      }
    }
  }
  return false;
}

export default createRule({
  name: 'no-catch-rewrap',
  meta: {
    type: 'suggestion',
    docs: { description: 'Re-throw inside catch must reference caught error.' },
    messages: {
      noCause:
        'Re-throw must include { cause: e } or reference the caught error. Otherwise the original is lost.',
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      CatchClause(clause) {
        const name = catchParamName(clause);
        if (!name) return;
        for (const stmt of clause.body.body) {
          if (stmt.type !== AST_NODE_TYPES.ThrowStatement) continue;
          const t = stmt.argument;
          if (!t || t.type !== AST_NODE_TYPES.NewExpression) continue;
          if (refsName(t, name)) continue;
          context.report({ messageId: 'noCause', node: stmt });
        }
      },
    };
  },
});
