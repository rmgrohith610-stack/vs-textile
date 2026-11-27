import { onAuthStateChanged, type User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CollectionsSection } from './components/CollectionsSection';
import { ContactSection } from './components/ContactSection';
import { CraftStorySection } from './components/CraftStorySection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { subscribeCategories, subscribeProducts } from './lib/catalogueService';
import { auth, checkIsAuthorizedAdmin, testConnection } from './lib/firebase';
import { BUSINESS_INFO, type Category, type Product } from './types/store';

export default function App() {
  const [activeView, setActiveView] = useState<'storefront' | 'admin'>('storefront');
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [catalogueError, setCatalogueError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    void testConnection();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);

      if (!nextUser) {
        setIsAdmin(false);
        setAdminCheckLoading(false);
        return;
      }

      setAdminCheckLoading(true);
      void checkIsAuthorizedAdmin(nextUser)
        .then((authorized) => setIsAdmin(authorized))
        .finally(() => setAdminCheckLoading(false));
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let mounted = true;

    const unsubProducts = subscribeProducts(
      (items) => {
        if (!mounted) return;
        setProducts(items);
        setCatalogueLoading(false);
        setCatalogueError(null);
      },
      () => {
        if (!mounted) return;
        setCatalogueLoading(false);
        setCatalogueError('Unable to load live catalogue right now.');
      },
    );

    const unsubCategories = subscribeCategories(
      (cats) => {
        if (!mounted) return;
        setCategories(cats);
      },
      () => {
        // Fallback to built-in category labels if categories subscription errors
      },
    );

    return () => {
      mounted = false;
      unsubProducts();
      unsubCategories();
    };
  }, []);

  const navigateToSection = (sectionId: string) => {
    if (activeView !== 'storefront') {
      setActiveView('storefront');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }

    const el = document.getElementById(sectionId);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleOpenAdmin = () => {
    setSelectedProduct(null);
    setActiveView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1C1917]">
      <Header
        activeView={activeView}
        isAdminAuthenticated={isAdmin}
        onNavigateSection={navigateToSection}
        onOpenAdmin={handleOpenAdmin}
      />

      <main className="flex-1">
        {activeView === 'admin' ? (
          <AdminDashboard
            user={user}
            authLoading={authLoading}
            isAdmin={isAdmin}
            adminCheckLoading={adminCheckLoading}
            products={products}
            categories={categories}
            onBackToStorefront={() => setActiveView('storefront')}
          />
        ) : (
          <>
            <HeroSection onTapToGo={() => navigateToSection('collections')} />

            {catalogueError && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
                <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
                  {catalogueError}
                </div>
              </div>
            )}

            <CollectionsSection
              products={products}
              categories={categories}
              loading={catalogueLoading}
              onSelectProduct={setSelectedProduct}
              onOpenAdmin={handleOpenAdmin}
            />

            <CraftStorySection />

            <ContactSection onOpenAdmin={handleOpenAdmin} />
          </>
        )}
      </main>

      <footer className="border-t border-[#E6E0D4] bg-[#F3EFE8] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[#57534E]">
          <p>
            © {new Date().getFullYear()} {BUSINESS_INFO.name} · {BUSINESS_INFO.address}
          </p>
          <div className="flex items-center gap-6">
            <a
              href={BUSINESS_INFO.phoneHref}
              className="hover:text-[#1C1917] transition-colors tabular-nums"
            >
              {BUSINESS_INFO.phoneDisplay}
            </a>
            <button
              type="button"
              onClick={handleOpenAdmin}
              className="hover:text-[#1C1917] transition-colors cursor-pointer"
            >
              Owner Admin
            </button>
          </div>
        </div>
      </footer>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
