import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESTree } from '@typescript-eslint/utils';

const createRule = ESLintUtils.RuleCreator(() => '');
const EXCLUDED = [/\.config\.ts$/, /\/config\//, /\/bootstrap\.ts$/];

function isExcluded(filename: string): boolean {
  return EXCLUDED.some((p) => p.test(filename));
}

function isInsideClassMember(node: TSESTree.Node): boolean {
  let cur: TSESTree.Node | undefined = node.parent;
  while (cur) {
    if (cur.type === 'MethodDefinition' || cur.type === 'PropertyDefinition') return true;
    cur = cur.parent;
  }
  return false;
}

// biome-ignore lint/suspicious/noExplicitAny: third-party / dynamic interop boundary
function hasEscapeHatch(node: TSESTree.Node, ctx: any): boolean {
  const src = ctx.sourceCode;
  const line = node.loc.start.line;
  type Comment = { loc: { start: { line: number } }; value: string };
  const comments = src.getAllComments() as Comment[];
  return comments.some((c) => c.loc.start.line === line && c.value.includes('@inline-env-ok'));
}

export default createRule({
  name: 'no-process-env-in-method',
  meta: {
    type: 'problem',
    docs: { description: 'Disallow process.env access inside class members.' },
    messages: {
      noEnvInMethod:
        'process.env must be read at module top-level or in a config module. Add // @inline-env-ok: <reason> to suppress.',
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    if (isExcluded(context.filename)) return {};
    return {
      MemberExpression(node) {
        if (
          node.object.type === 'Identifier' &&
          node.object.name === 'process' &&
          node.property.type === 'Identifier' &&
          node.property.name === 'env' &&
          isInsideClassMember(node) &&
          !hasEscapeHatch(node, context)
        ) {
          context.report({ messageId: 'noEnvInMethod', node });
        }
      },
    };
  },
});
