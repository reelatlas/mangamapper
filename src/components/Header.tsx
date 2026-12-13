// part: new — the site header, composed of Button
// V1 has no accounts and no library (RM58 call 2): home and about only; the
// signed-in entries (library, the account menu, sign_in) left with their routes.
import { Link } from 'react-router-dom';
import { Home, Terminal, Fingerprint } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const Header = () => {
  const logoText = "mangaMapper";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-dashed bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/60">
      <div className="container flex h-14 items-center justify-between">
        <Link to="/" className="group flex items-center gap-1.5">
          <Terminal className="w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors" />
          <span className="text-sm tracking-tight">
            {logoText.split('').map((letter, index) => (
              <span
                key={index}
                className="inline-block text-foreground/40 transition-colors duration-150 group-hover:text-accent"
                style={{
                  transitionDelay: `${index * 50}ms`,
                }}
              >
                {letter}
              </span>
            ))}
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          <Button variant="ghost" size="sm" asChild className="font-mono text-xs">
            <Link to="/" className="flex items-center gap-1.5">
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">home</span>
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild className="font-mono text-xs">
            <Link to="/about" className="flex items-center gap-1.5">
              <Fingerprint className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">about</span>
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
};
