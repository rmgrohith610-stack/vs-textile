import { MessageCircle, Phone, Search, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  BUSINESS_INFO,
  DEFAULT_CATEGORY_NAMES,
  buildWhatsAppEnquiryUrl,
  formatINR,
  type Category,
  type Product,
} from '../types/store';
import { ProductImage } from './ProductImage';

interface CollectionsSectionProps {
  products: Product[];
  categories: Category[];
  loading: boolean;
  onSelectProduct: (product: Product) => void;
  onOpenAdmin: () => void;
}

export function CollectionsSection({
  products,
  categories,
  loading,
  onSelectProduct,
  onOpenAdmin,
}: CollectionsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showInStockOnly, setShowInStockOnly] = useState(false);

  const categoryTabs = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = ['All'];

    const sourceNames =
      categories.length > 0
        ? categories.map((c) => c.name)
        : [...DEFAULT_CATEGORY_NAMES];

    for (const name of sourceNames) {
      const clean = name.trim();
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        list.push(clean);
      }
    }

    for (const p of products) {
      const clean = p.category.trim();
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        list.push(clean);
      }
    }

    return list;
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    const queryLower = searchQuery.trim().toLowerCase();

    return products
      .filter((product) => {
        if (showInStockOnly && !product.inStock) {
          return false;
        }
        if (
          selectedCategory !== 'All' &&
          product.category.toLowerCase() !== selectedCategory.toLowerCase()
        ) {
          return false;
        }
        if (!queryLower) {
          return true;
        }
        return (
          product.name.toLowerCase().includes(queryLower) ||
          product.category.toLowerCase().includes(queryLower) ||
          product.description.toLowerCase().includes(queryLower)
        );
      })
      .sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, searchQuery, selectedCategory, showInStockOnly]);

  return (
    <section
      id="collections"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#A67C2E] font-semibold mb-2">
            Store Catalogue
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
            Explore Our Collections
          </h2>
          <p className="text-sm sm:text-base text-[#57534E] mt-2 max-w-2xl">
            Browse available garments by category, check prices in Indian Rupees (₹), and
            send a direct enquiry to VS TEXTILE.
          </p>
        </div>

        <div className="text-sm text-[#57534E] tabular-nums shrink-0">
          {loading
            ? 'Loading catalogue...'
            : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'item' : 'items'} shown`}
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white border border-[#E6E0D4] rounded-xl p-4 mb-8">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-xl">
            <Search
              className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sarees, shirts, t-shirts, pants, fabric..."
              aria-label="Search clothing products"
              className="w-full pl-10 pr-10 py-2.5 min-h-[44px] bg-[#FAF8F5] border border-[#D9D0C1] rounded-lg text-sm text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#6B1D2F] focus:ring-1 focus:ring-[#6B1D2F]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Availability Toggle */}
          <button
            type="button"
            onClick={() => setShowInStockOnly((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showInStockOnly
                ? 'bg-[#6B1D2F] text-white border-[#6B1D2F]'
                : 'bg-[#FAF8F5] text-[#1C1917] border-[#D9D0C1] hover:bg-[#F3EFE8]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span>{showInStockOnly ? 'Showing In Stock Only' : 'In Stock Only'}</span>
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="mt-4 pt-4 border-t border-[#F0EBE1] flex items-center gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Clothing categories"
        >
          {categoryTabs.map((category) => {
            const isActive = selectedCategory.toLowerCase() === category.toLowerCase();
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#6B1D2F] text-white shadow-sm'
                    : 'bg-[#F3EFE8] text-[#57534E] hover:text-[#1C1917] hover:bg-[#EAE3D7]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="bg-white border border-[#E6E0D4] rounded-xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-[#EAE3D7]" />
              <div className="p-5 space-y-3">
                <div className="h-3 bg-[#EAE3D7] rounded w-1/3" />
                <div className="h-5 bg-[#EAE3D7] rounded w-3/4" />
                <div className="h-4 bg-[#EAE3D7] rounded w-1/4" />
                <div className="h-10 bg-[#EAE3D7] rounded w-full mt-4" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Honest Empty Store Catalogue State (Zero Fake Stock) */}
      {!loading && products.length === 0 && (
        <div className="bg-white border border-[#E6E0D4] rounded-2xl p-8 sm:p-12 text-center max-w-2xl mx-auto">
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] mb-3">
            Store Catalogue Is Ready for New Arrivals
          </h3>
          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed mb-7">
            The VS TEXTILE online catalogue currently has no listed items. Customers can call
            or message us on WhatsApp for today&apos;s available in-store stock, and the shop
            owner can sign in to publish products immediately.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={buildWhatsAppEnquiryUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] bg-[#6B1D2F] text-white text-sm font-medium rounded-lg hover:bg-[#531423] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Enquire on WhatsApp</span>
            </a>
            <a
              href={BUSINESS_INFO.phoneHref}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] bg-[#F3EFE8] text-[#1C1917] border border-[#D9D0C1] text-sm font-medium rounded-lg hover:bg-[#EAE3D7] transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4 text-[#6B1D2F]" aria-hidden="true" />
              <span className="tabular-nums">Call {BUSINESS_INFO.phoneDisplay}</span>
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] bg-white text-[#6B1D2F] border border-[#6B1D2F]/30 text-sm font-medium rounded-lg hover:bg-[#FAF8F5] transition-colors whitespace-nowrap cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Owner Admin Login</span>
            </button>
          </div>
        </div>
      )}

      {/* No Matching Search/Filter Results */}
      {!loading && products.length > 0 && filteredProducts.length === 0 && (
        <div className="bg-white border border-[#E6E0D4] rounded-xl p-10 text-center">
          <p className="text-base font-semibold text-[#1C1917]">
            No clothing items match your current filter.
          </p>
          <p className="text-sm text-[#57534E] mt-1 mb-5">
            Try clearing your search term or selecting &ldquo;All&rdquo; categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setShowInStockOnly(false);
            }}
            className="px-5 py-2.5 bg-[#6B1D2F] text-white text-sm font-medium rounded-lg hover:bg-[#531423] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Product Grid */}
      {!loading && filteredProducts.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredProducts.map((product) => (
            <article
              key={product.id}
              className="group bg-white border border-[#E6E0D4] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              {/* Product Photograph (65-75% visual anchor, consistent 4:3 aspect) */}
              <button
                type="button"
                onClick={() => onSelectProduct(product)}
                className="relative aspect-[4/3] w-full bg-[#F3EFE8] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#6B1D2F]"
                aria-label={`View details for ${product.name}`}
              >
                <ProductImage
                  src={product.imageDataUrl}
                  alt={product.name}
                  className="transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </button>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                  <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#57534E] font-medium mb-1.5">
                    <span>{product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className={product.inStock ? 'text-[#2E6B47]' : 'text-[#9A3412]'}>
                      {product.inStock ? 'Available' : 'Out of Stock'}
                    </span>
                    {product.featured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#A67C2E]">Featured</span>
                      </>
                    )}
                  </div>

                  {/* Title & Tabular INR Price */}
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-sans text-base sm:text-lg font-semibold text-[#1C1917] leading-snug">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left hover:text-[#6B1D2F] transition-colors cursor-pointer"
                      >
                        {product.name}
                      </button>
                    </h3>
                    <span className="text-base sm:text-lg font-bold text-[#6B1D2F] tabular-nums whitespace-nowrap shrink-0">
                      {formatINR(product.price)}
                    </span>
                  </div>

                  {/* Short Product Description */}
                  {product.description && (
                    <p className="text-sm text-[#57534E] mt-2 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  )}
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-[#F0EBE1] flex items-center gap-2.5">
                  <a
                    href={buildWhatsAppEnquiryUrl(product)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] bg-[#6B1D2F] text-white text-sm font-medium rounded-lg hover:bg-[#531423] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Enquire to Buy</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="px-4 py-2.5 min-h-[44px] bg-[#F3EFE8] text-[#1C1917] text-sm font-medium rounded-lg hover:bg-[#EAE3D7] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Details
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
