import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, ArrowLeft, Lock, FileText, Server, CheckCircle2 } from 'lucide-react';
import { generatePageMetadata } from '@/lib/seo';
import { PageHero } from '@/components/ui/PageHero';
import { Reveal } from '@/components/motion/Reveal';
import { ParallaxLayer } from '@/components/motion/Parallax';
import { PrivacyVaultCirclesAccent } from '@/components/decorations/PageAccentSketches';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata('/privacy');
}

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-white text-slate-900 font-sans selection:bg-[#207BFF] selection:text-white min-h-screen overflow-x-clip">
      <PageHero
        image="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1920&q=85"
        badge="Privacy & Security"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }]}
        title="Privacy Policy & NDA Confidentiality"
        subtitle="Our ironclad commitment to client asset protection, strict non-disclosure compliance, and enterprise security."
        ctaText="Contact Privacy Team"
        ctaLink="/contact-us"
        accent={<PrivacyVaultCirclesAccent />}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative">
        <ParallaxLayer
          yRange={[-170, 170]}
          xRange={[75, -75]}
          className="absolute top-4 right-4 w-48 h-36 hidden sm:block opacity-80 pointer-events-none"
        >
          <PrivacyVaultCirclesAccent className="w-full h-full" />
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
              Last Updated: November 2026 • Ikoniz Limited (Dhaka &amp; Wyoming, USA)
            </span>
          </div>
        </Reveal>

        <ParallaxLayer yRange={[95, -95]}>
        <Reveal direction="zoom" duration={700}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
            <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200 shadow-sm space-y-2">
              <div className="w-8 h-8 rounded-lg bg-[#207BFF]/15 text-[#207BFF] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 tracking-wide">100% Asset Rights</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                You retain complete, exclusive intellectual property ownership over all submitted imagery.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200 shadow-sm space-y-2">
              <div className="w-8 h-8 rounded-lg bg-[#207BFF]/15 text-[#207BFF] flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 tracking-wide">Strict Mutual NDA</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Every project is protected under non-disclosure terms before production initiates.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200 shadow-sm space-y-2">
              <div className="w-8 h-8 rounded-lg bg-[#4EA5FF]/15 text-[#207BFF] flex items-center justify-center">
                <Server className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 tracking-wide">Isolated Storage</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Files are processed on encrypted studio workstations and purged upon request.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-slate-200 shadow-sm space-y-2">
              <div className="w-8 h-8 rounded-lg bg-[#207BFF]/15 text-[#207BFF] flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 tracking-wide">Zero Unauthorized Use</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                No client assets are ever published in our portfolio without explicit written consent.
              </p>
            </div>
          </div>
        </Reveal>
        </ParallaxLayer>

        <Reveal direction="up" duration={800}>
          <div className="space-y-10 text-slate-700 leading-relaxed text-sm sm:text-base">
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#207BFF] shrink-0" />
                <span>1. Information We Collect</span>
              </h2>
              <p>
                When you submit a quote brief, contact inquiry, or production order with Ikoniz Limited, we collect only the contact and project details necessary to scope, process, and deliver your post-production work—such as your name, email address, phone number, company name, service selection, and reference file links.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#207BFF] shrink-0" />
                <span>2. Client Asset Confidentiality &amp; NDA Protection</span>
              </h2>
              <p>
                All RAW photographs, PSD/TIFF master files, brand lookbooks, and unreleased campaign imagery shared with our studio are treated as strictly confidential. Access is restricted solely to assigned retouching artists and quality assurance leads working on your batch.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#207BFF] shrink-0" />
                <span>3. Data Retention &amp; Deletion</span>
              </h2>
              <p>
                Completed project deliverables are retained for a limited grace period to support revisions or re-downloads unless an immediate purge is requested. You may request permanent deletion of your project files or contact records at any time by writing to our studio desk.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#207BFF] shrink-0" />
                <span>4. Contact Information</span>
              </h2>
              <p>
                For privacy inquiries, NDA execution, or data removal requests, please contact us at{' '}
                <a href="mailto:info@ikoniz.com" className="text-[#207BFF] font-semibold hover:underline">
                  info@ikoniz.com
                </a>{' '}
                or visit our{' '}
                <Link href="/contact-us" className="text-[#207BFF] font-semibold hover:underline">
                  Contact page
                </Link>
                .
              </p>
            </section>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
