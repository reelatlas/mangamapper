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

type Place =
  | { kind: 'outside' } // shared code, anywhere outside src/interfaces/
  | { kind: 'registry' } // src/interfaces/registry.ts
  | { kind: 'file'; name: string } // any other file at src/interfaces/'s top level (a test, a stray module)
  | { kind: 'folder'; name: string }; // an interface's folder, src/interfaces/<id>/

/** Where a path sits under src/interfaces/. */
function placeOf(path: string): Place {
  const rel = relative(INTERFACES, path);
  if (rel === '' || rel.startsWith('..') || rel.startsWith(sep)) return { kind: 'outside' };
  const [first, ...rest] = rel.split(sep);
  if (rest.length) return { kind: 'folder', name: first };
  return REGISTRY.test(first) ? { kind: 'registry' } : { kind: 'file', name: first };
}

// The forms an import takes, each read to the path it names: a string; a template (`@/interfaces/${id}/x`), its
// expressions read as `*`; a glob pattern (`import.meta.glob`), a `!` exclusion skipped.
type Node = Rule.Node & Record<string, unknown>;
function pathsOf(node: unknown): string[] {
  const n = node as { type?: string; value?: unknown; quasis?: { value: { cooked: string } }[]; elements?: unknown[]; literal?: unknown };
  if (!n || typeof n !== 'object') return [];
  if (n.type === 'Literal' && typeof n.value === 'string') return [n.value];
  if (n.type === 'TemplateLiteral' && n.quasis) return [n.quasis.map((q) => q.value.cooked).join('*')];
  if (n.type === 'ArrayExpression' && n.elements) return n.elements.flatMap(pathsOf).filter((p) => !p.startsWith('!'));
  if (n.type === 'TSLiteralType') return pathsOf(n.literal);
  return [];
}

const rule: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: { description: "keep the interfaces' import boundaries (docs/interfaces.md §8)" },
    schema: [],
    messages: {
      outside: 'Outside src/interfaces/ only the registry is imported (src/interfaces/registry.ts), not {{target}}.',
      sibling: 'The interface {{from}} never imports another interface ({{to}}): shared code lives outside both.',
      topLevel:
        'src/interfaces/{{from}} is a file beside the registry, not an interface: it never imports an interface ' +
        '({{to}}). Only the registry and the interfaces\' folders live in src/interfaces/; shared code lives outside it.',
    },
  },
  create(context) {
    const filename = resolve(context.filename);
    const from = placeOf(filename);
    const check = (node: Node, source: unknown) => {
      for (const path of pathsOf(source)) {
        let target: string;
        if (path.startsWith('@/')) target = resolve(ROOT, 'src', path.slice(2));
        else if (path.startsWith('.')) target = resolve(dirname(filename), path);
        else continue;
        const to = placeOf(target);
        if (to.kind === 'outside' || to.kind === 'registry') continue; // shared code, or the registry: open to all
        const name = to.name;
        if (from.kind === 'outside') context.report({ node, messageId: 'outside', data: { target: path } });
        else if (from.kind === 'file' && to.kind === 'folder')
          context.report({ node, messageId: 'topLevel', data: { from: from.name, to: name } });
        else if (from.kind === 'folder' && from.name !== name)
          context.report({ node, messageId: 'sibling', data: { from: from.name, to: name } });
      }
    };
    const isGlob = (callee: unknown) => {
      const c = callee as { type?: string; object?: { type?: string }; property?: { name?: string } };
      return c?.type === 'MemberExpression' && c.object?.type === 'MetaProperty' && c.property?.name === 'glob';
    };
    return {
      ImportDeclaration: (node) => check(node as Node, node.source),
      ExportNamedDeclaration: (node) => node.source && check(node as Node, node.source),
      ExportAllDeclaration: (node) => check(node as Node, node.source),
      ImportExpression: (node) => check(node as Node, node.source),
      // Vite's glob, the registry's own way to its interfaces: the registry's use is open (it is the registry)
      CallExpression: (node) => isGlob(node.callee) && check(node as Node, node.arguments[0]),
      // TypeScript's forms, met only when the TypeScript parser reads the file
      ...({
        TSImportType: (node: Node) => check(node, node.argument ?? node.source),
        TSExternalModuleReference: (node: Node) => check(node, node.expression),
      } as unknown as Rule.RuleListener),
    };
  },
};

export default rule;
