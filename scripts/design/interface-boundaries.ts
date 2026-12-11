// The two import boundaries of the interfaces (docs/interfaces.md §8; kit frontend F149), as a lint rule:
//   1. a file outside src/interfaces/ imports only the registry from there (src/interfaces/registry.ts);
//   2. an interface's folder (src/interfaces/<id>/) never imports another interface's folder.
// Each import is resolved to the file it names (the `@/` alias is src/, a relative path is read from the importer),
// so a boundary holds whatever form the import takes and for a folder not yet made. Wired in eslint.config.js; its
// cases are src/interfaces/boundaries.test.ts. Node runs this file as it is (type stripping), so it uses erasable
// TypeScript only.
import { dirname, relative, resolve, sep } from 'node:path';
import type { Rule } from 'eslint';

const ROOT = resolve(import.meta.dirname, '../..');
const INTERFACES = resolve(ROOT, 'src/interfaces');
const REGISTRY = /^registry(\.ts)?$/;

/** Where a path sits under src/interfaces/: outside, the registry, or an interface folder's id. */
function placeOf(path: string): { outside: boolean; folder: string | null } {
  const rel = relative(INTERFACES, path);
  if (rel === '' || rel.startsWith('..') || rel.startsWith(sep)) return { outside: true, folder: null };
  const [first, ...rest] = rel.split(sep);
  return { outside: false, folder: rest.length ? first : REGISTRY.test(first) ? null : first };
}

const rule: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: { description: "keep the interfaces' import boundaries (docs/interfaces.md §8)" },
    schema: [],
    messages: {
      outside: 'Outside src/interfaces/ only the registry is imported (src/interfaces/registry.ts), not {{target}}.',
      sibling: 'The interface {{from}} never imports another interface ({{to}}): shared code lives outside both.',
    },
  },
  create(context) {
    const from = placeOf(resolve(context.filename));
    const check = (node: Rule.Node, source: unknown) => {
      if (typeof source !== 'string') return;
      let target: string;
      if (source.startsWith('@/')) target = resolve(ROOT, 'src', source.slice(2));
      else if (source.startsWith('.')) target = resolve(dirname(resolve(context.filename)), source);
      else return;
      const to = placeOf(target);
      if (to.outside || to.folder === null) return; // shared code, or the registry: open to all
      if (from.outside) context.report({ node, messageId: 'outside', data: { target: source } });
      else if (from.folder !== null && from.folder !== to.folder)
        context.report({ node, messageId: 'sibling', data: { from: from.folder, to: to.folder } });
    };
    return {
      ImportDeclaration: (node) => check(node, node.source.value),
      ExportNamedDeclaration: (node) => node.source && check(node, node.source.value),
      ExportAllDeclaration: (node) => check(node, node.source.value),
      ImportExpression: (node) => node.source.type === 'Literal' && check(node, node.source.value),
    };
  },
};

export default rule;
