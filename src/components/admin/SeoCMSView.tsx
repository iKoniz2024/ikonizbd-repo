'use client';

import React, { useState } from 'react';
import {
  Globe,
  Search,
  Share2,
  Code2,
  FileText,
  Save,
  Loader2,
  Check,
  AlertCircle,
  ExternalLink,
  ShieldAlert,
  Image as ImageIcon,
  Copy,
  Plus,
  X,
  Sliders,
  CheckCircle2,
} from 'lucide-react';
import type {
  SeoSettings,
  PageSeoConfig,
  DefaultSeoConfig,
  RobotsConfig,
  StructuredDataConfig,
} from '@/lib/seo';

interface SeoCMSViewProps {
  initialSettings: SeoSettings;
  loading: boolean;
  onSave: (settings: SeoSettings) => Promise<boolean>;
  onOpenMediaPicker?: (onSelect: (url: string) => void) => void;
}

type SeoSubTab = 'pages' | 'previews' | 'defaults' | 'structuredData' | 'sitemapRobots';

export function SeoCMSView({
  initialSettings,
  loading,
  onSave,
  onOpenMediaPicker,
}: SeoCMSViewProps) {
  const [settings, setSettings] = useState<SeoSettings>(initialSettings);
  const [activeSubTab, setActiveSubTab] = useState<SeoSubTab>('pages');
  const [selectedPagePath, setSelectedPagePath] = useState<string>('/');
  const [keywordInput, setKeywordInput] = useState('');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [copiedJson, setCopiedJson] = useState(false);
  const [saving, setSaving] = useState(false);

  // Helper getters for current page
  const currentPage: PageSeoConfig =
    settings.pages[selectedPagePath] || {
      path: selectedPagePath,
      pageName: selectedPagePath,
      title: settings.defaultSeo.defaultTitle,
      description: settings.defaultSeo.defaultDescription,
      canonicalUrl: `${settings.defaultSeo.siteUrl}${selectedPagePath === '/' ? '' : selectedPagePath}`,
      keywords: settings.defaultSeo.defaultKeywords,
      ogTitle: settings.defaultSeo.defaultTitle,
      ogDescription: settings.defaultSeo.defaultDescription,
      ogImage: settings.defaultSeo.defaultOgImage,
      twitterTitle: settings.defaultSeo.defaultTitle,
      twitterDescription: settings.defaultSeo.defaultDescription,
      twitterImage: settings.defaultSeo.defaultOgImage,
      twitterCard: 'summary_large_image',
      noIndex: false,
      noFollow: false,
      changeFrequency: 'weekly',
      priority: 0.8,
    };

  const updateCurrentPage = (updates: Partial<PageSeoConfig>) => {
    setSettings((prev) => ({
      ...prev,
      pages: {
        ...prev.pages,
        [selectedPagePath]: {
          ...currentPage,
          ...updates,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
  };

  const updateDefaultSeo = (updates: Partial<DefaultSeoConfig>) => {
    setSettings((prev) => ({
      ...prev,
      defaultSeo: {
        ...prev.defaultSeo,
        ...updates,
      },
    }));
  };

  const updateRobots = (updates: Partial<RobotsConfig>) => {
    setSettings((prev) => ({
      ...prev,
      robots: {
        ...prev.robots,
        ...updates,
      },
    }));
  };

  const updateOrgData = (updates: Partial<StructuredDataConfig['organization']>) => {
    setSettings((prev) => ({
      ...prev,
      structuredData: {
        organization: {
          ...prev.structuredData.organization,
          ...updates,
        },
      },
    }));
  };

  const handleAddKeyword = () => {
    const val = keywordInput.trim();
    if (!val) return;
    const existing = currentPage.keywords || [];
    if (!existing.includes(val)) {
      updateCurrentPage({ keywords: [...existing, val] });
    }
    setKeywordInput('');
  };

  const handleRemoveKeyword = (keywordToRemove: string) => {
    const existing = currentPage.keywords || [];
    updateCurrentPage({ keywords: existing.filter((k) => k !== keywordToRemove) });
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      await onSave(settings);
    } finally {
      setSaving(false);
    }
  };

  // Generate live JSON-LD for preview
  const liveJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfessionalService',
        '@id': `${settings.defaultSeo.siteUrl}#organization`,
        name: settings.structuredData.organization.name,
        legalName: settings.structuredData.organization.legalName,
        url: settings.structuredData.organization.url,
        logo: settings.structuredData.organization.logo,
        description: settings.structuredData.organization.description,
        email: settings.structuredData.organization.email,
        telephone: settings.structuredData.organization.telephone,
        address: {
          '@type': 'PostalAddress',
          ...settings.structuredData.organization.address,
        },
        sameAs: settings.structuredData.organization.sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': `${settings.defaultSeo.siteUrl}#website`,
        url: settings.defaultSeo.siteUrl,
        name: settings.defaultSeo.siteName,
        description: settings.defaultSeo.defaultDescription,
        publisher: {
          '@id': `${settings.defaultSeo.siteUrl}#organization`,
        },
      },
    ],
  };

  const copyJsonLd = () => {
    navigator.clipboard.writeText(JSON.stringify(liveJsonLd, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 3000);
  };

  const pageKeys = Object.keys(settings.pages);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
              <Globe className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Search & Social Settings
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Edit how your pages appear in search results and when shared.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          disabled={loading || saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-md shadow-sky-600/20 transition-all disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>

      {/* Subtabs Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('pages')}
          className={`flex min-h-11 items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
            activeSubTab === 'pages'
              ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Page Settings</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('previews')}
          className={`flex min-h-11 items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
            activeSubTab === 'previews'
              ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          <span>Preview</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('defaults')}
          className={`flex min-h-11 items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
            activeSubTab === 'defaults'
              ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Site Defaults</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('structuredData')}
          className={`flex min-h-11 items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
            activeSubTab === 'structuredData'
              ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Business Details</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('sitemapRobots')}
          className={`flex min-h-11 items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
            activeSubTab === 'sitemapRobots'
              ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Search Visibility</span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* 1. PAGE-BY-PAGE METADATA SUBTAB */}
      {/* =================================================================== */}
      {activeSubTab === 'pages' && (
        <div className="space-y-6">
          {/* Page Picker Strip */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              Choose a page:
            </label>
            <div className="flex flex-wrap gap-2">
              {pageKeys.map((pathKey) => {
                const isSelected = selectedPagePath === pathKey;
                const pageConfig = settings.pages[pathKey];
                return (
                  <button
                    key={pathKey}
                    type="button"
                    onClick={() => setSelectedPagePath(pathKey)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-sky-600 text-white shadow-md shadow-sky-600/20'
                        : 'bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span>{pageConfig?.pageName || pathKey}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        isSelected ? 'bg-white/20' : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    >
                      {pathKey}
                    </span>
                    {pageConfig?.noIndex && (
                      <span className="w-2 h-2 rounded-full bg-rose-500" title="noindex active" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Page Editor Form */}
          <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>{currentPage.pageName}</span>
                  <span className="text-xs font-mono font-normal text-sky-600 bg-sky-50 dark:bg-sky-950 px-2 py-0.5 rounded-lg border border-sky-200 dark:border-sky-800">
                    {currentPage.path}
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  Edit the search title, summary, sharing image and search visibility.
                </p>
              </div>

              {/* Indexing status indicator */}
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                    currentPage.noIndex
                      ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900'
                      : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      currentPage.noIndex ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                  />
                  <span>{currentPage.noIndex ? 'Hidden from search' : 'Visible in search'}</span>
                </span>
              </div>
            </div>

            {/* Standard SEO Inputs */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Search title
                  </label>
                  <span
                    className={`text-[11px] font-mono ${
                      (currentPage.title || '').length > 60
                        ? 'text-amber-500 font-bold'
                        : 'text-slate-400'
                    }`}
                  >
                    {(currentPage.title || '').length} / 60 characters
                  </span>
                </div>
                <input
                  type="text"
                  value={currentPage.title || ''}
                  onChange={(e) => updateCurrentPage({ title: e.target.value })}
                  placeholder="e.g. Services & Pricing | Ikoniz Limited"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Search summary
                  </label>
                  <span
                    className={`text-[11px] font-mono ${
                      (currentPage.description || '').length > 160
                        ? 'text-amber-500 font-bold'
                        : 'text-slate-400'
                    }`}
                  >
                    {(currentPage.description || '').length} / 160 characters
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={currentPage.description || ''}
                  onChange={(e) => updateCurrentPage({ description: e.target.value })}
                  placeholder="Concise overview summarizing what the user will find on this page..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Page link
                  </label>
                  <input
                    type="url"
                    value={currentPage.canonicalUrl || ''}
                    onChange={(e) => updateCurrentPage({ canonicalUrl: e.target.value })}
                    placeholder={`https://ikoniz.com${currentPage.path === '/' ? '' : currentPage.path}`}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                    Update frequency and importance
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={currentPage.changeFrequency || 'weekly'}
                      onChange={(e) =>
                        updateCurrentPage({
                          changeFrequency: e.target.value as PageSeoConfig['changeFrequency'],
                        })
                      }
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-medium"
                    >
                      <option value="always">Always</option>
                      <option value="hourly">Hourly</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                    </select>

                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      max="1.0"
                      value={currentPage.priority ?? 0.8}
                      onChange={(e) =>
                        updateCurrentPage({ priority: parseFloat(e.target.value) || 0.8 })
                      }
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* Keywords Tag Manager */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Target Search Keywords
                </label>
                <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  {(currentPage.keywords || []).map((keyword) => (
                    <span
                      key={keyword}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-100 dark:bg-sky-950/80 text-sky-700 dark:text-sky-300 text-xs font-bold"
                    >
                      <span>{keyword}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveKeyword(keyword)}
                        className="hover:text-rose-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  <div className="inline-flex items-center gap-1.5">
                    <input
                      type="text"
                      value={keywordInput}
                      onChange={(e) => setKeywordInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddKeyword();
                        }
                      }}
                      placeholder="Add keyword + Enter..."
                      className="px-2 py-1 text-xs bg-transparent focus:outline-none min-w-[140px]"
                    />
                    <button
                      type="button"
                      onClick={handleAddKeyword}
                      className="p-1 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-sky-600 hover:text-white transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Social Sharing & Open Graph */}
            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-sky-600" />
                <span>Social sharing</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Share title (optional)
                  </label>
                  <input
                    type="text"
                    value={currentPage.ogTitle || ''}
                    onChange={(e) => updateCurrentPage({ ogTitle: e.target.value })}
                    placeholder={currentPage.title || 'Uses the search title if blank'}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Share description (optional)
                  </label>
                  <input
                    type="text"
                    value={currentPage.ogDescription || ''}
                    onChange={(e) => updateCurrentPage({ ogDescription: e.target.value })}
                    placeholder={currentPage.description || 'Uses the search summary if blank'}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                  />
                </div>
              </div>

              {/* Social Image URL with Gallery CMS Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Sharing image (optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={currentPage.ogImage || ''}
                    onChange={(e) =>
                      updateCurrentPage({
                        ogImage: e.target.value,
                        twitterImage: e.target.value,
                      })
                    }
                    placeholder="Paste an image link or choose an image"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                  />
                  {onOpenMediaPicker && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenMediaPicker((selectedUrl) => {
                          updateCurrentPage({
                            ogImage: selectedUrl,
                            twitterImage: selectedUrl,
                          });
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold transition-colors shrink-0"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-sky-600" />
                      <span>Choose image</span>
                    </button>
                  )}
                  {currentPage.ogImage && (
                    <button
                      type="button"
                      onClick={() => updateCurrentPage({ ogImage: '', twitterImage: '' })}
                      title="Remove page social image"
                      className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/40"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {/* Robots Directives */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 mb-2">
                  Search visibility
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentPage.noIndex === true}
                      onChange={(e) => updateCurrentPage({ noIndex: e.target.checked })}
                      className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">
                        Hide this page from search results
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Prevents search engines from indexing and displaying this page in search results.
                      </span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentPage.noFollow === true}
                      onChange={(e) => updateCurrentPage({ noFollow: e.target.checked })}
                      className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">
                        Don&apos;t follow links from this page
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Instructs search engine crawlers not to follow outbound links on this page.
                      </span>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 2. SERP & SOCIAL PREVIEWS SUBTAB */}
      {/* =================================================================== */}
      {activeSubTab === 'previews' && (
        <div className="space-y-6">
          {/* Page Selector for Preview */}
          <div className="flex items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Previewing Page:</span>
              <select
                value={selectedPagePath}
                onChange={(e) => setSelectedPagePath(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-bold"
              >
                {pageKeys.map((k) => (
                  <option key={k} value={k}>
                    {settings.pages[k]?.pageName || k} ({k})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  previewDevice === 'desktop'
                    ? 'bg-white dark:bg-slate-900 text-sky-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  previewDevice === 'mobile'
                    ? 'bg-white dark:bg-slate-900 text-sky-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Mobile
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Google Search Result Preview */}
            <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Search className="w-4 h-4 text-sky-600" />
                  <span>Search result preview</span>
                </h4>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                  {previewDevice === 'desktop' ? 'Desktop Snippet' : 'Mobile Snippet'}
                </span>
              </div>

              {/* Realistic Google Search Card */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-sans space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <span className="w-5 h-5 rounded-full bg-sky-500 flex items-center justify-center text-[10px] text-white font-bold">
                    I
                  </span>
                  <div>
                    <span className="font-medium text-slate-800 dark:text-slate-200 block text-[11px] leading-tight">
                      {settings.defaultSeo.siteName}
                    </span>
                    <span className="text-[10px] text-slate-400 block leading-tight font-mono">
                      {settings.defaultSeo.siteUrl}
                      {currentPage.path === '/' ? '' : ` › ${currentPage.pageName.toLowerCase()}`}
                    </span>
                  </div>
                </div>

                <h3 className="text-base text-blue-600 dark:text-blue-400 font-medium hover:underline cursor-pointer pt-1 line-clamp-1">
                  {currentPage.title || settings.defaultSeo.defaultTitle}
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {currentPage.description || settings.defaultSeo.defaultDescription}
                </p>
              </div>
            </div>

            {/* Social Share OG Preview (Facebook / LinkedIn) */}
            <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Share2 className="w-4 h-4 text-indigo-600" />
                <span>Facebook & LinkedIn Social Share Card</span>
              </h4>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-950 font-sans shadow-sm">
                <div className="w-full h-44 bg-slate-200 dark:bg-slate-800 relative overflow-hidden flex items-center justify-center">
                  {currentPage.ogImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentPage.ogImage}
                      alt="OG Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-4 text-slate-400">
                      <ImageIcon className="w-8 h-8 mx-auto mb-1 opacity-50" />
                      <span className="text-xs font-medium">No sharing image selected</span>
                    </div>
                  )}
                </div>

                <div className="p-3.5 space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                    {settings.defaultSeo.siteUrl.replace(/^https?:\/\//, '')}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                    {currentPage.ogTitle || currentPage.title || settings.defaultSeo.defaultTitle}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {currentPage.ogDescription ||
                      currentPage.description ||
                      settings.defaultSeo.defaultDescription}
                  </p>
                </div>
              </div>
            </div>

            {/* Twitter / X Summary Large Image Card */}
            <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 lg:col-span-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <span className="font-bold text-slate-900 dark:text-white">𝕏</span>
                <span>Twitter / X Card Preview (Large Image Summary)</span>
              </h4>

              <div className="max-w-xl mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-black font-sans shadow-sm">
                <div className="w-full h-52 bg-slate-200 dark:bg-slate-900 relative overflow-hidden flex items-center justify-center">
                  {currentPage.twitterImage || currentPage.ogImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentPage.twitterImage || currentPage.ogImage}
                      alt="Twitter Card"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-4 text-slate-400">
                      <ImageIcon className="w-8 h-8 mx-auto mb-1 opacity-50" />
                      <span className="text-xs">No Twitter Card Image</span>
                    </div>
                  )}
                </div>

                <div className="p-3.5 space-y-1 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] text-slate-400 block font-mono">
                    {settings.defaultSeo.siteUrl.replace(/^https?:\/\//, '')}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                    {currentPage.twitterTitle ||
                      currentPage.title ||
                      settings.defaultSeo.defaultTitle}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {currentPage.twitterDescription ||
                      currentPage.description ||
                      settings.defaultSeo.defaultDescription}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 3. GLOBAL DEFAULTS & FALLBACKS SUBTAB */}
      {/* =================================================================== */}
      {activeSubTab === 'defaults' && (
        <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Default site settings
            </h3>
            <p className="text-xs text-slate-500">
              These settings are used when a page has no custom search details.
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Website name
                </label>
                <input
                  type="text"
                  value={settings.defaultSeo.siteName}
                  onChange={(e) => updateDefaultSeo({ siteName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Website link
                </label>
                <input
                  type="url"
                  value={settings.defaultSeo.siteUrl}
                  onChange={(e) => updateDefaultSeo({ siteUrl: e.target.value })}
                  placeholder="https://ikoniz.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Search title format
              </label>
              <input
                type="text"
                value={settings.defaultSeo.titleTemplate}
                onChange={(e) => updateDefaultSeo({ titleTemplate: e.target.value })}
                placeholder="%s | Ikoniz Limited"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-mono"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Use %s where the page title should appear.
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Default search title
              </label>
              <input
                type="text"
                value={settings.defaultSeo.defaultTitle}
                onChange={(e) => updateDefaultSeo({ defaultTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Default search summary
              </label>
              <textarea
                rows={3}
                value={settings.defaultSeo.defaultDescription}
                onChange={(e) => updateDefaultSeo({ defaultDescription: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-medium"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Default sharing image (optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={settings.defaultSeo.defaultOgImage || ''}
                    onChange={(e) => updateDefaultSeo({ defaultOgImage: e.target.value })}
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                  />
                  {onOpenMediaPicker && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenMediaPicker((url) => updateDefaultSeo({ defaultOgImage: url }))
                      }
                      className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold"
                    >
                      <ImageIcon className="w-4 h-4 text-sky-600" />
                    </button>
                  )}
                  {settings.defaultSeo.defaultOgImage && (
                    <button
                      type="button"
                      onClick={() => updateDefaultSeo({ defaultOgImage: '' })}
                      title="Remove default social image"
                      className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/40"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Social account name (optional)
                </label>
                <input
                  type="text"
                  value={settings.defaultSeo.twitterHandle || ''}
                  onChange={(e) => updateDefaultSeo({ twitterHandle: e.target.value })}
                  placeholder="@ikonizlimited"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <label className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.defaultSeo.defaultRobots.index}
                  onChange={(e) =>
                    updateDefaultSeo({
                      defaultRobots: {
                        ...settings.defaultSeo.defaultRobots,
                        index: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 rounded text-sky-600 focus:ring-sky-500"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    Show this website in search
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Turn this off to hide the whole website from search results.
                  </span>
                </div>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 4. STRUCTURED DATA (JSON-LD) SUBTAB */}
      {/* =================================================================== */}
      {activeSubTab === 'structuredData' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Business details
              </h3>
              <p className="text-xs text-slate-500">
                Search engines use these details to identify your business.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Business name
                </label>
                <input
                  type="text"
                  value={settings.structuredData.organization.name}
                  onChange={(e) => updateOrgData({ name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Legal business name
                </label>
                <input
                  type="text"
                  value={settings.structuredData.organization.legalName}
                  onChange={(e) => updateOrgData({ legalName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Business email
                </label>
                <input
                  type="email"
                  value={settings.structuredData.organization.email}
                  onChange={(e) => updateOrgData({ email: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Phone number
                </label>
                <input
                  type="text"
                  value={settings.structuredData.organization.telephone}
                  onChange={(e) => updateOrgData({ telephone: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                />
              </div>
            </div>

            {/* Address */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3">
                Business address
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-3">
                  <span className="text-[11px] text-slate-400 block mb-1">Street Address</span>
                  <input
                    type="text"
                    value={settings.structuredData.organization.address.streetAddress}
                    onChange={(e) =>
                      updateOrgData({
                        address: {
                          ...settings.structuredData.organization.address,
                          streetAddress: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border bg-slate-50 dark:bg-slate-950 text-xs"
                  />
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">City</span>
                  <input
                    type="text"
                    value={settings.structuredData.organization.address.addressLocality}
                    onChange={(e) =>
                      updateOrgData({
                        address: {
                          ...settings.structuredData.organization.address,
                          addressLocality: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border bg-slate-50 dark:bg-slate-950 text-xs"
                  />
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">State / Region</span>
                  <input
                    type="text"
                    value={settings.structuredData.organization.address.addressRegion}
                    onChange={(e) =>
                      updateOrgData({
                        address: {
                          ...settings.structuredData.organization.address,
                          addressRegion: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border bg-slate-50 dark:bg-slate-950 text-xs"
                  />
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">Postal Code</span>
                  <input
                    type="text"
                    value={settings.structuredData.organization.address.postalCode}
                    onChange={(e) =>
                      updateOrgData({
                        address: {
                          ...settings.structuredData.organization.address,
                          postalCode: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Live JSON-LD Code Inspector */}
          <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-emerald-500" />
                <span>Technical preview</span>
              </h4>
              <button
                type="button"
                onClick={copyJsonLd}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold transition-colors"
              >
                {copiedJson ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy preview</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 rounded-2xl bg-slate-950 text-emerald-400 text-xs font-mono overflow-x-auto max-h-72">
              {JSON.stringify(liveJsonLd, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 5. SITEMAP & ROBOTS.TXT SUBTAB */}
      {/* =================================================================== */}
      {activeSubTab === 'sitemapRobots' && (
        <div className="space-y-6">
          {/* Quick Endpoints Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  XML Sitemap Endpoint
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-white font-mono">
                  /sitemap.xml
                </span>
              </div>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 text-xs font-bold hover:bg-sky-100 transition-colors"
              >
                <span>View Live</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Search settings file
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-white font-mono">
                  Search settings
                </span>
              </div>
              <a
                href="/robots.txt"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 text-xs font-bold hover:bg-sky-100 transition-colors"
              >
                <span>View Live</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Included Sitemap Pages Table */}
          <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-sky-600" />
                <span>Pages included in search</span>
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                {pageKeys.filter((k) => !settings.pages[k]?.noIndex).length} pages indexed
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-[680px] w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-mono">
                    <th className="py-2.5 px-3">Page Name</th>
                    <th className="py-2.5 px-3">Page link</th>
                    <th className="py-2.5 px-3">Update frequency</th>
                    <th className="py-2.5 px-3">Importance</th>
                    <th className="py-2.5 px-3">Search visibility</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {pageKeys.map((k) => {
                    const p = settings.pages[k];
                    return (
                      <tr key={k} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200">
                          {p?.pageName || k}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-sky-600">{k}</td>
                        <td className="py-2.5 px-3 text-slate-500">{p?.changeFrequency || 'weekly'}</td>
                        <td className="py-2.5 px-3 font-mono">{p?.priority ?? 0.8}</td>
                        <td className="py-2.5 px-3">
                          {p?.noIndex ? (
                            <span className="inline-flex items-center gap-1 text-rose-500 font-bold">
                              <AlertCircle className="w-3 h-3" />
                              <span>Excluded (noindex)</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-emerald-500 font-bold">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Included</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Protected / Disallowed Routes in Robots.txt */}
          <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-500" />
              <span>Private pages</span>
            </h3>
            <p className="text-xs text-slate-500">
              These private pages are kept out of search results:
            </p>

            <div className="flex flex-wrap gap-2">
              {(settings.robots.disallowedPaths || ['/admin', '/api']).map((path) => (
                <span
                  key={path}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 font-mono text-xs font-bold"
                >
                  <span>Disallow: {path}</span>
                </span>
              ))}
            </div>

            {/* Custom Robots.txt Rules */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Advanced search rules (optional)
              </label>
              <textarea
                rows={2}
                value={settings.robots.customRules || ''}
                onChange={(e) => updateRobots({ customRules: e.target.value })}
                placeholder="# Optional additional crawler directives, e.g. Crawl-delay: 10"
                className="w-full px-3 py-2 rounded-xl border bg-slate-50 dark:bg-slate-950 text-xs font-mono"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
