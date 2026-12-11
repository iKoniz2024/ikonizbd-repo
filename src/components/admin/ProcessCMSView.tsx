'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  GitBranch,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Sparkles,
  Loader2,
  X,
  ArrowUp,
  ArrowDown,
  Check,
  ImageIcon,
  Upload,
  Sliders,
  CheckCircle2,
  Download,
  Layers,
  ShieldCheck,
  Clock,
  FileCheck,
  Cpu,
  Save,
} from 'lucide-react';
import type { ProcessSettings, ProcessStep } from '@/lib/homepage';

interface ProcessCMSViewProps {
  initialProcess: ProcessSettings;
  loading: boolean;
  onSave: (updatedProcess: ProcessSettings) => Promise<boolean>;
  onOpenMediaPicker: (onSelect: (url: string) => void) => void;
}

const AVAILABLE_ICONS = [
  { name: 'Upload', label: 'Upload' },
  { name: 'Sliders', label: 'Sliders / Adjust' },
  { name: 'Sparkles', label: 'Sparkles / AI' },
  { name: 'CheckCircle2', label: 'Checkmark / QA' },
  { name: 'Download', label: 'Download' },
  { name: 'Layers', label: 'Layers / Clipping' },
  { name: 'ShieldCheck', label: 'Shield / Guaranteed' },
  { name: 'Clock', label: 'Clock / 24h Rush' },
  { name: 'Eye', label: 'Eye / Dual Inspect' },
  { name: 'FileCheck', label: 'File Ready' },
  { name: 'Cpu', label: 'Cpu / Precision' },
  { name: 'Image', label: 'Image Asset' },
];

function getIconComponent(iconName?: string) {
  const c = 'w-5 h-5';
  switch (iconName) {
    case 'Upload':
      return <Upload className={`${c} text-sky-600 dark:text-sky-400`} />;
    case 'Sliders':
      return <Sliders className={`${c} text-indigo-600 dark:text-indigo-400`} />;
    case 'Sparkles':
      return <Sparkles className={`${c} text-amber-500 dark:text-amber-400`} />;
    case 'CheckCircle2':
      return <CheckCircle2 className={`${c} text-emerald-600 dark:text-emerald-400`} />;
    case 'Download':
      return <Download className={`${c} text-purple-600 dark:text-purple-400`} />;
    case 'Layers':
      return <Layers className={`${c} text-rose-600 dark:text-rose-400`} />;
    case 'ShieldCheck':
      return <ShieldCheck className={`${c} text-teal-600 dark:text-teal-400`} />;
    case 'Clock':
      return <Clock className={`${c} text-blue-600 dark:text-blue-400`} />;
    case 'Eye':
      return <Eye className={`${c} text-cyan-600 dark:text-cyan-400`} />;
    case 'FileCheck':
      return <FileCheck className={`${c} text-emerald-600 dark:text-emerald-400`} />;
    case 'Cpu':
      return <Cpu className={`${c} text-fuchsia-600 dark:text-fuchsia-400`} />;
    case 'Image':
      return <ImageIcon className={`${c} text-violet-600 dark:text-violet-400`} />;
    default:
      return <Sparkles className={`${c} text-sky-600 dark:text-sky-400`} />;
  }
}

