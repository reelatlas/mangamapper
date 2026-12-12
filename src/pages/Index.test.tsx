// The slot the homepage draws its interface in (docs/interfaces.md §1): an interface that fails to load says so under
// the header, its failure is logged with its id, and its retry loads it again.
import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { lazyInterface, type InterfaceProps } from '@/interfaces/registry';
import type { CatalogBrowser, CatalogView } from '@/hooks/useCatalogBrowser';
import { InterfaceSlot } from './Index';

const props: InterfaceProps = {
  browser: {} as CatalogBrowser,
  view: createRef<CatalogView>(),
  loading: false,
  failed: false,
  retry: () => {},
};

describe('the interface slot', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows load_view: failed when the load fails, logs it with the id, and loads again on retry', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Drawn = () => <p>probe drawn</p>;
    const load = vi
      .fn<() => Promise<{ default: typeof Drawn }>>()
      .mockRejectedValueOnce(new TypeError('Failed to fetch dynamically imported module'))
      .mockResolvedValue({ default: Drawn });

    render(<InterfaceSlot pick={() => lazyInterface('probe', load)} {...props} />);
    expect(await screen.findByText('load_view')).toBeTruthy();
    expect(screen.getByText("the view didn't load")).toBeTruthy();
    expect(errors.mock.calls.some((c) => String(c[0]).includes('probe'))).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: '> retry' }));
    expect(await screen.findByText('probe drawn')).toBeTruthy();
    expect(load).toHaveBeenCalledTimes(2);
  });
});
