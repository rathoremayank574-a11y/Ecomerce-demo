import { CuratedGrid } from '@/components/curated-grid';
import { EditorialHero } from '@/components/editorial-hero';
import { getCuratedProducts } from '@/lib/products';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const products = await getCuratedProducts();
  const heroProduct = products.find((product) => product.isHero) ?? products[0];

  return (
    <main>
      <EditorialHero product={heroProduct} />
      <CuratedGrid products={products} />
      <section id="premium" className="bg-[#0B0B0B] px-4 py-20 text-[#F9F8F6] md:px-8 lg:py-28">
        <div className="mx-auto grid w-[min(100%,78rem)] gap-10 md:grid-cols-[1fr_1.2fr]">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.42em] text-[#D4AF37]">Headless affiliate architecture</p>
          <div>
            <h2 className="font-serif text-4xl leading-tight md:text-6xl">Luxury presentation, measurable commerce.</h2>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-[#F9F8F6]/68 md:text-base">
              Product discovery stays editorial and brand-led, while every outbound marketplace visit is measured through a masked redirect engine for attribution and performance intelligence.
            </p>
          </div>
        </div>
      </section>
      <section id="journal" className="bg-[#F9F8F6] px-4 py-20 text-[#0B0B0B] md:px-8 lg:py-28">
        <div className="mx-auto grid w-[min(100%,78rem)] gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="mb-4 text-[0.72rem] font-semibold uppercase tracking-[0.42em] text-[#D4AF37]">Editorial engine</p>
            <h2 className="font-serif text-4xl leading-tight md:text-6xl">Built for stories that sell without shouting.</h2>
          </div>
          <div className="grid gap-px bg-[#0B0B0B]/10 sm:grid-cols-3">
            {['Runway-coded product drops', 'Masked affiliate attribution', 'Premium marketplace routing'].map((item) => (
              <article className="bg-[#F9F8F6] p-6" key={item}>
                <span className="mb-10 block h-px w-10 bg-[#D4AF37]" />
                <h3 className="font-serif text-2xl leading-tight">{item}</h3>
                <p className="mt-5 text-sm leading-7 text-stone-600">
                  Punjab Fashion pairs high-fashion storytelling with a performance layer designed for clean data, fast redirects, and premium discovery.
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
