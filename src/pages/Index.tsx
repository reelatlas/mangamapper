// part: new — page, composed of Header, FetchError and the picked interface
import { Component, Suspense, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { Header } from '@/components/Header';
import { FetchError } from '@/components/FetchError';
import { useCatalogList } from '@/hooks/useCatalog';
import { useCatalogBrowser, type CatalogView } from '@/hooks/useCatalogBrowser';
import { interfaceComponent, pickedInterface, type InterfaceProps } from '@/interfaces/registry';

// An interface that failed to load (a chunk lost to the network): its own failure state under the header, never the
// whole page's render_failed; retry draws the slot again, which loads it again (the registry forgets a failed load).
class InterfaceBoundary extends Component<{ children: ReactNode; onRetry: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="min-h-0 flex-1">
        <div className="container h-full">
          <FetchError code="interface_unavailable" onRetry={this.props.onRetry} />
        </div>
      </main>
    );
  }
}

/**
 * Where the picked interface is drawn. The default is bundled and draws at once; another loads inside the Suspense,
 * the header standing meanwhile. A retry after a failed load picks again, so the load is asked for afresh.
 */
export const InterfaceSlot = ({ pick, ...props }: InterfaceProps & { pick: () => ComponentType<InterfaceProps> }) => {
  const [attempt, setAttempt] = useState(0);
  const [Interface, setInterface] = useState(pick);
  const retry = () => {
    setInterface(() => pick());
    setAttempt((n) => n + 1);
  };
  return (
    <InterfaceBoundary key={attempt} onRetry={retry}>
      <Suspense fallback={null}>
        <Interface {...props} />
      </Suspense>
    </InterfaceBoundary>
  );
};

const pick = () => interfaceComponent(pickedInterface());

// The homepage is the catalog, drawn by the interface the page carries
// (`data-interface`, set before the first paint; docs/interfaces.md §1). The
// page owns the data and the catalog browser, shared by every interface (§3);
// the interface draws them (field today: docs/components/catalog-field.md).
const Index = () => {
  // whole catalog, sorted A–Z by the browser — grep narrows client-side while
  // the catalog is mock-scale (see contract §3 for the AniList swap)
  const listQuery = useCatalogList({ status: 'all', limit: 500, sortBy: 'popularity' });
  // the search, the place and the keys are the browser's; the interface hands
  // it its moves through `view`
  const view = useRef<CatalogView>(null);
  const browser = useCatalogBrowser({ series: listQuery.data, view });

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background font-mono">
      <Header />
      <InterfaceSlot
        pick={pick}
        browser={browser}
        view={view}
        loading={listQuery.isLoading}
        failed={listQuery.isError}
        retry={() => void listQuery.refetch()}
      />
    </div>
  );
};

export default Index;
