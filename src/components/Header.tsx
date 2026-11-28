import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

export type ActivePage = 'store' | 'orders';

interface HeaderProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage, sectionId?: string) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export function Header({ activePage, onNavigate, cartCount, onOpenCart }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (page: ActivePage, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(page, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F9FA]/95 backdrop-blur-md border-b border-black/[0.08] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('store')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#111318] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
        >
          Sado Mobile
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Asosiy navigatsiya"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B5563]"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('store', 'katalog')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#111318] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded ${
              activePage === 'store' ? 'text-[#111318] underline underline-offset-8 decoration-[#1D4ED8] decoration-2' : ''
            }`}
          >
            Katalog
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('store', 'afzalliklar')}
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#111318] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
          >
            Xizmatlar
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('orders')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#111318] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded ${
              activePage === 'orders' ? 'text-[#111318] underline underline-offset-8 decoration-[#1D4ED8] decoration-2' : ''
            }`}
          >
            Buyurtmalar
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('store', 'kafolat')}
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#111318] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
          >
            Kafolat
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#111318] text-white text-sm font-medium hover:bg-[#1D4ED8] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span className="tabular-nums">Savat ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-black/10 bg-white text-[#111318] hover:bg-black/5 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile navigation panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-black/[0.08] bg-white px-4 py-3 space-y-1">
          <button
            type="button"
            onClick={() => handleLinkClick('store', 'katalog')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#111318] hover:bg-[#F3F4F6]"
          >
            Katalog
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('store', 'afzalliklar')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#111318] hover:bg-[#F3F4F6]"
          >
            Xizmatlar
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('orders')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#111318] hover:bg-[#F3F4F6]"
          >
            Buyurtmalar tarixi
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('store', 'kafolat')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#111318] hover:bg-[#F3F4F6]"
          >
            Kafolat va aloqa
          </button>
        </div>
      )}
    </header>
  );
}
