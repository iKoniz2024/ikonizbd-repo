import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Clock, ShieldCheck, RefreshCw, CheckCircle2 } from 'lucide-react';
import { generatePageMetadata } from '@/lib/seo';
import { PageHero } from '@/components/ui/PageHero';
import { Reveal } from '@/components/motion/Reveal';
import { ParallaxLayer } from '@/components/motion/Parallax';
import { TermsBlueprintAccent } from '@/components/decorations/PageAccentSketches';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata('/terms');
}

export default function TermsOfServicePage() {
  return (
    <div className="bg-white text-slate-900 font-sans selection:bg-[#207BFF] selection:text-white min-h-screen overflow-x-clip">
      {/* Hero Window with Parallax and Text Reveal */}
      <PageHero
        image="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1920&q=85"
        slides={[
          'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1920&q=85',
          'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1920&q=85',
        ]}
        badge="Commercial Terms"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Terms of Service' }]}
        title="Terms of Service & Commercial SLAs"
        subtitle="Transparent operational policies, turnaround guarantees, revision terms, and client asset protection standards."
        ctaText="Request Custom Volume Quote"
        ctaLink="/pricing"
        accent={<TermsBlueprintAccent />}
      />

      {/* Main Content Area */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative">
        {/* Strategic Technical Blueprint Dimension Accent */}
        <ParallaxLayer
          yRange={[-170, 170]}
          xRange={[75, -75]}
          className="absolute -top-2 right-0 w-52 h-36 hidden sm:block opacity-80 pointer-events-none"
        >
          <TermsBlueprintAccent className="w-full h-full" />
        </ParallaxLayer>
        {/* Small grid pattern chip — decorative accent only */}
        <ParallaxLayer
          yRange={[140, -140]}
          xRange={[-55, 55]}
          className="absolute top-28 -left-2 w-24 h-24 hidden sm:block pointer-events-none"
        >
          <div
            aria-hidden="true"
            className="w-full h-full text-[#207BFF]/20 pattern-lattice"
          />
        </ParallaxLayer>
        <Reveal direction="down" duration={600}>
          <div className="mb-8 flex items-center justify-between gap-4 flex-wrap pb-4 border-b border-slate-200">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#207BFF] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
            <span className="text-xs text-slate-500 font-medium">
              Effective: November 2026 • Ikoniz Limited (Dhaka & Wyoming, USA)
            </span>
          </div>
        </Reveal>

        {/* 4 Commercial Highlights Cards */}
        <ParallaxLayer yRange={[95, -95]}>
        <Reveal direction="zoom" duration={700}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
            <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200 shadow-sm space-y-2 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lg hover:border-[#4EA5FF] group">
              <div className="w-8 h-8 rounded-lg bg-[#207BFF]/15 text-[#207BFF] flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 tracking-wide">12-24H Delivery</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Standard batches completed overnight with guaranteed rush availability.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200 shadow-sm space-y-2 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lg hover:border-[#4EA5FF] group">
              <div className="w-8 h-8 rounded-lg bg-[#207BFF]/15 text-[#207BFF] flex items-center justify-center">
                <RefreshCw className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 tracking-wide">Unlimited Revisions</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Corrections performed until output strictly matches your approved brief.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200 shadow-sm space-y-2 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lg hover:border-[#4EA5FF] group">
              <div className="w-8 h-8 rounded-lg bg-[#207BFF]/15 text-[#207BFF] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 tracking-wide">100% Quality QA</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Hardware-calibrated EIZO display inspection at 100% zoom before handoff.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200 shadow-sm space-y-2 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lg hover:border-[#4EA5FF] group">
              <div className="w-8 h-8 rounded-lg bg-[#4EA5FF]/15 text-[#207BFF] flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 tracking-wide">Net 15/30 Invoicing</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Consolidated flexible corporate billing for high-volume agency accounts.
              </p>
            </div>
          </div>
        </Reveal>
        </ParallaxLayer>

        {/* Structured Sections with Reveal */}
        <div className="space-y-8 text-sm text-slate-600 leading-relaxed">
          <Reveal direction="up" delay={0} duration={700}>
            <section className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:border-[#4EA5FF]">
              <h2 className="text-[15px] sm:text-lg font-extrabold tracking-tight text-slate-900 mb-3 flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#207BFF]" />
                <span>1. Acceptance of Terms</span>
              </h2>
              <p>
                By accessing the Ikoniz Limited website (ikoniz.com) or engaging our professional photo retouching, image post-production, and commercial color grading services (including Pro Beauty Retouching, Specular Jewelry Macro, Ghost Mannequin Apparel, and E-Commerce Catalog Editing), you enter into a legally binding agreement governed by these terms.
              </p>
            </section>
          </Reveal>

          <Reveal direction="up" delay={80} duration={700}>
            <section className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:border-[#4EA5FF]">
              <h2 className="text-[15px] sm:text-lg font-extrabold tracking-tight text-slate-900 mb-3 flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#207BFF]" />
                <span>2. Sample Evaluation & Volume Quotes</span>
              </h2>
              <p>
                We provide sample testing calibration for prospective corporate and commercial clients to calibrate quality standards and color grading profiles prior to high-volume production. This allows mutual alignment on technical SOPs and ensures rapid overnight turnaround on large catalog drops.
              </p>
            </section>
          </Reveal>

          <Reveal direction="up" delay={160} duration={700}>
            <section className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:border-[#4EA5FF]">
              <h2 className="text-[15px] sm:text-lg font-extrabold tracking-tight text-slate-900 mb-3 flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#207BFF]" />
                <span>3. Turnaround Times & Delivery Guarantees</span>
              </h2>
              <p>
                Standard turnaround is 24 hours from confirmation of assets and instructions. Rush services (6–12 hours) are available upon mutual agreement. While we maintain a 99.8% on-time record, delivery timelines may be adjusted for unusually large unannounced batches exceeding 2,000 images or unreadable corrupted raw uploads.
              </p>
            </section>
          </Reveal>

          <Reveal direction="up" delay={240} duration={700}>
            <section className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:border-[#4EA5FF]">
              <h2 className="text-[15px] sm:text-lg font-extrabold tracking-tight text-slate-900 mb-3 flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#207BFF]" />
                <span>4. Unlimited Free Revisions Guarantee</span>
              </h2>
              <p>
                If a delivered file does not adhere to the agreed-upon initial creative brief or SOP guidelines, Ikoniz will perform corrections free of charge until the deliverable complies with specifications. Revisions must be requested within fourteen (14) days of file delivery.
              </p>
            </section>
          </Reveal>

          <Reveal direction="up" delay={320} duration={700}>
            <section className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:border-[#4EA5FF]">
              <h2 className="text-[15px] sm:text-lg font-extrabold tracking-tight text-slate-900 mb-3 flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#207BFF]" />
                <span>5. Invoicing & Payment Terms</span>
              </h2>
              <p>
                For new clients, prepayment or credit card authorization may be requested. Established commercial studios and high-volume accounts may qualify for weekly or monthly consolidated invoicing (Net 15 / Net 30 terms) payable via bank wire, ACH, or corporate card.
              </p>
            </section>
          </Reveal>

          <Reveal direction="up" delay={400} duration={700}>
            <section className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:border-[#4EA5FF]">
              <h2 className="text-[15px] sm:text-lg font-extrabold tracking-tight text-slate-900 mb-3 flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#207BFF]" />
                <span>6. Client Warranty on Asset Legality</span>
              </h2>
              <p>
                You warrant that you own or possess valid licensing rights for all photographs uploaded to our systems, and that no assets violate copyright laws, trademark protections, or contain unlawful material.
              </p>
            </section>
          </Reveal>

          <Reveal direction="up" delay={480} duration={700}>
            <section className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:border-[#4EA5FF]">
              <h2 className="text-[15px] sm:text-lg font-extrabold tracking-tight text-slate-900 mb-3 flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#207BFF]" />
                <span>7. Governing Law & Contact</span>
              </h2>
              <p>
                These terms are governed by commercial international standards with operational management by Ikoniz Limited. Inquiries regarding agreements should be addressed to:
              </p>
              <div className="mt-4 p-4 rounded-xl bg-[#F5F7FA] border border-slate-200 text-xs space-y-1.5">
                <p><strong>Corporate Inquiries:</strong> info@ikoniz.com</p>
                <p><strong>Hotline:</strong> +880 1720-547987</p>
                <p><strong>Offices:</strong> Dhaka, Bangladesh • Sheridan, Wyoming, USA</p>
              </div>
            </section>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
