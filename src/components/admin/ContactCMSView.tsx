'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  PhoneCall,
  Mail,
  MapPin,
  Clock,
  Plus,
  Pencil,
  Trash2,
  Sparkles,
  Loader2,
  X,
  ExternalLink,
  Check,
  Save,
  Building2,
  Share2,
} from 'lucide-react';
import { SocialIcon } from '@/components/ui/SocialIcons';
import type {
  ContactSettings,
  SocialLinkItem,
  ContactChannel,
  OfficeLocation,
} from '@/lib/contact';

interface ContactCMSViewProps {
  initialSettings: ContactSettings;
  loading: boolean;
  onSave: (updatedSettings: ContactSettings) => Promise<boolean>;
  onOpenMediaPicker: (onSelect: (url: string) => void, title?: string) => void;
}

const COMMON_PLATFORMS = [
  'LinkedIn',
  'Facebook',
  'Instagram',
  'Twitter / X',
  'X',
  'WhatsApp',
  'YouTube',
  'Pinterest',
  'Behance',
  'Dribbble',
  'Website',
];

export function ContactCMSView({
  initialSettings,
  loading,
  onSave,
  onOpenMediaPicker,
}: ContactCMSViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'general' | 'offices' | 'channels' | 'social'>('general');

  // General fields
  const [companyName, setCompanyName] = useState(initialSettings.companyName);
  const [tagline, setTagline] = useState(initialSettings.tagline);
  const [shortDescription, setShortDescription] = useState(initialSettings.shortDescription);
  const [pageTitle, setPageTitle] = useState(initialSettings.pageTitle);
  const [pageBadge, setPageBadge] = useState(initialSettings.pageBadge);
  const [pageDescription, setPageDescription] = useState(initialSettings.pageDescription);
  const [primaryEmail, setPrimaryEmail] = useState(initialSettings.primaryEmail);
  const [primaryPhone, setPrimaryPhone] = useState(initialSettings.primaryPhone);
  const [primaryWhatsapp, setPrimaryWhatsapp] = useState(initialSettings.primaryWhatsapp);
  const [businessHours, setBusinessHours] = useState(initialSettings.businessHours);
  const [companyLogo, setCompanyLogo] = useState(initialSettings.companyLogo ?? '');
  const [favicon, setFavicon] = useState(initialSettings.favicon);
  const [address, setAddress] = useState(initialSettings.address);
  const [city, setCity] = useState(initialSettings.city);
  const [country, setCountry] = useState(initialSettings.country);
  const [mapLink, setMapLink] = useState(initialSettings.mapLink);
  const [mapEmbedUrl, setMapEmbedUrl] = useState(initialSettings.mapEmbedUrl ?? '');

  // Arrays
  const [offices, setOffices] = useState<OfficeLocation[]>(initialSettings.offices || []);
  const [channels, setChannels] = useState<ContactChannel[]>(initialSettings.channels || []);
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>(initialSettings.socialLinks || []);
  const primaryWhatsappChannelId = initialSettings.channels.find(
    (channel) => channel.type === 'whatsapp' && channel.value === initialSettings.primaryWhatsapp
  )?.id;

  // Save states
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  const handlePrimaryWhatsappChange = (value: string) => {
    setPrimaryWhatsapp(value);
    if (!primaryWhatsappChannelId) return;

    setChannels((current) =>
      current.map((channel) =>
        channel.id === primaryWhatsappChannelId
          ? {
              ...channel,
              value: value.trim() ? value : initialSettings.primaryWhatsapp,
              isActive: Boolean(value.trim()),
            }
          : channel
      )
    );
  };

  // Office Modal
  const [officeModalOpen, setOfficeModalOpen] = useState(false);
  const [editingOffice, setEditingOffice] = useState<OfficeLocation | null>(null);
  const [officeTitle, setOfficeTitle] = useState('');
  const [officeAddress, setOfficeAddress] = useState('');
  const [officeHours, setOfficeHours] = useState('');
  const [officePhone, setOfficePhone] = useState('');
  const [officeEmail, setOfficeEmail] = useState('');
  const [officeActive, setOfficeActive] = useState(true);
  const [officeOrder, setOfficeOrder] = useState<number>(1);

  // Channel Modal
  const [channelModalOpen, setChannelModalOpen] = useState(false);
  const [editingChannel, setEditingChannel] = useState<ContactChannel | null>(null);
  const [channelType, setChannelType] = useState<'email' | 'phone' | 'whatsapp'>('email');
  const [channelLabel, setChannelLabel] = useState('');
  const [channelValue, setChannelValue] = useState('');
  const [channelIsPrimary, setChannelIsPrimary] = useState(false);
  const [channelActive, setChannelActive] = useState(true);
  const [channelOrder, setChannelOrder] = useState<number>(1);

  // Social Modal
  const [socialModalOpen, setSocialModalOpen] = useState(false);
  const [editingSocial, setEditingSocial] = useState<SocialLinkItem | null>(null);
  const [socialPlatform, setSocialPlatform] = useState('LinkedIn');
  const [customPlatform, setCustomPlatform] = useState('');
  const [socialUrl, setSocialUrl] = useState('');
  const [socialActive, setSocialActive] = useState(true);
  const [socialOrder, setSocialOrder] = useState<number>(1);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'office' | 'channel' | 'social';
    id: string;
    title: string;
  } | null>(null);

  // Save full settings
  const handleSaveAll = async () => {
    setSaving(true);
    setSaveSuccess(false);
    setFormError('');

    const payload: ContactSettings = {
      companyName: companyName.trim(),
      tagline: tagline.trim(),
      shortDescription: shortDescription.trim(),
      pageTitle: pageTitle.trim(),
      pageBadge: pageBadge.trim(),
      pageDescription: pageDescription.trim(),
      primaryEmail: primaryEmail.trim(),
      primaryPhone: primaryPhone.trim(),
      primaryWhatsapp: primaryWhatsapp.trim(),
      businessHours: businessHours.trim(),
      companyLogo: companyLogo.trim(),
      favicon: favicon.trim(),
      address: address.trim(),
      city: city.trim(),
      country: country.trim(),
      mapLink: mapLink.trim(),
      mapEmbedUrl: mapEmbedUrl.trim(),
      offices,
      channels,
      socialLinks,
    };

    const success = await onSave(payload);
    setSaving(false);
    if (success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } else {
      setFormError('Failed to save profile settings. Please review required fields.');
    }
  };

  // Office actions
  const openCreateOfficeModal = () => {
    setEditingOffice(null);
    setOfficeTitle('');
    setOfficeAddress('');
    setOfficeHours('Mon - Fri: 9:00 AM - 6:00 PM');
    setOfficePhone('');
    setOfficeEmail('');
    setOfficeActive(true);
    setOfficeOrder(offices.length + 1);
    setOfficeModalOpen(true);
  };

  const openEditOfficeModal = (off: OfficeLocation) => {
    setEditingOffice(off);
    setOfficeTitle(off.title);
    setOfficeAddress(off.address);
    setOfficeHours(off.businessHours || '');
    setOfficePhone(off.phone || '');
    setOfficeEmail(off.email || '');
    setOfficeActive(off.isActive !== false);
    setOfficeOrder(off.order ?? 1);
    setOfficeModalOpen(true);
  };

  const handleSaveOfficeModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!officeTitle.trim() || !officeAddress.trim()) return;

    const newOff: OfficeLocation = {
      id: editingOffice ? editingOffice.id : `off_${Date.now()}`,
      title: officeTitle.trim(),
      address: officeAddress.trim(),
      businessHours: officeHours.trim(),
      phone: officePhone.trim(),
      email: officeEmail.trim(),
      isActive: officeActive,
      order: Number(officeOrder) || 1,
    };

    if (editingOffice) {
      setOffices((prev) => prev.map((o) => (o.id === editingOffice.id ? newOff : o)));
    } else {
      setOffices((prev) => [...prev, newOff]);
    }
    setOfficeModalOpen(false);
  };

  // Channel actions
  const openCreateChannelModal = () => {
    setEditingChannel(null);
    setChannelType('email');
    setChannelLabel('');
    setChannelValue('');
    setChannelIsPrimary(false);
    setChannelActive(true);
    setChannelOrder(channels.length + 1);
    setChannelModalOpen(true);
  };

  const openEditChannelModal = (ch: ContactChannel) => {
    setEditingChannel(ch);
    setChannelType(ch.type);
    setChannelLabel(ch.label);
    setChannelValue(ch.value);
    setChannelIsPrimary(Boolean(ch.isPrimary));
    setChannelActive(ch.isActive !== false);
    setChannelOrder(ch.order ?? 1);
    setChannelModalOpen(true);
  };

  const handleSaveChannelModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelLabel.trim() || !channelValue.trim()) return;

    const newCh: ContactChannel = {
      id: editingChannel ? editingChannel.id : `ch_${Date.now()}`,
      type: channelType,
      label: channelLabel.trim(),
      value: channelValue.trim(),
      isPrimary: channelIsPrimary,
      isActive: channelActive,
      order: Number(channelOrder) || 1,
    };

    if (editingChannel) {
      setChannels((prev) => prev.map((c) => (c.id === editingChannel.id ? newCh : c)));
    } else {
      setChannels((prev) => [...prev, newCh]);
    }
    setChannelModalOpen(false);
  };

  // Social actions
  const openCreateSocialModal = () => {
    setEditingSocial(null);
    setSocialPlatform('LinkedIn');
    setCustomPlatform('');
    setSocialUrl('');
    setSocialActive(true);
    setSocialOrder(socialLinks.length + 1);
    setSocialModalOpen(true);
  };

  const openEditSocialModal = (soc: SocialLinkItem) => {
    setEditingSocial(soc);
    if (COMMON_PLATFORMS.includes(soc.platform)) {
      setSocialPlatform(soc.platform);
      setCustomPlatform('');
    } else {
      setSocialPlatform('Custom');
      setCustomPlatform(soc.platform);
    }
    setSocialUrl(soc.url);
    setSocialActive(soc.isActive !== false);
    setSocialOrder(soc.order ?? 1);
    setSocialModalOpen(true);
  };

  const handleSaveSocialModal = (e: React.FormEvent) => {
    e.preventDefault();
    const finalPlatform = socialPlatform === 'Custom' ? customPlatform.trim() : socialPlatform;
    if (!finalPlatform || !socialUrl.trim()) return;

    const newSoc: SocialLinkItem = {
      id: editingSocial ? editingSocial.id : `soc_${Date.now()}`,
      platform: finalPlatform,
      url: socialUrl.trim(),
      icon: finalPlatform,
      isActive: socialActive,
      order: Number(socialOrder) || 1,
    };

    if (editingSocial) {
      setSocialLinks((prev) => prev.map((s) => (s.id === editingSocial.id ? newSoc : s)));
    } else {
      setSocialLinks((prev) => [...prev, newSoc]);
    }
    setSocialModalOpen(false);
  };

  // Confirm delete
  const confirmDeleteTarget = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'office') {
      setOffices((prev) => prev.filter((o) => o.id !== deleteTarget.id));
    } else if (deleteTarget.type === 'channel') {
      setChannels((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    } else if (deleteTarget.type === 'social') {
      setSocialLinks((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400">
              <PhoneCall className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Company Profile
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Edit your company details, contact information and social links.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          disabled={saving || loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-sky-600/20 transition-all hover:scale-105"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving Changes...</span>
            </>
          ) : saveSuccess ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" />
              <span>Settings Saved!</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Profile</span>
            </>
          )}
        </button>
      </div>

      {formError && (
        <div className="p-3 text-xs rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300">
          {formError}
        </div>
      )}

      {/* Sub-Tabs Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveSubTab('general')}
          className={`flex min-h-11 items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeSubTab === 'general'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          <span>Company Profile</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('offices')}
          className={`flex min-h-11 items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeSubTab === 'offices'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Offices</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('channels')}
          className={`flex min-h-11 items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeSubTab === 'channels'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>Contact Methods</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('social')}
          className={`flex min-h-11 items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeSubTab === 'social'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Social Links</span>
        </button>
      </div>

      {/* SUBTAB 1: GENERAL & PAGE META */}
      {activeSubTab === 'general' && (
        <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sky-500" />
            <span>Company Identity</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-3">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Company name *
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Ikoniz Limited"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Tagline (optional)
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="High-End Retouching Studio"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Small label (optional)
              </label>
              <input
                type="text"
                value={pageBadge}
                onChange={(e) => setPageBadge(e.target.value)}
                placeholder="e.g. Get In Touch"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Contact page heading *
              </label>
              <input
                type="text"
                required
                value={pageTitle}
                onChange={(e) => setPageTitle(e.target.value)}
                placeholder="e.g. Contact Ikoniz Limited"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Short company description (optional)
            </label>
            <textarea
              rows={2}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="A short introduction to your company"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Company logo (optional)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={companyLogo}
                onChange={(e) => setCompanyLogo(e.target.value)}
                placeholder="e.g. /favicon.svg or https://example.com/logo.png"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
              />
              <button
                type="button"
                onClick={() => onOpenMediaPicker(setCompanyLogo, 'Choose company logo')}
                className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
              >
                Choose image
              </button>
              {companyLogo && (
                <div className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
                  <Image src={companyLogo} alt="Logo preview" width={80} height={32} unoptimized className="max-h-6 max-w-[80px] object-contain" />
                </div>
              )}
              {companyLogo && (
                <button
                  type="button"
                  onClick={() => setCompanyLogo('')}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                >
                  Remove
                </button>
              )}
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
              This logo is used in the public site header and footer.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Browser icon (optional)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={favicon}
                onChange={(e) => setFavicon(e.target.value)}
                placeholder="/favicon.svg or an image URL"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
              />
              <button
                type="button"
                onClick={() => onOpenMediaPicker(setFavicon, 'Choose browser icon')}
                className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
              >
                Choose image
              </button>
              {favicon && (
                <div className="h-10 w-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
                  <Image src={favicon} alt="Favicon preview" width={24} height={24} unoptimized className="h-6 w-6 object-contain" />
                </div>
              )}
              {favicon && (
                <button
                  type="button"
                  onClick={() => setFavicon('')}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Contact page description (optional)
            </label>
            <textarea
              rows={2}
              value={pageDescription}
              onChange={(e) => setPageDescription(e.target.value)}
              placeholder="Have questions about volume pricing, custom pipelines, or testing a sample batch..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none leading-relaxed"
            />
          </div>

          <h3 className="text-sm font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-100 dark:border-slate-800">
            Contact Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Email *
              </label>
              <input
                type="email"
                required
                value={primaryEmail}
                onChange={(e) => setPrimaryEmail(e.target.value)}
                placeholder="info@ikoniz.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Phone number *
              </label>
              <input
                type="text"
                required
                value={primaryPhone}
                onChange={(e) => setPrimaryPhone(e.target.value)}
                placeholder="+880 1720-547987"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Business hours (optional)
              </label>
              <input
                type="text"
                value={businessHours}
                onChange={(e) => setBusinessHours(e.target.value)}
                placeholder="24/7 Global Production Shifts"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                WhatsApp number (optional)
              </label>
              <input
                type="tel"
                value={primaryWhatsapp}
                onChange={(e) => handlePrimaryWhatsappChange(e.target.value)}
                placeholder="+880 1720-547987"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
              />
              <p className="mt-1 text-[10px] text-slate-500">
                Updates the matching WhatsApp contact channel when one exists.
              </p>
            </div>
          </div>

          <h3 className="text-sm font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-100 dark:border-slate-800">
            Company Address & Location
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2 lg:col-span-4">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Street address (optional)
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street address, area, postal code"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Dhaka"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Country
              </label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Bangladesh"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Google Maps link (optional)
              </label>
              <input
                type="url"
                value={mapLink}
                onChange={(e) => setMapLink(e.target.value)}
                placeholder="https://maps.google.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
              />
            </div>
          </div>

          {/* Google Maps embed URL & live preview */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Map embed link (optional)
            </label>
            <input
              type="url"
              value={mapEmbedUrl}
              onChange={(e) => setMapEmbedUrl(e.target.value)}
              placeholder="https://www.google.com/maps/embed?pb=..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
            />
            <p className="text-[10px] text-slate-400 mt-1">
              Paste the link from Google Maps using Share, then Embed a map. Leave blank to hide the map.
            </p>

            {mapEmbedUrl && (
              <div className="mt-4 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 h-64 bg-slate-100">
                <iframe
                  src={mapEmbedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  title="Google Maps Preview"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: GLOBAL OFFICES */}
      {activeSubTab === 'offices' && (
        <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Offices
              </h3>
              <p className="text-xs text-slate-400">
                These locations appear on the Contact page and in the footer.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateOfficeModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-600 dark:text-sky-400 text-xs font-bold hover:bg-sky-100"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Office</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {offices.map((off) => (
              <div
                key={off.id}
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-850/60 space-y-2 relative group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-sky-600" />
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      {off.title}
                    </h4>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditOfficeModal(off)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-white dark:hover:bg-slate-800"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ type: 'office', id: off.id, title: off.title })}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-white dark:hover:bg-slate-800"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400">{off.address}</p>

                {off.businessHours && (
                  <p className="text-[11px] text-slate-500 flex items-center gap-1 pt-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>{off.businessHours}</span>
                  </p>
                )}

                <div className="pt-2 flex items-center justify-between text-[11px] border-t border-slate-200 dark:border-slate-800">
                  <span className="font-mono text-slate-400">Order: #{off.order}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold ${
                      off.isActive !== false
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {off.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 3: DIRECT CHANNELS */}
      {activeSubTab === 'channels' && (
        <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Contact methods
              </h3>
              <p className="text-xs text-slate-400">
                Add the email addresses and phone numbers visitors can use.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateChannelModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-600 dark:text-sky-400 text-xs font-bold hover:bg-sky-100"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Contact Method</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {channels.map((ch) => (
              <div
                key={ch.id}
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-850/60 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`p-1.5 rounded-lg text-xs ${
                        ch.type === 'phone'
                          ? 'bg-emerald-100 text-emerald-700'
                          : ch.type === 'whatsapp'
                          ? 'bg-teal-100 text-teal-700'
                          : 'bg-sky-100 text-sky-700'
                      }`}
                    >
                      {ch.type === 'phone' ? <PhoneCall className="w-3.5 h-3.5" /> : <Mail className="w-3.5 h-3.5" />}
                    </span>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      {ch.label}
                    </h4>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditChannelModal(ch)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-white dark:hover:bg-slate-800"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ type: 'channel', id: ch.id, title: ch.label })}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-white dark:hover:bg-slate-800"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                  {ch.value}
                </p>

                <div className="pt-2 flex items-center justify-between text-[11px] border-t border-slate-200 dark:border-slate-800">
                  <span className="font-mono text-slate-400">Order: #{ch.order}</span>
                  <div className="flex items-center gap-2">
                    {ch.isPrimary && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                        Primary
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold ${
                        ch.isActive !== false
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      {ch.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 4: SOCIAL MEDIA LINKS */}
      {activeSubTab === 'social' && (
        <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Social links
              </h3>
              <p className="text-xs text-slate-400">
                Add links to your social media pages. These are optional.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateSocialModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-600 dark:text-sky-400 text-xs font-bold hover:bg-sky-100"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Social Link</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {socialLinks.map((soc) => (
              <div
                key={soc.id}
                className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-850/40 px-3 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 shrink-0">
                    <SocialIcon platform={soc.icon || soc.platform} className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>{soc.platform}</span>
                      <span className="font-mono text-[10px] text-slate-400 font-normal">
                        (Order: #{soc.order})
                      </span>
                    </h4>
                    <a
                      href={soc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-sky-600 hover:underline flex items-center gap-1 truncate max-w-sm"
                    >
                      <span>{soc.url}</span>
                      <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      soc.isActive !== false
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {soc.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEditSocialModal(soc)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-white dark:hover:bg-slate-800"
                    title="Edit"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ type: 'social', id: soc.id, title: soc.platform })}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-white dark:hover:bg-slate-800"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* OFFICE MODAL */}
      {officeModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-4 sm:p-6 space-y-4 max-h-[calc(100dvh-2rem)] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-sky-600" />
                <span>{editingOffice ? 'Edit Office Location' : 'Add Office Location'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setOfficeModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOfficeModal} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Location name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dhaka Production Studio"
                  value={officeTitle}
                  onChange={(e) => setOfficeTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Physical Address *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="1/1 Ka, East Razabazar, Farmgate..."
                  value={officeAddress}
                  onChange={(e) => setOfficeAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Business / Production Hours
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mon - Sat: 24 Hours (3 Shifts)"
                  value={officeHours}
                  onChange={(e) => setOfficeHours(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Position (optional)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={officeOrder}
                    onChange={(e) => setOfficeOrder(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono outline-none"
                  />
                </div>
                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={officeActive}
                      onChange={(e) => setOfficeActive(e.target.checked)}
                      className="w-4 h-4 text-sky-600 rounded"
                    />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Show on website
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setOfficeModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl border text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold shadow-md"
                >
                  Save Office
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CHANNEL MODAL */}
      {channelModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-4 sm:p-6 space-y-4 max-h-[calc(100dvh-2rem)] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-sky-600" />
                <span>{editingChannel ? 'Edit Channel' : 'Add Communication Channel'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setChannelModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveChannelModal} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Contact type
                </label>
                <select
                  value={channelType}
                  onChange={(e) => setChannelType(e.target.value as 'email' | 'phone' | 'whatsapp')}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none"
                >
                  <option value="email">Email Address</option>
                  <option value="phone">Phone / Hotline</option>
                  <option value="whatsapp">WhatsApp Hotline</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Label *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Enterprise Client Quotes"
                  value={channelLabel}
                  onChange={(e) => setChannelLabel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Contact detail *
                </label>
                <input
                  type="text"
                  required
                  placeholder={channelType === 'email' ? 'quotes@ikoniz.com' : '+880 1720-547987'}
                  value={channelValue}
                  onChange={(e) => setChannelValue(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Position (optional)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={channelOrder}
                    onChange={(e) => setChannelOrder(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono outline-none"
                  />
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={channelIsPrimary}
                      onChange={(e) => setChannelIsPrimary(e.target.checked)}
                      className="w-3.5 h-3.5 text-sky-600 rounded"
                    />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Use as main contact
                    </span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={channelActive}
                      onChange={(e) => setChannelActive(e.target.checked)}
                      className="w-3.5 h-3.5 text-sky-600 rounded"
                    />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Show on website
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setChannelModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl border text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold shadow-md"
                >
                  Save Channel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SOCIAL MODAL */}
      {socialModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-4 sm:p-6 space-y-4 max-h-[calc(100dvh-2rem)] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Share2 className="w-4 h-4 text-sky-600" />
                <span>{editingSocial ? 'Edit Social Link' : 'Add Social Link'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setSocialModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSocialModal} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Social network
                </label>
                <select
                  value={socialPlatform}
                  onChange={(e) => setSocialPlatform(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none"
                >
                  {COMMON_PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                  <option value="Custom">+ Custom Platform</option>
                </select>

                {socialPlatform === 'Custom' && (
                  <input
                    type="text"
                    required
                    placeholder="Enter platform name (e.g. TikTok, Vimeo)"
                    value={customPlatform}
                    onChange={(e) => setCustomPlatform(e.target.value)}
                    className="w-full mt-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Social page link *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://linkedin.com/company/ikoniz-limited"
                  value={socialUrl}
                  onChange={(e) => setSocialUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Position (optional)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={socialOrder}
                    onChange={(e) => setSocialOrder(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono outline-none"
                  />
                </div>
                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={socialActive}
                      onChange={(e) => setSocialActive(e.target.checked)}
                      className="w-4 h-4 text-sky-600 rounded"
                    />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Show on website
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setSocialModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl border text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold shadow-md"
                >
                  Save Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Delete {deleteTarget.type === 'office' ? 'Office' : deleteTarget.type === 'channel' ? 'Channel' : 'Social Link'}?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Are you sure you want to remove &quot;{deleteTarget.title}&quot;?
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteTarget}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs shadow-md"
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
