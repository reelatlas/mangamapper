// part: new — page, composed of Header, Collapsible and SiteFooter
import { Fragment, useState } from 'react';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { Fingerprint, Shell, Snail, Cloud, Zap, Target, Goal, Sprout, TreePine, Bot, Rocket, Heart, Bird, SunDim, Rainbow, Library, BookMarked, Copy, Check, LucideIcon } from 'lucide-react';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible';
import { TripleArrow } from '@/components/TripleArrow';

type SectionKey = 'welcome' | 'features' | 'pain' | 'why' | 'built' | 'sources' | 'feedback' | 'support';

const SectionHeader = ({ icon: Icon, hoverIcon: HoverIcon, label, isOpen }: { icon: LucideIcon; hoverIcon: LucideIcon; label: string; isOpen: boolean }) => (
  <div className="group/header flex items-center gap-2 text-xs text-muted-foreground group-hover/card:text-foreground transition-colors duration-300 select-none">
    <Icon className="w-3.5 h-3.5" />
    <span className="max-w-0 opacity-0 group-hover/card:max-w-[20px] group-hover/card:opacity-100 transition-all duration-500 ease-out overflow-hidden whitespace-nowrap">//</span>
    <span>{label}</span>
    <div className="flex items-center gap-1.5 overflow-hidden max-w-0 opacity-0 group-hover/card:max-w-[120px] group-hover/card:opacity-100 transition-all duration-500 ease-out">
      <span className="text-muted-foreground/60">{'>'}</span>
      <HoverIcon className="w-3 h-3 text-syntax-key" />
      <HoverIcon className="w-3 h-3 text-syntax-keyword" />
      <HoverIcon className="w-3 h-3 text-syntax-mark" />
    </div>
    <TripleArrow collapsed={!isOpen} className="ml-auto" />
  </div>
);

// What the catalog reads each fact from, credited by name (G16; RM58 call 9).
// docs/read-from.md is the whole register; a source the catalog leans on is a line here.
const SOURCES: { fact: string; from: { name: string; url: string }[] }[] = [
  { fact: 'titles_covers_status', from: [{ name: 'anilist', url: 'https://anilist.co' }] },
  { fact: 'canon_or_filler', from: [{ name: 'anime filler list', url: 'https://www.animefillerlist.com' }] },
  {
    fact: 'chapters',
    from: [
      { name: 'fandom wikis', url: 'https://www.fandom.com' },
      { name: 'wikipedia', url: 'https://www.wikipedia.org' },
      { name: 'anime filler guide', url: 'https://www.animefillerguide.com' },
    ],
  },
  { fact: 'volumes', from: [{ name: 'wikipedia', url: 'https://www.wikipedia.org' }] },
  { fact: 'latest_chapter', from: [{ name: 'mangaupdates', url: 'https://www.mangaupdates.com' }] },
];

// A link inside a line of text (DS38): the value's own color, the dashed line at rest.
const SourceLink = ({ href, children }: { href: string; children: string }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    onClick={(e) => e.stopPropagation()}
    className="underline decoration-dashed decoration-1 underline-offset-4 hover:text-foreground hover:decoration-solid transition-colors duration-200"
  >
    {children}
  </a>
);

const CRYPTO_WALLETS = [
  { ticker: 'btc', address: 'bc1qr3ds2qraxelt3kan0nn7h2k0ky30aecg28l3a4' },
  { ticker: 'eth', address: '0xDFB385030eED21389057056c0811608A97Ca5e26' },
  { ticker: 'sol', address: 'D9XA7UNynfCtuNJX7FEg5E6C7eDhkePUkKKSodaeSYRs' },
  { ticker: 'doge', address: 'DLkjxfspJanrSeMbmYzTepQxtV57edxErM' },
  { ticker: 'ltc', address: 'ltc1qgg7yqyx2vd4wjfryzt62gmx7d946qs3e9s3v6y' },
  { ticker: 'xmr', address: '4AHSPyQM3iBYe14TsYUUWkH4MCStrzh7UGFefUs6mjoAN1QGztwcHCfG7SAdP6SVL1SWmPe9UnKS2Fxy3S2kzUv8EDGLVW8' },
];

