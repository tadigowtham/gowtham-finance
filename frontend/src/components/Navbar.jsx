import { Menu, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Navbar({ title, onMenuClick }) {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between px-4 md:px-8 py-4 bg-ledger-bg/80 backdrop-blur border-b border-ledger-border">
      <div className="flex items-center gap-3">
        <button
          className="md:hidden text-slate-300"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
        <h1 className="font-display font-semibold text-xl text-slate-50">{title}</h1>
      </div>

      <button
        onClick={() => setDark((d) => !d)}
        className="p-2 rounded-lg border border-ledger-border text-ledger-textMuted hover:text-ledger-gold hover:border-ledger-gold/40 transition-colors"
        aria-label="Toggle theme"
        title="Toggle theme"
      >
        {dark ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </header>
  );
}
