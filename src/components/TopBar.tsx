import { Bookmark, Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { MainSection } from '../types';

interface TopBarProps {
  activeSection: MainSection;
  onSelectSection: (section: MainSection) => void;
  savedCount: number;
  onOpenReadingList: () => void;
}

const NAV_ITEMS: Array<{ id: MainSection; label: string; activeColor: string; barColor: string }> = [
  { id: 'directory', label: 'Directory', activeColor: 'text-indigo-700', barColor: 'bg-indigo-600' },
  { id: 'research', label: 'Research Hub', activeColor: 'text-sky-700', barColor: 'bg-sky-600' },
  { id: 'analytics', label: 'Analytics', activeColor: 'text-teal-700', barColor: 'bg-teal-600' },
  { id: 'fellowships', label: 'Fellowships', activeColor: 'text-emerald-700', barColor: 'bg-emerald-600' },
  { id: 'admissions', label: 'Admissions', activeColor: 'text-amber-700', barColor: 'bg-amber-600' },
];

export function TopBar({
  activeSection,
  onSelectSection,
  savedCount,
  onOpenReadingList,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id: MainSection) => {
    onSelectSection(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-surface/95 backdrop-blur-md">
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-sky-500 via-teal-500 to-amber-500"
      />
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleNav('directory')}
          className="font-serif text-[19px] font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer hover:text-indigo-700 transition-colors"
        >
          Tamil Nadu Civil Ph.D.
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? item.activeColor : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-[21px] h-[3px] rounded-t-full ${item.barColor}`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenReadingList}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-150 hover:from-indigo-700 hover:to-blue-700 hover:shadow whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reading List ({savedCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-hairline text-ink hover:bg-surface-subtle cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          className="border-t border-hairline bg-surface px-5 py-3 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center justify-between rounded-md px-3 py-2.5 text-left text-sm font-semibold ${
                    isActive
                      ? `bg-indigo-50 ${item.activeColor}`
                      : 'text-ink-muted hover:bg-surface-subtle hover:text-ink'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="text-xs font-semibold">Current</span>}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
