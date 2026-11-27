export function CraftStorySection() {
  return (
    <section id="craft" className="bg-[#F3EFE8] border-y border-[#E6E0D4] py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <p className="text-xs uppercase tracking-[0.16em] text-[#A67C2E] font-semibold mb-2">
              Ariyalur Showroom Heritage
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight mb-4">
              Selected Fabrics for Everyday Comfort and Celebrations
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed mb-6">
              At VS TEXTILE on Pookara Street, every garment is chosen with care for fabric
              durability, comfortable fit, and fair local pricing—from festive zari sarees and
              women&apos;s wear to crisp cotton shirts, trousers, and children&apos;s clothing.
            </p>

            <div className="space-y-4 pt-4 border-t border-[#D9D0C1]">
              <div>
                <h3 className="font-sans text-sm font-semibold text-[#1C1917]">
                  01. Silk &amp; Festive Sarees
                </h3>
                <p className="text-sm text-[#57534E] mt-1">
                  Rich weaves and timeless borders curated for weddings, festivals, and family
                  occasions.
                </p>
              </div>
              <div>
                <h3 className="font-sans text-sm font-semibold text-[#1C1917]">
                  02. Men&apos;s, Women&apos;s &amp; Kids&apos; Apparel
                </h3>
                <p className="text-sm text-[#57534E] mt-1">
                  Breathable cotton shirts, comfortable t-shirts, tailored pants, and reliable
                  daily wear for the whole family.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E6E0D4] rounded-xl overflow-hidden">
              <div className="aspect-[4/3]">
                <img
                  src="/src/assets/images/craft_silk_sarees_1795768792862.jpg"
                  alt="Neatly folded traditional South Indian silk sarees with zari borders"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="text-xs uppercase tracking-wider text-[#A67C2E] font-semibold">
                  Festive &amp; Traditional
                </p>
                <p className="text-sm font-semibold text-[#1C1917] mt-1">
                  Silk &amp; Handloom Sarees
                </p>
              </div>
            </div>

            <div className="bg-white border border-[#E6E0D4] rounded-xl overflow-hidden">
              <div className="aspect-[4/3]">
                <img
                  src="/src/assets/images/craft_cotton_menswear_1795768793871.jpg"
                  alt="Neatly folded cotton and linen shirts and tailored pants"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="text-xs uppercase tracking-wider text-[#A67C2E] font-semibold">
                  Daily &amp; Formal Wear
                </p>
                <p className="text-sm font-semibold text-[#1C1917] mt-1">
                  Cotton Shirts, Pants &amp; Apparel
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
