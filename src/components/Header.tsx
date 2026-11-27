import { Menu, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  activeView: 'storefront' | 'admin';
  isAdminAuthenticated: boolean;
  onNavigateSection: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

export function Header({
  activeView,
  isAdminAuthenticated,
  onNavigateSection,
  onOpenAdmin,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E6E0D4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B1D2F] rounded-md shrink-0"
          aria-label="VS TEXTILE Home"
        >
          <BrandLogo variant="compact" />
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 hover:underline underline-offset-4"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('collections')}
            className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 hover:underline underline-offset-4"
          >
            Collections
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('craft')}
            className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 hover:underline underline-offset-4"
          >
            Our Craft
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('contact')}
            className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 hover:underline underline-offset-4"
          >
            Contact
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {activeView === 'admin' ? (
            <button
              type="button"
              onClick={() => handleLinkClick('collections')}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-[#1C1917] bg-[#F3EFE8] border border-[#D9D0C1] rounded-lg hover:bg-[#EAE3D7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Storefront
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#6B1D2F] rounded-lg hover:bg-[#531423] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F]"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isAdminAuthenticated ? 'Admin Dashboard' : 'Owner Admin'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#1C1917] hover:bg-[#F3EFE8] transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E6E0D4] bg-[#FAF8F5] px-4 py-3">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            <button
              type="button"
              onClick={() => handleLinkClick('home')}
              className="w-full text-left px-3 py-3 text-sm font-medium text-[#1C1917] rounded-lg hover:bg-[#F3EFE8] cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('collections')}
              className="w-full text-left px-3 py-3 text-sm font-medium text-[#1C1917] rounded-lg hover:bg-[#F3EFE8] cursor-pointer"
            >
              Collections
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('craft')}
              className="w-full text-left px-3 py-3 text-sm font-medium text-[#1C1917] rounded-lg hover:bg-[#F3EFE8] cursor-pointer"
            >
              Our Craft
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="w-full text-left px-3 py-3 text-sm font-medium text-[#1C1917] rounded-lg hover:bg-[#F3EFE8] cursor-pointer"
            >
              Contact
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
