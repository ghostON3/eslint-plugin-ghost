import { AST_NODE_TYPES, ESLintUtils } from '@typescript-eslint/utils';
import type { TSESTree } from '@typescript-eslint/utils';

const createRule = ESLintUtils.RuleCreator(() => '');

const PLATFORM_PROPS = new Set(['isTV', 'OS']);
const FORBIDDEN_CALLS = new Set(['isTauri']);
const WINDOW_PROPS = new Set(['__TAURI__']);

function nodeContainsJsx(node: TSESTree.Node): boolean {
  if (node.type === AST_NODE_TYPES.JSXElement || node.type === AST_NODE_TYPES.JSXFragment) return true;
  if (node.type === AST_NODE_TYPES.ReturnStatement && node.argument) return nodeContainsJsx(node.argument);
  if (node.type === AST_NODE_TYPES.ConditionalExpression)
    return nodeContainsJsx(node.consequent) || nodeContainsJsx(node.alternate);
  if (node.type === AST_NODE_TYPES.BlockStatement) return node.body.some((s) => nodeContainsJsx(s));
  if (node.type === AST_NODE_TYPES.VariableDeclaration)
    return node.declarations.some((d) => d.init != null && nodeContainsJsx(d.init));
  return false;
}

function isRenderFn(
  fn: TSESTree.FunctionDeclaration | TSESTree.FunctionExpression | TSESTree.ArrowFunctionExpression,
): boolean {
  if (fn.type === AST_NODE_TYPES.FunctionDeclaration && fn.id) {
    const n = fn.id.name;
    if (/^[A-Z]/.test(n) || n.startsWith('render')) return true;
  }
  if (fn.type === AST_NODE_TYPES.ArrowFunctionExpression) {
    const p = fn.parent;
    if (p?.type === AST_NODE_TYPES.VariableDeclarator && p.id.type === AST_NODE_TYPES.Identifier && /^[A-Z]/.test(p.id.name))
      return true;
  }
  return nodeContainsJsx(fn.body);
}

function isInsideRenderFn(node: TSESTree.Node): boolean {
  let cur: TSESTree.Node | undefined = node.parent;
  while (cur) {
    if (
      cur.type === AST_NODE_TYPES.FunctionDeclaration ||
      cur.type === AST_NODE_TYPES.FunctionExpression ||
      cur.type === AST_NODE_TYPES.ArrowFunctionExpression
    ) {
      if (isRenderFn(cur)) return true;
    }
    cur = cur.parent;
  }
  return false;
}

export default createRule({
  name: 'no-platform-branch',
  meta: {
    type: 'problem',
    docs: { description: 'Disallow runtime platform branching in render functions.' },
    messages: {
      noPlatformBranch:
        'Platform branching in render is forbidden. Use .web.tsx / .native.tsx / .desktop.tsx file suffixes.',
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    function maybeReport(n: TSESTree.Node) {
      if (isInsideRenderFn(n)) context.report({ messageId: 'noPlatformBranch', node: n });
    }
    return {
      MemberExpression(node) {
        if (
          node.object.type === AST_NODE_TYPES.Identifier &&
          node.object.name === 'Platform' &&
          node.property.type === AST_NODE_TYPES.Identifier &&
          PLATFORM_PROPS.has(node.property.name)
        ) {
          maybeReport(node);
        }
        if (
          node.object.type === AST_NODE_TYPES.Identifier &&
          node.object.name === 'window' &&
          node.property.type === AST_NODE_TYPES.Identifier &&
          WINDOW_PROPS.has(node.property.name)
        ) {
          maybeReport(node);
        }
      },
      CallExpression(node) {
        if (node.callee.type === AST_NODE_TYPES.Identifier && FORBIDDEN_CALLS.has(node.callee.name)) {
          maybeReport(node);
        }
        if (
          node.callee.type === AST_NODE_TYPES.MemberExpression &&
          node.callee.object.type === AST_NODE_TYPES.Identifier &&
          node.callee.object.name === 'Platform' &&
          node.callee.property.type === AST_NODE_TYPES.Identifier &&
          node.callee.property.name === 'select'
        ) {
          const arg = node.arguments[0];
          if (arg?.type === AST_NODE_TYPES.ObjectExpression) {
            const hasJsx = arg.properties.some(
              (p) =>
                p.type === AST_NODE_TYPES.Property &&
                (p.value.type === AST_NODE_TYPES.JSXElement || p.value.type === AST_NODE_TYPES.JSXFragment),
            );
            if (hasJsx) maybeReport(node);
          }
        }
      },
    };
  },
});
