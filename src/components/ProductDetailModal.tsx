import { MessageCircle, Phone, X } from 'lucide-react';
import { useEffect } from 'react';
import {
  BUSINESS_INFO,
  buildWhatsAppEnquiryUrl,
  formatINR,
  type Product,
} from '../types/store';
import { ProductImage } from './ProductImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E6E0D4] rounded-2xl max-w-3xl w-full overflow-hidden shadow-xl grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Product Photograph */}
        <div className="bg-[#F3EFE8] aspect-[4/3] md:aspect-auto md:min-h-[380px] relative">
          <ProductImage src={product.imageDataUrl} alt={product.name} />
        </div>

        {/* Right: Contiguous Purchase Enquiry Module */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div className="text-xs uppercase tracking-wider text-[#57534E] font-medium flex items-center gap-2">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span className={product.inStock ? 'text-[#2E6B47]' : 'text-[#9A3412]'}>
                  {product.inStock ? 'In Stock' : 'Currently Unavailable'}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="p-2 -mr-2 -mt-2 text-[#57534E] hover:text-[#1C1917] rounded-lg hover:bg-[#F3EFE8] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3
              id="product-modal-title"
              className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-2"
            >
              {product.name}
            </h3>

            <p className="text-2xl font-bold text-[#6B1D2F] tabular-nums mt-3">
              {formatINR(product.price)}
            </p>

            <div className="mt-5 pt-5 border-t border-[#F0EBE1]">
              <p className="text-xs uppercase tracking-wider text-[#57534E] font-semibold mb-2">
                Description
              </p>
              <p className="text-sm sm:text-base text-[#57534E] leading-relaxed whitespace-pre-line">
                {product.description ||
                  'Contact VS TEXTILE directly for fabric details, available colours, and sizes.'}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#F0EBE1]">
            <a
              href={buildWhatsAppEnquiryUrl(product)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 min-h-[48px] bg-[#6B1D2F] text-white text-sm font-semibold rounded-xl hover:bg-[#531423] transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Enquire on WhatsApp</span>
            </a>

            <a
              href={BUSINESS_INFO.phoneHref}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 min-h-[48px] bg-[#F3EFE8] text-[#1C1917] border border-[#D9D0C1] text-sm font-medium rounded-xl hover:bg-[#EAE3D7] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#6B1D2F]" aria-hidden="true" />
              <span className="tabular-nums">Call {BUSINESS_INFO.phoneDisplay}</span>
            </a>

            <p className="text-xs text-center text-[#57534E]">
              {BUSINESS_INFO.name} · {BUSINESS_INFO.shortAddress}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
