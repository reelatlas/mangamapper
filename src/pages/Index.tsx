// part: new — page, composed of Header and the picked interface
import { Suspense, useRef, useState } from 'react';
import { Header } from '@/components/Header';
import { useCatalogList } from '@/hooks/useCatalog';
import { useCatalogBrowser, type CatalogView } from '@/hooks/useCatalogBrowser';
import { interfaceComponent, pickedInterface } from '@/interfaces/registry';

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
  // read once: a switch of interface is a reload until a control sets it (RM49)
  const [Interface] = useState(() => interfaceComponent(pickedInterface()));

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background font-mono">
      <Header />
      {/* the interface's chunk loads on first draw; the header stands meanwhile */}
      <Suspense fallback={null}>
        <Interface
          browser={browser}
          view={view}
          loading={listQuery.isLoading}
          failed={listQuery.isError}
          retry={() => void listQuery.refetch()}
        />
      </Suspense>
    </div>
  );
};

export default Index;
