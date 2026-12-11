/// <reference types="node" />
// The interfaces' import boundaries refuse what they should (docs/interfaces.md §8): the rule's cases, and the same
// imports read through the project's own lint config, so the wiring in eslint.config.js is proven too.
import { resolve } from 'node:path';
import { ESLint, RuleTester } from 'eslint';
import { describe, expect, it } from 'vitest';
import tseslint from 'typescript-eslint';
import boundaries from '../../scripts/design/interface-boundaries';

const ROOT = resolve(__dirname, '../..');
const at = (path: string) => resolve(ROOT, path);

new RuleTester({ languageOptions: { parser: tseslint.parser } }).run('interfaces/boundaries', boundaries, {
  valid: [
    { filename: at('src/pages/Index.tsx'), code: "import { pickedInterface } from '@/interfaces/registry';" },
    { filename: at('src/main.tsx'), code: "import { loadInterface } from './interfaces/registry';" },
    { filename: at('vite.config.ts'), code: "import { prepaintScript } from './src/interfaces/registry.ts';" },
    { filename: at('src/interfaces/field/index.tsx'), code: "import { CatalogField } from './CatalogField';" },
    { filename: at('src/interfaces/field/index.tsx'), code: "import type { InterfaceProps } from '../registry';" },
    { filename: at('src/interfaces/field/index.tsx'), code: "import { Kbd } from '@/components/Kbd';" },
    { filename: at('src/interfaces/plain/rows/Row.tsx'), code: "import { cell } from '../cells';" },
    { filename: at('src/interfaces/registry.ts'), code: "const all = import.meta.glob('./*/index.tsx');" },
    { filename: at('src/pages/Index.tsx'), code: "const parts = import.meta.glob('@/components/*.tsx');" },
    { filename: at('src/pages/Index.tsx'), code: "const page = (n: string) => import(`./pages/${n}.tsx`);" },
    { filename: at('src/pages/Index.tsx'), code: "type R = typeof import('@/interfaces/registry');" },
  ],
  invalid: [
    {
      filename: at('src/pages/Index.tsx'),
      code: "import { CatalogField } from '@/interfaces/field/CatalogField';",
      errors: [{ messageId: 'outside' }],
    },
    {
      filename: at('src/components/Header.tsx'),
      code: "import Field from '../interfaces/field';",
      errors: [{ messageId: 'outside' }],
    },
    {
      filename: at('src/pages/Index.tsx'),
      code: "const Field = () => import('@/interfaces/field/index.tsx');",
      errors: [{ messageId: 'outside' }],
    },
    {
      filename: at('src/interfaces/plain/index.tsx'),
      code: "import { CatalogField } from '../field/CatalogField';",
      errors: [{ messageId: 'sibling' }],
    },
    {
      filename: at('src/interfaces/plain/rows/Row.tsx'),
      code: "export { META_RESERVE } from '@/interfaces/field/CatalogField';",
      errors: [{ messageId: 'sibling' }],
    },
    {
      filename: at('src/pages/Index.tsx'),
      code: "const all = import.meta.glob('@/interfaces/*/index.tsx');",
      errors: [{ messageId: 'outside' }],
    },
    {
      filename: at('src/pages/Index.tsx'),
      code: "const all = import.meta.glob(['@/components/*.tsx', '../interfaces/field/*.tsx']);",
      errors: [{ messageId: 'outside' }],
    },
    {
      filename: at('src/pages/Index.tsx'),
      code: "const load = (id: string) => import(`@/interfaces/${id}/index.tsx`);",
      errors: [{ messageId: 'outside' }],
    },
    {
      filename: at('src/pages/Index.tsx'),
      code: "type F = typeof import('@/interfaces/field/CatalogField');",
      errors: [{ messageId: 'outside' }],
    },
    {
      filename: at('src/pages/Index.tsx'),
      code: "import F = require('@/interfaces/field/CatalogField');",
      errors: [{ messageId: 'outside' }],
    },
    {
      filename: at('src/interfaces/shared.ts'),
      code: "import { CatalogField } from './field/CatalogField';",
      errors: [{ messageId: 'topLevel' }],
    },
  ],
});

describe("the project's lint config", () => {
  const lint = async (path: string, code: string) => {
    const [result] = await new ESLint({ cwd: ROOT }).lintText(code, { filePath: at(path) });
    return result.messages.filter((m) => m.ruleId === 'interfaces/boundaries').map((m) => m.message);
  };

  it('refuses a shared file that imports an interface', async () => {
    expect(await lint('src/pages/Index.tsx', "import { CatalogField } from '@/interfaces/field/CatalogField';\n"))
      .toEqual([expect.stringMatching(/only the registry/)]);
  });

  it('refuses a glob of the interfaces from outside them', async () => {
    expect(await lint('src/pages/Index.tsx', "export const all = import.meta.glob('@/interfaces/*/index.tsx');\n"))
      .toEqual([expect.stringMatching(/only the registry/)]);
  });

  it('refuses an interface that imports another', async () => {
    expect(await lint('src/interfaces/plain/index.tsx', "import Field from '../field';\n"))
      .toEqual([expect.stringMatching(/never imports another interface/)]);
  });
}, 30_000);
