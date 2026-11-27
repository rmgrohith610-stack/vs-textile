import { ExternalLink, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { BUSINESS_INFO, buildWhatsAppEnquiryUrl } from '../types/store';

interface ContactSectionProps {
  onOpenAdmin: () => void;
}

export function ContactSection({ onOpenAdmin }: ContactSectionProps) {
  return (
    <section
      id="contact"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Store Address & Direct Contact Buttons */}
        <div className="lg:col-span-7 bg-white border border-[#E6E0D4] rounded-2xl p-6 sm:p-10 flex flex-col justify-between gap-8">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#A67C2E] font-semibold mb-2">
              Contact &amp; Visit Us
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] mb-3">
              Visit VS TEXTILE in Ariyalur
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed max-w-xl">
              Have a question about sizes, colours, or bulk orders? Reach the owner directly by
              phone or WhatsApp, or visit our showroom in person.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex items-start gap-3.5">
                <MapPin
                  className="w-5 h-5 text-[#6B1D2F] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#57534E] font-semibold">
                    Shop Address
                  </p>
                  <p className="text-base font-medium text-[#1C1917] mt-1">
                    {BUSINESS_INFO.name}, {BUSINESS_INFO.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone
                  className="w-5 h-5 text-[#6B1D2F] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#57534E] font-semibold">
                    Owner Mobile Number
                  </p>
                  <a
                    href={BUSINESS_INFO.phoneHref}
                    className="text-lg font-semibold text-[#1C1917] hover:text-[#6B1D2F] transition-colors tabular-nums mt-1 inline-block"
                  >
                    {BUSINESS_INFO.phoneDisplay}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Clickable Contact Buttons */}
          <div className="pt-6 border-t border-[#F0EBE1] flex flex-wrap gap-3">
            <a
              href={BUSINESS_INFO.phoneHref}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] bg-[#6B1D2F] text-white text-sm font-semibold rounded-xl hover:bg-[#531423] transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span className="tabular-nums">Call {BUSINESS_INFO.phoneDisplay}</span>
            </a>

            <a
              href={buildWhatsAppEnquiryUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] bg-[#2E6B47] text-white text-sm font-semibold rounded-xl hover:bg-[#245538] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp Shop Owner</span>
            </a>

            <a
              href={BUSINESS_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] bg-[#F3EFE8] text-[#1C1917] border border-[#D9D0C1] text-sm font-medium rounded-xl hover:bg-[#EAE3D7] transition-colors whitespace-nowrap"
            >
              <span>Search Location on Google Maps</span>
              <ExternalLink className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Owner Portal Card */}
        <div className="lg:col-span-5 bg-[#1C1917] text-[#FAF8F5] rounded-2xl p-6 sm:p-10 flex flex-col justify-between gap-8">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#D4AF6A] font-semibold mb-2">
              Store Owner Management
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white mb-3">
              Update Stock &amp; Prices Anytime
            </h3>
            <p className="text-sm text-[#D6D3D1] leading-relaxed mb-6">
              The VS TEXTILE Owner Admin Dashboard lets you upload clothing photographs directly
              from your mobile phone or computer, edit prices in ₹, organize categories, and
              publish updates immediately.
            </p>

            <ol className="space-y-2.5 text-sm text-[#E7E5E4]">
              <li>1. Click &ldquo;Open Owner Dashboard&rdquo; below.</li>
              <li>2. Sign in securely with your authorized Google account.</li>
              <li>3. Upload photos, set INR prices, and publish live.</li>
            </ol>
          </div>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 min-h-[48px] bg-[#D4AF6A] text-[#1C1917] text-sm font-semibold rounded-xl hover:bg-[#C39B52] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Open Owner Dashboard</span>
          </button>
        </div>
      </div>
    </section>
  );
}