export function ProcessCMSView({
  initialProcess,
  loading,
  onSave,
  onOpenMediaPicker,
}: ProcessCMSViewProps) {
  // Section meta
  const [badge, setBadge] = useState(initialProcess.badge || 'Simple 4-Step Process');
  const [title, setTitle] = useState(initialProcess.title || 'How Working With Ikoniz Works');
  const [subtitle, setSubtitle] = useState(initialProcess.subtitle || '');
  const [ctaText, setCtaText] = useState(initialProcess.ctaText || 'Get Free Project Consultation');
  const [ctaLink, setCtaLink] = useState(initialProcess.ctaLink || 'quote-modal');

  // Steps
  const [steps, setSteps] = useState<ProcessStep[]>(initialProcess.steps || []);

  // Saving state
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Modal dialog states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStep, setEditingStep] = useState<ProcessStep | null>(null);
  const [formError, setFormError] = useState('');

  // Form fields
  const [stepNumber, setStepNumber] = useState('');
  const [stepTitle, setStepTitle] = useState('');
  const [stepDesc, setStepDesc] = useState('');
  const [stepIcon, setStepIcon] = useState('Upload');
  const [stepImage, setStepImage] = useState('');
  const [stepOrder, setStepOrder] = useState<number>(1);
  const [stepActive, setStepActive] = useState(true);

  // Delete dialog
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleOpenCreateModal = () => {
    setEditingStep(null);
    const nextNum = steps.length + 1;
    setStepNumber(nextNum < 10 ? `0${nextNum}` : `${nextNum}`);
    setStepTitle('');
    setStepDesc('');
    setStepIcon('Sparkles');
    setStepImage('');
    setStepOrder(nextNum);
    setStepActive(true);
    setFormError('');
    setModalOpen(true);
  };

  const handleOpenEditModal = (step: ProcessStep) => {
    setEditingStep(step);
    setStepNumber(step.step);
    setStepTitle(step.title);
    setStepDesc(step.desc);
    setStepIcon(step.icon || 'Sparkles');
    setStepImage(step.image || '');
    setStepOrder(step.order ?? 1);
    setStepActive(step.isActive !== false);
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveStepModal = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!stepTitle.trim()) {
      setFormError('Step title is required.');
      return;
    }

    if (!stepDesc.trim()) {
      setFormError('Step description is required.');
      return;
    }

    const updatedStep: ProcessStep = {
      id: editingStep ? editingStep.id : `step_${Date.now()}`,
      step: stepNumber.trim() || '01',
      title: stepTitle.trim(),
      desc: stepDesc.trim(),
      icon: stepIcon,
      image: stepImage.trim(),
      order: Number(stepOrder) || 1,
      isActive: stepActive,
    };

    if (editingStep) {
      setSteps((prev) =>
        prev.map((s) => (s.id === editingStep.id ? updatedStep : s))
      );
    } else {
      setSteps((prev) => [...prev, updatedStep]);
    }

    setModalOpen(false);
  };

  const handleDeleteStep = () => {
    if (!deleteId) return;
    setSteps((prev) => prev.filter((s) => s.id !== deleteId));
    setDeleteId(null);
  };

  const handleMoveStep = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= steps.length) return;

    const newSteps = [...steps];
    const [moved] = newSteps.splice(index, 1);
    newSteps.splice(targetIndex, 0, moved);

    // Re-index orders
    const reordered = newSteps.map((s, idx) => ({
      ...s,
      order: idx + 1,
    }));
    setSteps(reordered);
  };

  const handleToggleStepActive = (stepId?: string) => {
    if (!stepId) return;
    setSteps((prev) =>
      prev.map((s) => (s.id === stepId ? { ...s, isActive: !s.isActive } : s))
    );
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setSaveSuccess(false);

    const payload: ProcessSettings = {
      badge: badge.trim(),
      title: title.trim(),
      subtitle: subtitle.trim(),
      ctaText: ctaText.trim(),
      ctaLink: ctaLink.trim(),
      steps,
    };

    const success = await onSave(payload);
    setSaving(false);
    if (success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400">
              <GitBranch className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              How It Works
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Edit the steps visitors see on your website.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Plus className="w-4 h-4 text-sky-600" />
            <span>Add Step</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving || loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-sky-600/20 transition-all hover:scale-105"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : saveSuccess ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Changes Saved!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save All Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Section Meta Settings (Badge, Title, Subtitle, CTA) */}
      <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Section title and button</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Small label (optional)
            </label>
            <input
              type="text"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="e.g. Simple 4-Step Process"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Section title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. How Working With Ikoniz Works"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none font-bold"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Subtitle (optional)
          </label>
          <textarea
            rows={2}
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="From initial free test samples to high-volume weekly production batches..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Button text (optional)
            </label>
            <input
              type="text"
              value={ctaText}
              onChange={(e) => setCtaText(e.target.value)}
              placeholder="e.g. Get Free Project Consultation"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Button link (optional)
            </label>
            <input
              type="text"
              value={ctaLink}
              onChange={(e) => setCtaLink(e.target.value)}
              placeholder="Example: /contact-us"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
            />
            <p className="text-[10px] text-slate-400 mt-1">
              Enter a page link, or use quote-modal to open the quote form.
            </p>
          </div>
        </div>
      </div>

      {/* Steps List */}
      <div className="bg-white dark:bg-slate-900 p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Steps ({steps.length})
            </h3>
            <p className="text-xs text-slate-400">
              Use the arrows to change the order. Hidden steps won&apos;t appear on the website.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-600 dark:text-sky-400 text-xs font-bold hover:bg-sky-100"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Step</span>
          </button>
        </div>

        {steps.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <GitBranch className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-xs">No workflow steps configured. Click &quot;Add Step&quot; above.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {steps.map((st, idx) => (
              <div
                key={st.id || idx}
                className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  st.isActive !== false
                    ? 'bg-slate-50/70 dark:bg-slate-850/60 border-slate-200 dark:border-slate-800 hover:border-sky-500/40'
                    : 'bg-slate-100/50 dark:bg-slate-900/40 border-slate-200/50 dark:border-slate-800/50 opacity-60'
                }`}
              >
                {/* Left: Reorder & Number */}
                <div className="flex items-center gap-3">
                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveStep(idx, 'up')}
                      className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 text-slate-500"
                      title="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === steps.length - 1}
                      onClick={() => handleMoveStep(idx, 'down')}
                      className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 text-slate-500"
                      title="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 shadow-sm">
                    {getIconComponent(st.icon)}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-sky-600 dark:text-sky-400 text-xs">
                        {st.step}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                        {st.title}
                      </h4>
                      {st.isActive === false && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-500">
                          Inactive
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl mt-0.5 line-clamp-2">
                      {st.desc}
                    </p>
                  </div>
                </div>

                {/* Right: Thumbnail & Actions */}
                <div className="flex items-center gap-3 self-end md:self-center">
                  {st.image && (
                    <div className="w-14 h-9 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 relative bg-slate-200">
                      <Image
                        src={st.image}
                        alt={st.title}
                        fill
                        className="object-cover"
                        unoptimized={st.image.startsWith('/api/media')}
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handleToggleStepActive(st.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all ${
                      st.isActive !== false
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}
                    title="Toggle active"
                  >
                    {st.isActive !== false ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    <span>{st.isActive !== false ? 'Active' : 'Inactive'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(st)}
                    className="p-2 rounded-xl text-slate-500 hover:text-sky-600 hover:bg-white dark:hover:bg-slate-800 transition-colors"
                    title="Edit Step"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteId(st.id || null)}
                    className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-white dark:hover:bg-slate-800 transition-colors"
                    title="Delete Step"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CREATE / EDIT STEP MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-4 sm:p-6 lg:p-8 space-y-6 max-h-[calc(100dvh-2rem)] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400">
                  <GitBranch className="w-5 h-5" />
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingStep ? 'Edit Step' : 'Add Step'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 text-xs rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveStepModal} className="space-y-4">
              <p className="text-xs text-slate-500">Fields marked * are required. Other fields are optional.</p>
              {/* Step Number & Title */}
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="01"
                    value={stepNumber}
                    onChange={(e) => setStepNumber(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono font-bold text-center focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Step Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Upload Your Assets"
                    value={stepTitle}
                    onChange={(e) => setStepTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                </div>
              </div>

              {/* Step Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Step Description *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Explain what occurs in this phase of production..."
                  value={stepDesc}
                  onChange={(e) => setStepDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none leading-relaxed"
                />
              </div>

              {/* Icon Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Icon (optional)
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {AVAILABLE_ICONS.map((ic) => (
                    <button
                      key={ic.name}
                      type="button"
                      onClick={() => setStepIcon(ic.name)}
                      className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                        stepIcon === ic.name
                          ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60 shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                      title={ic.label}
                    >
                      {getIconComponent(ic.name)}
                      <span className="text-[9px] font-semibold text-slate-500 truncate w-full text-center">
                        {ic.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional step image */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Image (optional)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenMediaPicker((url) => setStepImage(url));
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 hover:text-sky-700"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Choose image</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="https://... or /api/media/step.png"
                    value={stepImage}
                    onChange={(e) => setStepImage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                  {stepImage && (
                    <button
                      type="button"
                      onClick={() => setStepImage('')}
                      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-500"
                      title="Clear image"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {stepImage && (
                  <div className="mt-2 p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center gap-3">
                    <div className="w-16 h-10 rounded-lg overflow-hidden relative shrink-0">
                      <Image
                        src={stepImage}
                        alt="Step illustration"
                        fill
                        className="object-cover"
                        unoptimized={stepImage.startsWith('/api/media')}
                      />
                    </div>
                    <span className="text-[11px] text-slate-500 truncate">Illustration loaded</span>
                  </div>
                )}
              </div>

              {/* Order & Active Toggle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Display order (optional)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={stepOrder}
                    onChange={(e) => setStepOrder(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={stepActive}
                      onChange={(e) => setStepActive(e.target.checked)}
                      className="w-4 h-4 text-sky-600 rounded"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Show on website
                    </span>
                  </label>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-md shadow-sky-600/20"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{editingStep ? 'Save Changes' : 'Add Step'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE STEP CONFIRMATION MODAL */}
      {deleteId && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Delete Workflow Step?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Are you sure you want to remove this step from the production workflow sequence?
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteStep}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md"
              >
                <span>Yes, Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
