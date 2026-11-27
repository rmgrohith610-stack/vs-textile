import { ArrowRight, MapPin, Phone } from 'lucide-react';
import { motion } from 'motion/react';
import { BUSINESS_INFO } from '../types/store';
import { BrandLogo } from './BrandLogo';

interface HeroSectionProps {
  onTapToGo: () => void;
}

export function HeroSection({ onTapToGo }: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative textile-weave-bg border-b border-[#E6E0D4] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Prominent Logo, Welcome Copy, and TAP TO GO CTA */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <div className="mb-7">
              <BrandLogo variant="hero" />
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold text-[#1C1917] leading-[1.12] tracking-tight mb-5">
              Welcome to VS TEXTILE – Your Style, Your Choice.
            </h1>

            <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-xl mb-8">
              Explore handpicked sarees, formal shirts, casual t-shirts, tailored pants, and
              everyday family apparel at our Ariyalur showroom. Browse live store stock and
              connect directly with our owner to order.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onTapToGo}
                className="group inline-flex items-center justify-center gap-3 px-8 py-4 min-h-[54px] bg-[#6B1D2F] text-white text-base font-semibold tracking-wide rounded-xl hover:bg-[#531423] active:scale-[0.99] transition-all shadow-sm hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F]"
              >
                <span>TAP TO GO</span>
                <ArrowRight
                  className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>

              <a
                href={BUSINESS_INFO.phoneHref}
                className="inline-flex items-center gap-2.5 px-6 py-4 min-h-[54px] bg-white border border-[#D9D0C1] text-[#1C1917] text-sm font-medium rounded-xl hover:bg-[#F3EFE8] transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-[#6B1D2F]" aria-hidden="true" />
                <span className="tabular-nums">{BUSINESS_INFO.phoneDisplay}</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column: Editorial Textile Showroom Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-[#EAE3D7] border border-[#D9D0C1] min-h-[300px] sm:min-h-[380px] lg:min-h-[440px]"
          >
            <img
              src="/src/assets/images/hero_textile_atelier_1795768792341.jpg"
              alt="VS TEXTILE showroom displaying draped Kanjeevaram silk sarees and folded fine cotton fabrics"
              referrerPolicy="no-referrer"
              className="w-full h-full lg:h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 flex items-end justify-between gap-4">
              <div className="text-white">
                <p className="text-xs uppercase tracking-[0.16em] text-[#E6CFA0] font-semibold">
                  Showroom Location
                </p>
                <p className="text-sm sm:text-base font-medium flex items-center gap-1.5 mt-1">
                  <MapPin className="w-4 h-4 shrink-0 text-[#E6CFA0]" aria-hidden="true" />
                  <span>{BUSINESS_INFO.shortAddress}</span>
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Subordinate 4-Column Store Highlights Strip */}
        <div className="mt-10 pt-8 border-t border-[#E6E0D4] grid grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
          <div>
            <p className="font-semibold text-[#1C1917]">Family Apparel Range</p>
            <p className="text-[#57534E] mt-1">Sarees, Menswear, Women&apos;s &amp; Kids&apos; Wear</p>
          </div>
          <div>
            <p className="font-semibold text-[#1C1917]">Live Store Catalogue</p>
            <p className="text-[#57534E] mt-1">Updated directly by our Ariyalur shop owner</p>
          </div>
          <div>
            <p className="font-semibold text-[#1C1917]">Transparent INR Pricing</p>
            <p className="text-[#57534E] mt-1">Clear prices in Indian Rupees (₹)</p>
          </div>
          <div>
            <p className="font-semibold text-[#1C1917]">Direct Owner Support</p>
            <p className="text-[#57534E] mt-1">Instant enquiry on call or WhatsApp</p>
          </div>
        </div>
      </div>
    </section>
  );
}
