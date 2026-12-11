import type { Metadata } from 'next';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { PageHero } from '@/components/ui/PageHero';
import { InView } from '@/components/motion/InView';
import { ParallaxLayer } from '@/components/motion/Parallax';
import { Tilt } from '@/components/motion/Tilt';
import { ExpandableCardGrid } from '@/components/ui/ExpandableCardGrid';
import { ServicesListWithFilter } from '@/components/services/ServicesListWithFilter';
import { ServiceQuoteButton } from '@/components/sections/ServiceQuoteButton';
import { getPublicPageGallery, getPublicServices } from '@/lib/cms';
import { getPublicPricingPackages } from '@/lib/pricing';
import { generatePageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata('/services');
}

export default async function ServicesPage() {
  const [services, pageGallery, packages] = await Promise.all([
    getPublicServices(),
    getPublicPageGallery('services'),
    getPublicPricingPackages(),
  ]);
  const heroImage = services.find((service) => service.gallery?.[0] || service.afterImage || service.beforeImage);
  const image = pageGallery[0]?.url || heroImage?.gallery?.[0] || heroImage?.afterImage || heroImage?.beforeImage || '';

  return (
    <main className="overflow-x-clip">
      <PageHero
        badge="Services & Pricing"
        title="Services & Pricing for Every Detail"
        subtitle="Explore our photo retouching services, production packages, and transparent per-image rates."
        image={image}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Services & Pricing' }]}
        ctaText="Request a quote"
        ctaLink="/contact-us"
      />

      <ServicesListWithFilter services={services} galleryImages={pageGallery} showSectionIntro={true} />

      {packages.length > 0 && (
        <section id="pricing" className="overflow-x-clip bg-[#F5F7FA] py-20 dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
          <div className="mx-auto max-w-7xl px-3.5 sm:px-10 lg:px-12">
            <ParallaxLayer yRange={[-90, 90]}>
            <header className="mx-auto mb-10 max-w-2xl text-center">
              <InView direction="down" distance={16} duration={0.5}>
                <p className="text-xs font-bold tracking-[0.2em] text-[#207BFF] dark:text-[#4EA5FF]">Packages</p>
              </InView>
              <InView direction="up" delay={0.06} distance={20} duration={0.6}>
                <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  Production Pricing Packages
                </h2>
              </InView>
              <InView direction="fade" delay={0.12} duration={0.6}>
                <p className="mt-4 text-slate-600 dark:text-slate-300">
                  Choose a curated retouching tier tailored for e-commerce catalogs, editorial shoots, or luxury campaigns.
                </p>
              </InView>
            </header>
            </ParallaxLayer>

            <ExpandableCardGrid
              className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
              items={packages.map((pkg, idx) => (
                <ParallaxLayer
                  key={pkg._id}
                  yRange={idx % 3 === 0 ? [115, -115] : idx % 3 === 1 ? [-115, 115] : [145, -145]}
                  className="flex"
                >
                <InView
                  direction={(['left', 'up', 'right'] as const)[idx % 3]}
                  delay={(idx % 3) * 0.08}
                  distance={24}
                  duration={0.6}
                  className="flex w-full"
                >
                  <Tilt maxTilt={5} scale={1.015} className="flex w-full rounded-3xl">
                    <article
                      className={`group flex w-full flex-col rounded-3xl border p-4 sm:p-7 transition-all duration-500 hover:border-[#4EA5FF]/70 hover:shadow-[0_24px_48px_-16px_rgba(32,123,255,0.22)] ${pkg.isPopular
                        ? 'border-[#207BFF] bg-white shadow-lg shadow-[#207BFF]/10 dark:bg-slate-950'
                        : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950'
                        }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          {pkg.serviceTitle && (
                            <p className="text-[10px] font-bold tracking-[0.16em] text-[#207BFF] dark:text-[#4EA5FF]">
                              {pkg.serviceTitle}
                            </p>
                          )}
                          <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{pkg.name}</h3>
                        </div>
                        {pkg.isPopular && (
                          <span className="rounded-full bg-[#F5F7FA] px-2.5 py-1 text-[10px] font-bold text-[#207BFF] border border-[#4EA5FF]/40 dark:bg-[#207BFF]/15 dark:text-[#4EA5FF]">
                            Popular
                          </span>
                        )}
                      </div>

                      <p className="mt-3 min-h-12 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {pkg.description}
                      </p>

                      <div className="mt-6 rounded-2xl border border-slate-200 bg-[#F5F7FA] p-4 dark:border-slate-800 dark:bg-slate-900">
                        {pkg.pricePrefix && (
                          <p className="text-[10px] font-semibold tracking-wide text-slate-500">
                            {pkg.pricePrefix}
                          </p>
                        )}
                        <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                          {pkg.price}
                          {pkg.billingType && (
                            <span className="ml-1.5 text-xs font-semibold text-slate-500">/ {pkg.billingType}</span>
                          )}
                        </p>
                      </div>

                      {pkg.features.length > 0 && (
                        <ul className="mt-5 flex-1 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                          {pkg.features.map((feature, index) => (
                            <li key={`${pkg._id}-${index}`} className="flex items-start gap-2">
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#207BFF] dark:text-[#4EA5FF]" aria-hidden="true" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {pkg.ctaLink && pkg.ctaLink !== 'quote-modal' ? (
                        <Link
                          href={pkg.ctaLink}
                          className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-[#207BFF] px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-[#4EA5FF] dark:bg-[#207BFF] dark:hover:bg-[#4EA5FF]"
                        >
                          {pkg.ctaText || 'Get a Quote'}
                        </Link>
                      ) : (
                        <ServiceQuoteButton
                          label={pkg.ctaText || 'Get a Quote'}
                          serviceTitle={pkg.serviceTitle || pkg.name}
                          className="mt-6 w-full rounded-full bg-[#207BFF] px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-[#4EA5FF] dark:bg-[#207BFF] dark:hover:bg-[#4EA5FF]"
                        />
                      )}
                    </article>
                  </Tilt>
                </InView>
                </ParallaxLayer>
              ))}
            />
          </div>
        </section>
      )}

      <section id={packages.length === 0 ? 'pricing' : 'service-rates'} className="overflow-x-clip bg-white py-20 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
          <ParallaxLayer yRange={[-45, 45]}>
          <header className="mx-auto mb-10 max-w-2xl text-center">
            <InView direction="down" distance={16} duration={0.5}>
              <p className="text-xs font-bold tracking-[0.2em] text-[#207BFF] dark:text-[#4EA5FF]">Our rates</p>
            </InView>
            <InView direction="up" delay={0.06} distance={20} duration={0.6}>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Pricing by service
              </h2>
            </InView>
            <InView direction="fade" delay={0.12} duration={0.6}>
              <p className="mt-4 text-slate-600 dark:text-slate-300">
                Compare service rates and included work. Add or update prices from the Services &amp; Pricing form in Admin.
              </p>
            </InView>
          </header>
          </ParallaxLayer>

          {services.length === 0 ? (
            <InView direction="zoom" distance={20} duration={0.55}>
              <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-[#F5F7FA] p-10 text-center dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Services &amp; pricing are being updated</h3>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                  Contact our team for current service rates.
                </p>
                <Link
                  href="/contact-us"
                  className="mt-6 inline-flex rounded-full bg-[#207BFF] px-5 py-3 text-xs font-bold text-white transition-colors hover:bg-[#4EA5FF]"
                >
                  Contact us
                </Link>
              </div>
            </InView>
          ) : (
            <ExpandableCardGrid
              className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
              items={services.map((service, idx) => (
                <ParallaxLayer
                  key={service._id}
                  yRange={idx % 3 === 0 ? [115, -115] : idx % 3 === 1 ? [-115, 115] : [145, -145]}
                  className="flex"
                >
                <InView
                  direction={(['left', 'up', 'right'] as const)[idx % 3]}
                  delay={(idx % 3) * 0.08}
                  distance={24}
                  duration={0.6}
                  className="flex w-full"
                >
                  <Tilt maxTilt={5} scale={1.015} className="flex w-full rounded-3xl">
                    <article
                      className="group flex w-full flex-col rounded-3xl border border-slate-200 bg-[#F5F7FA] p-4 sm:p-6 transition-all duration-500 hover:border-[#4EA5FF]/70 hover:shadow-[0_24px_48px_-16px_rgba(32,123,255,0.22)] dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[10px] font-bold tracking-[0.16em] text-[#207BFF] dark:text-[#4EA5FF]">
                            {service.category}
                          </p>
                          <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{service.title}</h3>
                        </div>
                        {service.popular && (
                          <span className="rounded-full bg-[#F5F7FA] px-2.5 py-1 text-[10px] font-bold text-[#207BFF] border border-[#4EA5FF]/40 dark:bg-[#207BFF]/15 dark:text-[#4EA5FF]">
                            Popular
                          </span>
                        )}
                      </div>

                      <p className="mt-3 min-h-12 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {service.shortDesc}
                      </p>

                      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                        <p className="text-[10px] font-semibold tracking-wide text-slate-500">Price</p>
                        <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                          {service.startingPrice || 'Contact for pricing'}
                        </p>
                        {service.turnaround && (
                          <p className="mt-2 text-xs text-slate-500">Turnaround: {service.turnaround}</p>
                        )}
                      </div>

                      {service.features.length > 0 && (
                        <ul className="mt-5 flex-1 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                          {service.features.map((feature, index) => (
                            <li key={`${service._id}-${index}`} className="flex items-start gap-2">
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#207BFF] dark:text-[#4EA5FF]" aria-hidden="true" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <ServiceQuoteButton
                        label="Get a quote"
                        serviceTitle={service.title}
                        className="mt-6 w-full rounded-full bg-[#207BFF] px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-[#4EA5FF] dark:bg-[#207BFF] dark:hover:bg-[#4EA5FF]"
                      />
                    </article>
                  </Tilt>
                </InView>
                </ParallaxLayer>
              ))}
            />
          )}
        </div>
      </section>
    </main>
  );
}