const truncateAddress = (addr: string) =>
  addr.length > 16 ? `${addr.slice(0, 8)}...${addr.slice(-4)}` : addr;

const About = () => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [cryptoOpen, setCryptoOpen] = useState(false);
  const [openSection, setOpenSection] = useState<SectionKey | null>('welcome');

  const toggleSection = (key: SectionKey) => {
    setOpenSection(prev => prev === key ? null : key);
  };

  const handleCopy = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="min-h-screen bg-background font-mono">
      <Header />

      <main className="container py-8 max-w-2xl">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-8 text-sm">
          <Fingerprint className="w-4 h-4 text-primary" />
          <span className="text-muted-foreground">{'>'}</span>
          <span className="text-syntax-key">about</span>
        </div>

        <div className="grid gap-0">
          {/* // welcome */}
          <section onClick={() => toggleSection('welcome')} className="group/card cursor-pointer border border-transparent border-dashed hover:border-border p-5 transition-colors duration-300">
            <SectionHeader icon={Shell} hoverIcon={Snail} label="welcome" isOpen={openSection === 'welcome'} />
            {openSection === 'welcome' && (
              <div className="mt-3">
                <p className="text-sm text-foreground/80 leading-relaxed mb-4">
                  welcome <span className="text-syntax-keyword">traveler</span>, your anime ended
                </p>
                <ul className="space-y-1.5 text-sm text-foreground/70 mb-5">
                  <li className="flex gap-2">
                    <span className="text-muted-foreground">→</span>
                    <span>another season is far away</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-muted-foreground">→</span>
                    <span>what if it never comes?</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-muted-foreground">→</span>
                    <span>the fabric of your being fades each waiting moment...</span>
                  </li>
                </ul>
                <p className="text-sm text-foreground/80 leading-relaxed mb-3">
                  still yourself, consult your <span className="text-syntax-key">mapper</span>
                </p>
                <ul className="space-y-1.5 text-sm text-foreground/70">
                  <li className="flex gap-2">
                    <span className="text-muted-foreground">→</span>
                    <span>find where the <span className="text-syntax-number">anime leaves</span> and the <span className="text-syntax-string">manga enters</span></span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-muted-foreground">→</span>
                    <span>the defining moment to <span className="text-foreground">reignite your soul</span></span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-muted-foreground">→</span>
                    <span>dive into the next chapter and fulfill what was written</span>
                  </li>
                </ul>
              </div>
            )}
          </section>

          {/* // features */}
          <section onClick={() => toggleSection('features')} className="group/card cursor-pointer border border-transparent border-dashed hover:border-border p-5 transition-colors duration-300">
            <SectionHeader icon={Cloud} hoverIcon={Zap} label="features" isOpen={openSection === 'features'} />
            {openSection === 'features' && (
              <ul className="mt-3 space-y-1.5 text-sm text-foreground/70">
                <li className="flex gap-2">
                  <span className="text-muted-foreground">→</span>
                  <span>match anime episode to manga chapters</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-muted-foreground">→</span>
                  <span>track your favorite series in library</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-muted-foreground">→</span>
                  <span>save last_watched and last_read progress</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-muted-foreground">→</span>
                  <span>manage manga readers for favorite series</span>
                </li>
              </ul>
            )}
          </section>

          {/* // pain_points_solved */}
          <section onClick={() => toggleSection('pain')} className="group/card cursor-pointer border border-transparent border-dashed hover:border-border p-5 transition-colors duration-300">
            <SectionHeader icon={Target} hoverIcon={Goal} label="solve_for(pain)" isOpen={openSection === 'pain'} />
            {openSection === 'pain' && (
              <ul className="mt-3 space-y-2.5 text-sm text-foreground/70">
                <li className="flex gap-2">
                  <span className="text-muted-foreground shrink-0">→</span>
                  <span>existing anime DBs are robust and feature rich, inconvenient for simple anime to manga tracking</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-muted-foreground shrink-0">→</span>
                  <span>long URLs or nested series links are hard to manage, need clean reader management</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-muted-foreground shrink-0">→</span>
                  <span>reader site URLs and mirrors change, disappear, or get shut down, no easy way to migrate bookmarks</span>
                </li>
              </ul>
            )}
          </section>

          {/* // why_build */}
          <section onClick={() => toggleSection('why')} className="group/card cursor-pointer border border-transparent border-dashed hover:border-border p-5 transition-colors duration-300">
            <SectionHeader icon={SunDim} hoverIcon={Rainbow} label="why_build" isOpen={openSection === 'why'} />
            {openSection === 'why' && (
              <ul className="mt-3 space-y-2.5 text-sm text-foreground/70">
                <li className="flex gap-2">
                  <span className="text-muted-foreground shrink-0">→</span>
                  <span>no more notepads and browser bookmarks to track favorite anime/manga series</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-muted-foreground shrink-0">→</span>
                  <span>personal project to experiment with AI coding</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-muted-foreground shrink-0">→</span>
                  <span>very niche, will any find it of use?</span>
                </li>
              </ul>
            )}
          </section>

          {/* // built_with */}
          <section onClick={() => toggleSection('built')} className="group/card cursor-pointer border border-transparent border-dashed hover:border-border p-5 transition-colors duration-300">
            <SectionHeader icon={Bot} hoverIcon={Rocket} label="built_with" isOpen={openSection === 'built'} />
            {openSection === 'built' && (
              <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                <li className="flex gap-2">
                  <span className="text-muted-foreground">→</span>
                  <span><span className="text-syntax-keyword">frontend</span>: <span className="text-syntax-string">"react, typescript, tailwind css"</span></span>
                </li>
                <li className="flex gap-2">
                  <span className="text-muted-foreground">→</span>
                  <span><span className="text-syntax-keyword">backend</span>: <span className="text-syntax-string">"supabase"</span></span>
                </li>
                <li className="flex gap-2">
                  <span className="text-muted-foreground">→</span>
                  <span><span className="text-syntax-keyword">deployment</span>: <span className="text-syntax-string">"vercel"</span></span>
                </li>
                <li className="flex gap-2">
                  <span className="text-muted-foreground">→</span>
                  <span><span className="text-syntax-keyword">dev_flow</span>: <span className="text-syntax-string">"VSCode, github"</span></span>
                </li>
                <li className="flex gap-2">
                  <span className="text-muted-foreground">→</span>
                  <span><span className="text-syntax-keyword">ai_flow</span>: <span className="text-syntax-string">"claude"</span></span>
                </li>
              </ul>
            )}
          </section>

          {/* // sources */}
          <section onClick={() => toggleSection('sources')} className="group/card cursor-pointer border border-transparent border-dashed hover:border-border p-5 transition-colors duration-300">
            <SectionHeader icon={Library} hoverIcon={BookMarked} label="sources" isOpen={openSection === 'sources'} />
            {openSection === 'sources' && (
              <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-muted-foreground">
                {SOURCES.map(({ fact, from }) => (
                  <li key={fact} className="flex gap-2">
                    <span className="text-muted-foreground">→</span>
                    <span>
                      <span className="text-syntax-keyword">{fact}</span>:{' '}
                      <span className="text-syntax-string">
                        "{from.map(({ name, url }, i) => (
                          <Fragment key={name}>{i > 0 && ', '}<SourceLink href={url}>{name}</SourceLink></Fragment>
                        ))}"
                      </span>
                    </span>
                  </li>
                ))}
                <li className="pt-1.5">// other sites back a few series each</li>
                <li>
                  // wikipedia text: <SourceLink href="https://creativecommons.org/licenses/by-sa/4.0/">cc by-sa 4.0</SourceLink>
                </li>
              </ul>
            )}
          </section>

          {/* // feedback */}
          <section onClick={() => toggleSection('feedback')} className="group/card cursor-pointer border border-transparent border-dashed hover:border-border p-5 transition-colors duration-300">
            <SectionHeader icon={Sprout} hoverIcon={TreePine} label="feedback" isOpen={openSection === 'feedback'} />
            {openSection === 'feedback' && (
              <div className="mt-3">
                <ul className="space-y-1.5 text-sm text-foreground/70 mb-4">
                  <li className="flex gap-2">
                    <span className="text-muted-foreground">→</span>
                    <span>feedback, suggestions, bug reports, feature requests welcome</span>
                  </li>
                </ul>
                <div className="flex items-center text-xs select-none">
                  <span
                    onClick={(e) => { e.stopPropagation(); handleCopy('email', 'newestArc@gmail.com'); }}
                    className="group/copy inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="text-muted-foreground">{'>'}</span>
                    <span><span className="text-syntax-number">send_to</span><span className="text-muted-foreground">(</span><span className="text-syntax-string">"newestArc@gmail.com"</span><span className="text-muted-foreground">)</span></span>
                    <span className="ml-1 inline-flex items-center gap-1 text-muted-foreground group-hover/copy:text-foreground transition-colors duration-200">
                      {copiedKey === 'email' ? (
                        <Check className="w-3 h-3 text-syntax-string" />
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span className="max-w-0 opacity-0 group-hover/copy:max-w-[100px] group-hover/copy:opacity-100 transition-all duration-300 overflow-hidden whitespace-nowrap text-muted-foreground">
                            copy(<span className="text-syntax-number">email</span>)
                          </span>
                        </>
                      )}
                    </span>
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* // support */}
          <section onClick={() => toggleSection('support')} className="group/card cursor-pointer border border-transparent border-dashed hover:border-border p-5 transition-colors duration-300">
            <SectionHeader icon={Bird} hoverIcon={Heart} label="support" isOpen={openSection === 'support'} />
            {openSection === 'support' && (
              <div className="mt-3">
                <p className="text-sm text-foreground/70 mb-4">
                  $$$ for <span className="text-syntax-number">sushi</span>, <span className="text-syntax-number">gundams</span>, <span className="text-syntax-number">s-tier relics</span>, <span className="text-syntax-number">ai tokens</span>, <span className="text-syntax-number">api credits</span>, <span className="text-syntax-number">hosting</span>
                </p>

                {/* Crypto wallets */}
                <Collapsible open={cryptoOpen} onOpenChange={setCryptoOpen} className="mb-4">
                  <CollapsibleTrigger onClick={(e) => e.stopPropagation()} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors duration-200 cursor-pointer select-none">
                    <span className="text-muted-foreground">{'>'}</span>
                    <span className="text-syntax-key">crypto_wallets</span>
                    <TripleArrow collapsed={!cryptoOpen} />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-2 ml-4 space-y-1.5">
                    {CRYPTO_WALLETS.map(({ ticker, address }) => (
                      <div
                        key={ticker}
                        className="flex items-center text-xs select-none"
                      >
                        <span
                          onClick={(e) => { e.stopPropagation(); handleCopy(ticker, address); }}
                          className="group/copy inline-flex items-center gap-2 cursor-pointer"
                        >
                          <span className="text-muted-foreground">→</span>
                          <span className="text-syntax-keyword w-10">{ticker}</span>
                          <span className="text-syntax-string font-mono">{truncateAddress(address)}</span>
                          <span className="ml-1 inline-flex items-center gap-1 text-muted-foreground group-hover/copy:text-foreground transition-colors duration-200">
                            {copiedKey === ticker ? (
                              <Check className="w-3 h-3 text-syntax-string" />
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span className="max-w-0 opacity-0 group-hover/copy:max-w-[150px] group-hover/copy:opacity-100 transition-all duration-300 overflow-hidden whitespace-nowrap text-muted-foreground">
                                  copy(<span className="text-syntax-number">{ticker}_address</span>)
                                </span>
                              </>
                            )}
                          </span>
                        </span>
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>

                {/* Stripe placeholder */}
                <p className="text-xs text-muted-foreground">
                  <span>{'>'} </span>
                  <span className="text-syntax-key">stripe_donate</span>: <span className="text-syntax-number">coming_soon</span>
                  <span className="text-foreground/30"> // payment link TBD</span>
                </p>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Footer */}
      <SiteFooter />
    </div>
  );
};

export default About;
