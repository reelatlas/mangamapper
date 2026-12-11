// part: new — page, composed of Header, FetchError and the picked interface
import { Component, Suspense, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { Header } from '@/components/Header';
import { ErrorState } from '@/components/ErrorState';
import { useCatalogList } from '@/hooks/useCatalog';
import { useCatalogBrowser, type CatalogView } from '@/hooks/useCatalogBrowser';
import { interfaceComponent, pickedInterface, type InterfaceProps } from '@/interfaces/registry';

// An interface that failed to load (a chunk lost to the network): its own failure state under the header, never the
// whole page's render_failed; retry draws the slot again, which loads it again (the registry forgets a failed load).
class InterfaceBoundary extends Component<{ children: ReactNode; onRetry: () => void }, { failed: boolean; load: boolean }> {
  state = { failed: false, load: false };
  static getDerivedStateFromError(error: unknown) {
    // a lost chunk is a failed load; any other throw is a bug in the view
    const load = error instanceof Error && /dynamically imported module|Importing a module script failed|ChunkLoadError/.test(`${error.name} ${error.message}`);
    return { failed: true, load };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="min-h-0 flex-1">
        {/* the page errors' place: under the header where content starts (ErrorPage's py-16) */}
        <div className="container py-16">
          {this.state.load ? (
            <ErrorState code="interface_unavailable" call="load_view()" line="This view didn't load. Retry to fetch it again." onRetry={this.props.onRetry} />
          ) : (
            <ErrorState code="render_failed" call="draw_list()" line="The list hit a bug. Retry to draw it again." onRetry={this.props.onRetry} />
          )}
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
  // TRY BRANCH ONLY: ?force=view-load or ?force=list-crash draws the slot's two failures for the shots
  const force = new URLSearchParams(window.location.search).get('force');
  return (
    <InterfaceBoundary key={attempt} onRetry={retry}>
      <Suspense fallback={null}>
        {force === 'view-load' ? <Throw error={new TypeError('Failed to fetch dynamically imported module: /assets/Other.js')} /> : force === 'list-crash' ? <Throw error={new Error('forced')} /> : <Interface {...props} />}
      </Suspense>
    </InterfaceBoundary>
  );
};

const Throw = ({ error }: { error: Error }): ReactNode => {
  throw error;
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
