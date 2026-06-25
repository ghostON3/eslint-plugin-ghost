import { AST_NODE_TYPES, ESLintUtils } from '@typescript-eslint/utils';
import type { TSESTree } from '@typescript-eslint/utils';

const createRule = ESLintUtils.RuleCreator(() => '');
const QUALIFYING = new Set(['error', 'warn']);

function catchParamName(c: TSESTree.CatchClause): string | null {
  if (!c.param) return null;
  return c.param.type === AST_NODE_TYPES.Identifier ? c.param.name : null;
}

function hasRethrow(b: TSESTree.BlockStatement): boolean {
  return b.body.some((s) => s.type === AST_NODE_TYPES.ThrowStatement);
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

function hasQualifyingLog(b: TSESTree.BlockStatement, name: string): boolean {
  return b.body.some((stmt) => {
    if (stmt.type !== AST_NODE_TYPES.ExpressionStatement) return false;
    const e = stmt.expression;
    if (e.type !== AST_NODE_TYPES.CallExpression) return false;
    if (e.callee.type !== AST_NODE_TYPES.MemberExpression) return false;
    if (e.callee.property.type !== AST_NODE_TYPES.Identifier) return false;
    if (!QUALIFYING.has(e.callee.property.name)) return false;
    return e.arguments.some((a) => refsName(a, name));
  });
}

export default createRule({
  name: 'require-error-logged',
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Swallowed catch must log error at warn/error severity with caught variable.',
    },
    messages: {
      notLogged:
        'Swallowed catch must call logger.error or logger.warn with the caught error variable.',
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      CatchClause(clause) {
        if (hasRethrow(clause.body)) return;
        const name = catchParamName(clause);
        if (!name) return;
        if (!hasQualifyingLog(clause.body, name)) {
          context.report({ messageId: 'notLogged', node: clause });
        }
      },
    };
  },
});
