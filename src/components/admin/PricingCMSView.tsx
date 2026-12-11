'use client';

import React, { useState, useMemo } from 'react';
import {
  Tag,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Sparkles,
  Loader2,
  X,
  Check,
  Star,
} from 'lucide-react';
import { SerializedPricingPackage } from '@/lib/pricing';
import {
  getActiveSortedServices,
  matchesPricingServiceFilter,
  resolveInitialPricingServiceForm,
  resolvePricingServiceSelection,
} from '@/lib/pricing-service';
import { SerializedService } from '@/lib/cms';

interface PricingCMSViewProps {
  packages: SerializedPricingPackage[];
  services: SerializedService[];
  loading: boolean;
  loadingServices?: boolean;
  onRefresh: () => void;
  onSave: (pkg: Partial<SerializedPricingPackage>, id?: string) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
  onToggleActive: (pkg: SerializedPricingPackage) => Promise<void>;
  onTogglePopular: (pkg: SerializedPricingPackage) => Promise<void>;
  onToggleFeatured: (pkg: SerializedPricingPackage) => Promise<void>;
}

export default function PricingCMSView({
  packages,
  services,
  loading,
  loadingServices = false,
  onRefresh,
  onSave,
  onDelete,
  onToggleActive,
  onTogglePopular,
  onToggleFeatured,
}: PricingCMSViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SerializedPricingPackage | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SerializedPricingPackage | null>(null);
  const [search, setSearch] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [featureInput, setFeatureInput] = useState('');

  const activeServices = useMemo(() => getActiveSortedServices(services), [services]);

  // Form state
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    pricePrefix: 'Starting at',
    price: '$0.99',
    billingType: 'per image',
    customPriceLabel: 'From $0.99 / image',
    features: [] as string[],
    isPopular: false,
    isFeatured: true,
    isActive: true,
    order: 1,
    ctaText: 'Start with 3 Free Images',
    ctaLink: 'quote-modal',
    serviceId: '',
    serviceSlug: 'all',
    serviceTitle: 'All Services',
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setForm({
      name: '',
      slug: '',
      description: '',
      pricePrefix: 'Starting at',
      price: '$0.99',
      billingType: 'per image',
      customPriceLabel: 'From $0.99 / image',
      features: [
        '100% Hand-Drawn Pen Tool Vectors',
        'Transparent & Pure White PNG Export',
        '24 Hours Standard Turnaround',
        'Unlimited Revisions Included',
      ],
      isPopular: false,
      isFeatured: true,
      isActive: true,
      order: packages.length + 1,
      ctaText: 'Start with 3 Free Images',
      ctaLink: 'quote-modal',
      serviceId: '',
      serviceSlug: 'all',
      serviceTitle: 'All Services',
    });
    setFeatureInput('');
    setModalOpen(true);
  };

  const handleOpenEdit = (pkg: SerializedPricingPackage) => {
    setEditingItem(pkg);
    const resolvedService = resolveInitialPricingServiceForm(pkg, services);
    setForm({
      name: pkg.name,
      slug: pkg.slug,
      description: pkg.description,
      pricePrefix: pkg.pricePrefix || '',
      price: pkg.price,
      billingType: pkg.billingType,
      customPriceLabel: pkg.customPriceLabel || '',
      features: pkg.features || [],
      isPopular: pkg.isPopular,
      isFeatured: pkg.isFeatured,
      isActive: pkg.isActive,
      order: pkg.order,
      ctaText: pkg.ctaText,
      ctaLink: pkg.ctaLink,
      serviceId: resolvedService.serviceId,
      serviceSlug: resolvedService.serviceSlug,
      serviceTitle: resolvedService.serviceTitle,
    });
    setFeatureInput('');
    setModalOpen(true);
  };

  const handleAddFeature = () => {
    if (featureInput.trim()) {
      setForm((prev) => ({
        ...prev,
        features: [...prev.features, featureInput.trim()],
      }));
      setFeatureInput('');
    }
  };

  const handleRemoveFeature = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== idx),
    }));
  };

  const handleServiceSelect = (selectedValue: string) => {
    setForm((prev) => ({
      ...prev,
      ...resolvePricingServiceSelection(selectedValue, services, prev),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const success = await onSave(form, editingItem?._id);
      if (success) {
        setModalOpen(false);
      }
    } finally {
      setSaving(false);
    }
  };

  // Filter packages
  const filteredPackages = packages.filter((pkg) => {
    const matchesSearch =
      pkg.name.toLowerCase().includes(search.toLowerCase()) ||
      pkg.description.toLowerCase().includes(search.toLowerCase()) ||
      pkg.price.toLowerCase().includes(search.toLowerCase()) ||
      (pkg.serviceTitle && pkg.serviceTitle.toLowerCase().includes(search.toLowerCase()));

    const matchesService = matchesPricingServiceFilter(pkg, serviceFilter, activeServices);

    return matchesSearch && matchesService;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Tag className="w-5 h-5 text-sky-600" />
            <span>Pricing Packages</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Add and manage the pricing options shown on your website.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onRefresh}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-md shadow-sky-600/20 transition-all hover:scale-105"
          >
            <Plus className="w-4 h-4" />
            <span>Add Package</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by package, price or service"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-500 shrink-0">Service:</span>
            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
            >
              <option value="all">
                {loadingServices && activeServices.length === 0 ? 'Loading services...' : 'All Services'}
              </option>
              {activeServices.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Packages Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        {loading && packages.length === 0 ? (
          <div className="p-16 flex items-center justify-center gap-3 text-sm text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
            <span>Loading pricing packages...</span>
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="p-16 text-center">
            <Tag className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">No Packages Found</h3>
            <p className="text-xs text-slate-500 mt-1">
              Click &quot;Add Package&quot; to create your first pricing tier.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[720px] w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase tracking-wider text-[10px] font-bold">
                  <th className="py-3 px-4 w-12 text-center">Order</th>
                  <th className="py-3 px-4">Package Name & Service</th>
                  <th className="py-3 px-4">Rate & Billing</th>
                  <th className="py-3 px-4">Features Included</th>
                  <th className="py-3 px-4 w-28 text-center">Popular</th>
                  <th className="py-3 px-4 w-28 text-center">Featured</th>
                  <th className="py-3 px-4 w-28 text-center">Status</th>
                  <th className="py-3 px-4 w-24 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredPackages.map((pkg) => (
                  <tr
                    key={pkg._id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-850/40 transition-colors"
                  >
                    {/* Order */}
                    <td className="py-4 px-4 text-center font-bold text-slate-500">
                      {pkg.order}
                    </td>

                    {/* Name & Service */}
                    <td className="py-4 px-4">
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                          {pkg.name}
                        </h4>
                        <p className="text-[11px] text-slate-500 line-clamp-1 max-w-xs mt-0.5">
                          {pkg.description}
                        </p>
                        <span className="inline-block mt-1 text-[10px] font-semibold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded-full border border-sky-200 dark:border-sky-850">
                          {pkg.serviceTitle || 'All Services'}
                        </span>
                      </div>
                    </td>

                    {/* Rate & Billing */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div>
                        <div className="flex items-baseline gap-1">
                          {pkg.pricePrefix && (
                            <span className="text-[10px] text-slate-400 font-semibold">{pkg.pricePrefix}</span>
                          )}
                          <span className="text-base font-black text-sky-600 dark:text-sky-400">
                            {pkg.price}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            /{pkg.billingType.replace(/^\//, '')}
                          </span>
                        </div>
                        {pkg.customPriceLabel && (
                          <span className="text-[10px] text-slate-400 block mt-0.5 font-medium">
                            {pkg.customPriceLabel}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Features Count */}
                    <td className="py-4 px-4">
                      <div className="text-slate-600 dark:text-slate-300">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {pkg.features.length} deliverables
                        </span>
                        <p className="text-[11px] text-slate-500 line-clamp-1">
                          {pkg.features.slice(0, 2).join(' • ')}
                        </p>
                      </div>
                    </td>

                    {/* Popular Toggle */}
                    <td className="py-4 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => onTogglePopular(pkg)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${pkg.isPopular
                          ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600'
                          }`}
                        title="Toggle Most Popular badge"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>{pkg.isPopular ? 'Popular' : 'Standard'}</span>
                      </button>
                    </td>

                    {/* Featured Toggle */}
                    <td className="py-4 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleFeatured(pkg)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${pkg.isFeatured
                          ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600'
                          }`}
                        title="Toggle Featured display"
                      >
                        <Star className="w-3 h-3" />
                        <span>{pkg.isFeatured ? 'Featured' : 'Normal'}</span>
                      </button>
                    </td>

                    {/* Active Toggle */}
                    <td className="py-4 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleActive(pkg)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${pkg.isActive
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                          }`}
                      >
                        {pkg.isActive ? (
                          <>
                            <Eye className="w-3 h-3" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3" />
                            <span>Draft</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(pkg)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors"
                          title="Edit Package"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(pkg)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                          title="Delete Package"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* MODAL: ADD / EDIT PACKAGE */}
      {/* ========================================================= */}
      {modalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full max-h-[calc(100dvh-2rem)] overflow-y-auto no-scrollbar p-4 space-y-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-sky-600" />
                <span>{editingItem ? 'Edit Package' : 'Add Package'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs text-slate-500">Fields marked * are required. Other fields are optional.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Package Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Starter Sprint & Brand"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Service (optional)
                  </label>
                  <select
                    value={form.serviceId || (form.serviceSlug !== 'all' ? form.serviceSlug : '')}
                    onChange={(e) => handleServiceSelect(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="">
                      {loadingServices && activeServices.length === 0
                        ? 'Loading services...'
                        : 'Select a service (optional)'}
                    </option>
                    {services
                      .filter(
                        (s) =>
                          s.isActive !== false ||
                          s._id === form.serviceId ||
                          (form.serviceSlug !== 'all' && s.slug === form.serviceSlug)
                      )
                      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                      .map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.title}{s.isActive === false ? ' (Inactive)' : ''}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description (optional)
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Target clients, best use cases, or studio volume context..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs leading-relaxed focus:ring-2 focus:ring-sky-500"
                />
              </div>

              {/* Pricing breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Price label (optional)
                  </label>
                  <input
                    type="text"
                    value={form.pricePrefix}
                    onChange={(e) => setForm({ ...form, pricePrefix: e.target.value })}
                    placeholder="Starting at, From, Flat..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Rate / Price *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="$0.49, $1.99, Custom..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-black text-sky-600"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Charged per (optional)
                  </label>
                  <input
                    type="text"
                    value={form.billingType}
                    onChange={(e) => setForm({ ...form, billingType: e.target.value })}
                    placeholder="per image, per batch, quote..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Extra price note (optional)
                </label>
                <input
                  type="text"
                  value={form.customPriceLabel}
                  onChange={(e) => setForm({ ...form, customPriceLabel: e.target.value })}
                  placeholder="e.g. From $0.49 / image or Volume Tier Discount"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:ring-2 focus:ring-sky-500"
                />
              </div>

              {/* CTA Customization */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Button text (optional)
                  </label>
                  <input
                    type="text"
                    value={form.ctaText}
                    onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                    placeholder="e.g. Start with 3 Free Images"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Button link (optional)
                  </label>
                  <input
                    type="text"
                    value={form.ctaLink}
                    onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
                    placeholder="Example: /contact-us"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">Enter a page link, or use quote-modal to open the quote form.</p>
                </div>
              </div>

              {/* Features List Manager */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Features (optional)
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddFeature();
                      }
                    }}
                    placeholder="e.g. 100% Hand-drawn pen tool paths, 24h delivery..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddFeature}
                    className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs"
                  >
                    Add
                  </button>
                </div>

                <div className="space-y-1.5 max-h-36 overflow-y-auto no-scrollbar pr-1">
                  {form.features.map((feat, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
                    >
                      <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        {feat}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(idx)}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status & Options Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  <input
                    type="checkbox"
                    checked={form.isPopular}
                    onChange={(e) => setForm({ ...form, isPopular: e.target.checked })}
                    className="w-4 h-4 rounded text-sky-600 focus:ring-sky-500 border-slate-300"
                  />
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    Mark as popular
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="w-4 h-4 rounded text-sky-600 focus:ring-sky-500 border-slate-300"
                  />
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    Highlight package
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="w-4 h-4 rounded text-sky-600 focus:ring-sky-500 border-slate-300"
                  />
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    Show on website
                  </span>
                </label>
              </div>

              {/* Order input */}
              <div className="w-32">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Display order (optional)
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: parseInt(e.target.value, 10) || 1 })}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-bold"
                />
              </div>

              {/* Submit / Cancel Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-md shadow-sky-600/20 flex items-center gap-2 disabled:opacity-50"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingItem ? 'Update Package' : 'Create Package'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* DELETE CONFIRMATION DIALOG */}
      {/* ========================================================= */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-sm w-full p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 mx-auto flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Delete Pricing Package?
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to delete{' '}
                <strong className="text-slate-800 dark:text-slate-200">{deleteTarget.name}</strong>?
                This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = deleteTarget._id;
                  setDeleteTarget(null);
                  await onDelete(id);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md shadow-red-600/20"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
