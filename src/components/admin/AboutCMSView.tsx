/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState } from 'react';
import {
  Save,
  Loader2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Image as ImageIcon,
  Sparkles,
  Clock,
  ShieldCheck,
  Target,
  Users,
  Globe,
  X,
} from 'lucide-react';
import { AboutSettings, AboutSectionConfig, TeamMember, CompanyValue } from '@/lib/about';
import { AdminConfirmModal } from '@/components/admin/AdminConfirmModal';
import { SearchableIconPicker } from '@/components/admin/SearchableIconPicker';

interface AboutCMSViewProps {
  settings: AboutSettings;
  setSettings: React.Dispatch<React.SetStateAction<AboutSettings | null>>;
  onSave: () => Promise<void>;
  saving: boolean;
  teamOnly?: boolean;
  onOpenMediaPicker: (
    targetField: 'about-hero' | 'about-story' | 'about-mission' | 'about-vision' | 'about-og' | 'about-team',
    teamIndex?: number,
    onSelect?: (url: string) => void
  ) => void;
}

type AboutSubTab =
  | 'layout'
  | 'hero'
  | 'story'
  | 'missionVision'
  | 'values'
  | 'stats'
  | 'team'
  | 'seo';

export default function AboutCMSView({
  settings,
  setSettings,
  onSave,
  saving,
  teamOnly = false,
  onOpenMediaPicker,
}: AboutCMSViewProps) {
  const [subTab, setSubTab] = useState<AboutSubTab>(teamOnly ? 'team' : 'story');

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'paragraph' | 'value' | 'stat' | 'team';
    index: number;
    title: string;
  } | null>(null);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [memberForm, setMemberForm] = useState<TeamMember>({
    id: '',
    name: '',
    designation: '',
    photo: '',
    bio: '',
    linkedin: '',
    facebook: '',
    instagram: '',
    twitter: '',
    email: '',
    socialLinks: [],
  });

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const { type, index } = deleteTarget;
    if (type === 'paragraph') {
      const updated = settings.story.content.filter((_, i) => i !== index);
      setSettings({
        ...settings,
        story: { ...settings.story, content: updated },
      });
    } else if (type === 'value') {
      const updated = settings.values.items.filter((_, i) => i !== index);
      setSettings({
        ...settings,
        values: { ...settings.values, items: updated },
      });
    } else if (type === 'stat') {
      const updated = settings.stats.filter((_, i) => i !== index);
      setSettings({
        ...settings,
        stats: updated,
      });
    } else if (type === 'team') {
      const updated = settings.team.members.filter((_, i) => i !== index);
      setSettings({
        ...settings,
        team: { ...settings.team, members: updated },
      });
    }
    setDeleteTarget(null);
  };

  // Section reordering
  const moveSection = (idx: number, direction: 'up' | 'down') => {
    const list = [...settings.sections].sort((a, b) => a.order - b.order);
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;

    const temp = list[idx];
    list[idx] = list[targetIdx];
    list[targetIdx] = temp;

    const reordered: AboutSectionConfig[] = list.map((item, i) => ({
      ...item,
      order: i + 1,
    }));

    setSettings({ ...settings, sections: reordered });
  };

  const toggleSection = (id: string) => {
    const updated = settings.sections.map((s) =>
      s.id === id ? { ...s, enabled: !s.enabled } : s
    );
    setSettings({ ...settings, sections: updated });
  };

  // Story paragraph handlers
  const handleAddParagraph = () => {
    setSettings({
      ...settings,
      story: {
        ...settings.story,
        content: [...settings.story.content, 'New paragraph detailing our craft and commitment...'],
      },
    });
  };

  const handleUpdateParagraph = (index: number, text: string) => {
    const updated = [...settings.story.content];
    updated[index] = text;
    setSettings({
      ...settings,
      story: { ...settings.story, content: updated },
    });
  };

  const handleDeleteParagraph = (index: number) => {
    setDeleteTarget({
      type: 'paragraph',
      index,
      title: `Story Paragraph #${index + 1}`,
    });
  };

  // Values handlers
  const handleAddValue = () => {
    const newVal: CompanyValue = {
      id: `val-${Date.now()}`,
      title: 'New Core Value',
      description: 'Describe how this value elevates our craftsmanship and client trust.',
      icon: 'CheckCircle',
    };
    setSettings({
      ...settings,
      values: { ...settings.values, items: [...settings.values.items, newVal] },
    });
  };

  const handleUpdateValue = (index: number, field: keyof CompanyValue, val: string) => {
    const updated = [...settings.values.items];
    updated[index] = { ...updated[index], [field]: val };
    setSettings({
      ...settings,
      values: { ...settings.values, items: updated },
    });
  };

  const handleDeleteValue = (index: number) => {
    setDeleteTarget({
      type: 'value',
      index,
      title: settings.values.items[index]?.title || `Value #${index + 1}`,
    });
  };

  // Statistics handlers
  const handleAddStat = () => {
    setSettings({
      ...settings,
      stats: [
        ...settings.stats,
        { value: '100%', label: 'Metric Label', description: 'Brief explanation' },
      ],
    });
  };

  const handleUpdateStat = (index: number, field: 'value' | 'label' | 'description', val: string) => {
    const updated = [...settings.stats];
    updated[index] = { ...updated[index], [field]: val };
    setSettings({
      ...settings,
      stats: updated,
    });
  };

  const handleDeleteStat = (index: number) => {
    setDeleteTarget({
      type: 'stat',
      index,
      title: settings.stats[index]?.label || `Stat #${index + 1}`,
    });
  };

  // Team members handlers
  const handleAddTeamMember = () => {
    setMemberForm({
      id: '',
      name: '',
      designation: '',
      photo: '',
      bio: '',
      linkedin: '',
      facebook: '',
      instagram: '',
      twitter: '',
      email: '',
      socialLinks: [],
    });
    setMemberModalOpen(true);
  };

  const handleSubmitTeamMember = (event: React.FormEvent) => {
    event.preventDefault();
    const newMember: TeamMember = {
      ...memberForm,
      id: `tm-${Date.now()}`,
      name: memberForm.name.trim(),
      designation: memberForm.designation.trim(),
    };
    setSettings({
      ...settings,
      team: { ...settings.team, members: [...settings.team.members, newMember] },
    });
    setMemberModalOpen(false);
  };

  const handleUpdateTeamMember = (index: number, field: keyof TeamMember, val: string) => {
    const updated = [...settings.team.members];
    updated[index] = { ...updated[index], [field]: val };
    setSettings({
      ...settings,
      team: { ...settings.team, members: updated },
    });
  };

  const getEffectiveMemberSocials = (member: TeamMember) => {
    const base = [...(member.socialLinks || [])];
    const hasPlatform = (p: string) =>
      base.some((s) => s.platform.toLowerCase().includes(p.toLowerCase()));
    if (member.linkedin && !hasPlatform('linkedin')) {
      base.push({ id: `legacy-li-${member.id}`, platform: 'LinkedIn', url: member.linkedin });
    }
    if (member.facebook && !hasPlatform('facebook')) {
      base.push({ id: `legacy-fb-${member.id}`, platform: 'Facebook', url: member.facebook });
    }
    if (member.instagram && !hasPlatform('instagram')) {
      base.push({ id: `legacy-ig-${member.id}`, platform: 'Instagram', url: member.instagram });
    }
    if (member.twitter && !hasPlatform('twitter') && !hasPlatform('x')) {
      base.push({ id: `legacy-tw-${member.id}`, platform: 'Twitter / X', url: member.twitter });
    }
    return base;
  };

  const handleUpdateMemberSocials = (
    memberIndex: number,
    nextLinks: NonNullable<TeamMember['socialLinks']>
  ) => {
    const updated = [...settings.team.members];
    updated[memberIndex] = {
      ...updated[memberIndex],
      socialLinks: nextLinks,
      linkedin: '',
      facebook: '',
      instagram: '',
      twitter: '',
    };
    setSettings({
      ...settings,
      team: { ...settings.team, members: updated },
    });
  };

  const handleDeleteTeamMember = (index: number) => {
    setDeleteTarget({
      type: 'team',
      index,
      title: settings.team.members[index]?.name || `Member #${index + 1}`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Save Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Users className="w-5 h-5 text-sky-600" />
            <span>{teamOnly ? 'Team Members' : 'About Us'}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {teamOnly
              ? 'Edit the names, roles and photos shown on your team page.'
              : 'Edit your company story, values and key information.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSave()}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-md shadow-sky-600/20 transition-all hover:scale-105 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* Sub-tab Navigation */}
      {!teamOnly && (
        <div className="flex flex-wrap items-center gap-2 pb-2">
          {[
            { id: 'layout', label: 'Sections & Order', icon: Eye },
            { id: 'hero', label: 'Hero Banner', icon: Globe },
            { id: 'story', label: 'Our Story', icon: Sparkles },
            { id: 'missionVision', label: 'Mission & Vision', icon: Target },
            { id: 'values', label: 'Company Values', icon: ShieldCheck },
            { id: 'stats', label: 'Key Statistics', icon: Clock },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id as AboutSubTab)}
                className={`flex min-h-11 items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-850'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 1: LAYOUT & REORDERING */}
      {/* ========================================================= */}
      {subTab === 'layout' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              About Us Sections
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Change the order or hide a section from the About Us page.
            </p>
          </div>

          <div className="space-y-2">
            {[...settings.sections]
              .sort((a, b) => a.order - b.order)
              .map((section, idx, arr) => (
                <div
                  key={section.id}
                  className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    section.enabled
                      ? 'bg-slate-50/70 dark:bg-slate-850/60 border-slate-200 dark:border-slate-800'
                      : 'bg-slate-100/50 dark:bg-slate-900/40 border-dashed border-slate-300 dark:border-slate-800 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {section.name}
                      </h4>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                        ID: {section.id}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSection(section.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                        section.enabled
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      {section.enabled ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Visible</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, 'up')}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={idx === arr.length - 1}
                      onClick={() => moveSection(idx, 'down')}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 2: HERO HEADER */}
      {/* ========================================================= */}
      {subTab === 'hero' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            Top section
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Small label
              </label>
              <input
                type="text"
                value={settings.hero.badge}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    hero: { ...settings.hero, badge: e.target.value },
                  })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Subtitle Highlight
              </label>
              <input
                type="text"
                value={settings.hero.subtitle}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    hero: { ...settings.hero, subtitle: e.target.value },
                  })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Main Hero Title
            </label>
            <input
              type="text"
              value={settings.hero.title}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  hero: { ...settings.hero, title: e.target.value },
                })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-bold focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Description Copy
            </label>
            <textarea
              rows={3}
              value={settings.hero.description}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  hero: { ...settings.hero, description: e.target.value },
                })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs leading-relaxed focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Hero Studio Banner Image
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={settings.hero.image || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    hero: { ...settings.hero, image: e.target.value },
                  })
                }
                placeholder="https://... or /api/media/filename.jpg"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="button"
                onClick={() => onOpenMediaPicker('about-hero')}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Choose image</span>
              </button>
              {settings.hero.image && (
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, hero: { ...settings.hero, image: '' } })}
                  className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/40"
                >
                  Remove
                </button>
              )}
            </div>
            {settings.hero.image && (
              <div className="mt-3 relative w-full h-40 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <img
                  src={settings.hero.image}
                  alt="Hero Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 3: OUR STORY */}
      {/* ========================================================= */}
      {subTab === 'story' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            Company Story & Heritage
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Badge
              </label>
              <input
                type="text"
                value={settings.story.badge}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    story: { ...settings.story, badge: e.target.value },
                  })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Story Title
              </label>
              <input
                type="text"
                value={settings.story.title}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    story: { ...settings.story, title: e.target.value },
                  })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-bold focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Story Visual Image
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={settings.story.image || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    story: { ...settings.story, image: e.target.value },
                  })
                }
                placeholder="https://... or /api/media/filename.jpg"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="button"
                onClick={() => onOpenMediaPicker('about-story')}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Choose image</span>
              </button>
              {settings.story.image && (
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, story: { ...settings.story, image: '' } })}
                  className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/40"
                >
                  Remove
                </button>
              )}
            </div>
            {settings.story.image && (
              <div className="mt-3 relative w-48 h-32 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <img
                  src={settings.story.image}
                  alt="Story Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Story Paragraphs ({settings.story.content.length})
              </label>
              <button
                type="button"
                onClick={handleAddParagraph}
                className="text-xs font-bold text-sky-600 hover:text-sky-500 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Paragraph</span>
              </button>
            </div>

            <div className="space-y-3">
              {settings.story.content.map((p, idx) => (
                <div key={idx} className="flex gap-2 items-start">
                  <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 text-[11px] font-bold flex items-center justify-center shrink-0 mt-2">
                    {idx + 1}
                  </span>
                  <textarea
                    rows={3}
                    value={p}
                    onChange={(e) => handleUpdateParagraph(idx, e.target.value)}
                    className="flex-1 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs leading-relaxed focus:ring-2 focus:ring-sky-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeleteParagraph(idx)}
                    className="p-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors mt-1"
                    title="Delete Paragraph"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 4: MISSION & VISION */}
      {/* ========================================================= */}
      {subTab === 'missionVision' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            Company Mission & Vision
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Badge
            </label>
            <input
              type="text"
              value={settings.missionVision.badge}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  missionVision: { ...settings.missionVision, badge: e.target.value },
                })
              }
              className="w-full max-w-sm px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-sky-50/50 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/40 space-y-3">
              <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-bold text-sm">
                <Target className="w-4 h-4" />
                <span>Mission Statement</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Mission Headline
                </label>
                <input
                  type="text"
                  value={settings.missionVision.missionTitle}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      missionVision: {
                        ...settings.missionVision,
                        missionTitle: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Mission Description
                </label>
                <textarea
                  rows={4}
                  value={settings.missionVision.missionDescription}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      missionVision: {
                        ...settings.missionVision,
                        missionDescription: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs leading-relaxed"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Mission Image
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={settings.missionVision.missionImage || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        missionVision: {
                          ...settings.missionVision,
                          missionImage: e.target.value,
                        },
                      })
                    }
                    placeholder="https://... or /api/media/filename.jpg"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => onOpenMediaPicker('about-mission')}
                    className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Choose</span>
                  </button>
                  {settings.missionVision.missionImage && (
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          missionVision: { ...settings.missionVision, missionImage: '' },
                        })
                      }
                      className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/40"
                    >
                      Remove
                    </button>
                  )}
                </div>
                {settings.missionVision.missionImage && (
                  <div className="mt-3 relative w-40 h-28 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                    <img
                      src={settings.missionVision.missionImage}
                      alt="Mission Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 space-y-3">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                <Globe className="w-4 h-4" />
                <span>Vision Statement</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Vision Headline
                </label>
                <input
                  type="text"
                  value={settings.missionVision.visionTitle}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      missionVision: {
                        ...settings.missionVision,
                        visionTitle: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Vision Description
                </label>
                <textarea
                  rows={4}
                  value={settings.missionVision.visionDescription}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      missionVision: {
                        ...settings.missionVision,
                        visionDescription: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs leading-relaxed"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Vision Image
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={settings.missionVision.visionImage || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        missionVision: {
                          ...settings.missionVision,
                          visionImage: e.target.value,
                        },
                      })
                    }
                    placeholder="https://... or /api/media/filename.jpg"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => onOpenMediaPicker('about-vision')}
                    className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Choose</span>
                  </button>
                  {settings.missionVision.visionImage && (
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          missionVision: { ...settings.missionVision, visionImage: '' },
                        })
                      }
                      className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/40"
                    >
                      Remove
                    </button>
                  )}
                </div>
                {settings.missionVision.visionImage && (
                  <div className="mt-3 relative w-40 h-28 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                    <img
                      src={settings.missionVision.visionImage}
                      alt="Vision Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 5: COMPANY VALUES */}
      {/* ========================================================= */}
      {subTab === 'values' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Company values ({settings.values.items.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Add or edit the values shown on your website.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddValue}
              className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Value</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Badge
              </label>
              <input
                type="text"
                value={settings.values.badge}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    values: { ...settings.values, badge: e.target.value },
                  })
                }
                className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Section Title
              </label>
              <input
                type="text"
                value={settings.values.title}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    values: { ...settings.values, title: e.target.value },
                  })
                }
                className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Subtitle
              </label>
              <input
                type="text"
                value={settings.values.subtitle}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    values: { ...settings.values, subtitle: e.target.value },
                  })
                }
                className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {settings.values.items.map((val, idx) => (
              <div
                key={val.id || idx}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3 relative group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-600">Value #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteValue(idx)}
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      value={val.title}
                      onChange={(e) => handleUpdateValue(idx, 'title', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <SearchableIconPicker
                      label="Icon"
                      value={val.icon || 'CheckCircle'}
                      onChange={(iconName) => handleUpdateValue(idx, 'icon', iconName)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={val.description}
                    onChange={(e) => handleUpdateValue(idx, 'description', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs leading-relaxed"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 6: KEY STATISTICS */}
      {/* ========================================================= */}
      {subTab === 'stats' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Key numbers ({settings.stats.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure highlighted statistics counters on the About Us page.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddStat}
              className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Stat Counter</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {settings.stats.map((st, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 relative"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-400">Stat #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteStat(idx)}
                    className="p-1 rounded text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">
                    Value / Metric
                  </label>
                  <input
                    type="text"
                    value={st.value}
                    onChange={(e) => handleUpdateStat(idx, 'value', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-black text-sky-600"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">
                    Label
                  </label>
                  <input
                    type="text"
                    value={st.label}
                    onChange={(e) => handleUpdateStat(idx, 'label', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">
                    Short Description
                  </label>
                  <input
                    type="text"
                    value={st.description || ''}
                    onChange={(e) => handleUpdateStat(idx, 'description', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[11px]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 8: TEAM MEMBERS */}
      {/* ========================================================= */}
      {subTab === 'team' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Team Members & Leadership ({settings.team.members.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Add and edit the people shown on your team page.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddTeamMember}
              className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Member</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Badge
              </label>
              <input
                type="text"
                value={settings.team.badge}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    team: { ...settings.team, badge: e.target.value },
                  })
                }
                className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Section Title
              </label>
              <input
                type="text"
                value={settings.team.title}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    team: { ...settings.team, title: e.target.value },
                  })
                }
                className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Subtitle
              </label>
              <input
                type="text"
                value={settings.team.subtitle}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    team: { ...settings.team, subtitle: e.target.value },
                  })
                }
                className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {settings.team.members.map((member, idx) => (
              <div
                key={member.id || idx}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-600">Member #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteTeamMember(idx)}
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex gap-4 items-start">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                    {member.photo ? (
                      <img
                        src={member.photo}
                        alt={member.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-400">
                        <ImageIcon className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <button
                      type="button"
                      onClick={() => onOpenMediaPicker('about-team', idx)}
                      className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold flex items-center gap-1"
                    >
                      <ImageIcon className="w-3 h-3" />
                      <span>Select Photo from Gallery</span>
                    </button>
                    {member.photo && (
                      <button
                        type="button"
                        onClick={() => handleUpdateTeamMember(idx, 'photo', '')}
                        className="text-[11px] font-semibold text-rose-600 hover:text-rose-700"
                      >
                        Remove photo
                      </button>
                    )}
                    <input
                      type="text"
                      value={member.photo}
                      onChange={(e) => handleUpdateTeamMember(idx, 'photo', e.target.value)}
                      placeholder="Paste an image link"
                      className="w-full px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[11px] font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={member.name}
                      onChange={(e) => handleUpdateTeamMember(idx, 'name', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Designation / Role
                    </label>
                    <input
                      type="text"
                      value={member.designation}
                      onChange={(e) => handleUpdateTeamMember(idx, 'designation', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Bio Summary
                  </label>
                  <textarea
                    rows={2}
                    value={member.bio}
                    onChange={(e) => handleUpdateTeamMember(idx, 'bio', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Email (optional)
                  </label>
                  <input
                    type="email"
                    value={member.email || ''}
                    onChange={(e) => handleUpdateTeamMember(idx, 'email', e.target.value)}
                    placeholder="artist@ikoniz.com"
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs"
                  />
                </div>

                {/* Dynamic Social Media Links */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400">
                      Social Media Links
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const current = getEffectiveMemberSocials(member);
                        handleUpdateMemberSocials(idx, [
                          ...current,
                          { id: `soc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, platform: 'LinkedIn', url: '' },
                        ]);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-600 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-400"
                    >
                      <Plus className="h-3 w-3" />
                      Add Social
                    </button>
                  </div>

                  {getEffectiveMemberSocials(member).length === 0 ? (
                    <p className="text-[11px] text-slate-400">No social links added yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {getEffectiveMemberSocials(member).map((soc, sIdx) => {
                        const currentList = getEffectiveMemberSocials(member);
                        return (
                          <div key={soc.id || sIdx} className="flex items-center gap-2">
                            <select
                              value={soc.platform}
                              onChange={(e) => {
                                const next = currentList.map((item, i) =>
                                  i === sIdx ? { ...item, platform: e.target.value } : item
                                );
                                handleUpdateMemberSocials(idx, next);
                              }}
                              className="w-28 shrink-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-semibold"
                            >
                              <option value="LinkedIn">LinkedIn</option>
                              <option value="Facebook">Facebook</option>
                              <option value="Instagram">Instagram</option>
                              <option value="Twitter / X">Twitter / X</option>
                              <option value="YouTube">YouTube</option>
                              <option value="WhatsApp">WhatsApp</option>
                              <option value="Website">Website</option>
                            </select>
                            <input
                              type="url"
                              value={soc.url}
                              onChange={(e) => {
                                const next = currentList.map((item, i) =>
                                  i === sIdx ? { ...item, url: e.target.value } : item
                                );
                                handleUpdateMemberSocials(idx, next);
                              }}
                              placeholder="https://..."
                              className="min-w-0 flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-mono"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const next = currentList.filter((_, i) => i !== sIdx);
                                handleUpdateMemberSocials(idx, next);
                              }}
                              title="Remove social link"
                              aria-label="Remove social link"
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SUB-TAB 9: SEO & METADATA */}
      {/* ========================================================= */}
      {subTab === 'seo' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            Search & sharing
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Search result title
            </label>
            <input
              type="text"
              value={settings.seo.metaTitle}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  seo: { ...settings.seo, metaTitle: e.target.value },
                })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Search result description
            </label>
            <textarea
              rows={3}
              value={settings.seo.metaDescription}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  seo: { ...settings.seo, metaDescription: e.target.value },
                })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs leading-relaxed focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Search keywords (separate with commas)
            </label>
            <input
              type="text"
              value={settings.seo.keywords.join(', ')}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  seo: {
                    ...settings.seo,
                    keywords: e.target.value.split(',').map((k) => k.trim()).filter(Boolean),
                  },
                })
              }
              placeholder="e.g. digital agency, about us, web development, software engineering"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Sharing image (optional)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={settings.seo.ogImage || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    seo: { ...settings.seo, ogImage: e.target.value },
                  })
                }
                placeholder="https://... or /api/media/filename.jpg"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="button"
                onClick={() => onOpenMediaPicker('about-og')}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Choose image</span>
              </button>
              {settings.seo.ogImage && (
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, seo: { ...settings.seo, ogImage: '' } })}
                  className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/40"
                >
                  Remove
                </button>
              )}
            </div>
            {settings.seo.ogImage && (
              <div className="mt-3 relative w-64 h-36 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <img
                  src={settings.seo.ogImage}
                  alt="OG Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          <div className="mt-4 p-3.5 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-xs">
            <p className="font-bold text-sky-900 dark:text-sky-200">
              Search settings
            </p>
            <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
              These settings are also available in Search & Social Settings.
            </p>
          </div>
        </div>
      )}

      {/* Add Team Member Modal */}
      {memberModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full max-h-[calc(100dvh-2rem)] overflow-y-auto p-4 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Add Team Member</h3>
              <button
                type="button"
                onClick={() => setMemberModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitTeamMember} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={memberForm.name}
                    onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                    placeholder="Member name"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Designation / Role *
                  </label>
                  <input
                    type="text"
                    required
                    value={memberForm.designation}
                    onChange={(e) => setMemberForm({ ...memberForm, designation: e.target.value })}
                    placeholder="Creative Director"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Profile Photo
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={memberForm.photo}
                    onChange={(e) => setMemberForm({ ...memberForm, photo: e.target.value })}
                    placeholder="https://... or select from Gallery"
                    className="min-w-0 flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => onOpenMediaPicker(
                      'about-team',
                      undefined,
                      (url) => setMemberForm((current) => ({ ...current, photo: url }))
                    )}
                    className="min-h-11 px-3 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
                  >
                    Gallery
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Bio Summary
                </label>
                <textarea
                  rows={3}
                  value={memberForm.bio}
                  onChange={(e) => setMemberForm({ ...memberForm, bio: e.target.value })}
                  placeholder="Member expertise and background"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Email (optional)
                </label>
                <input
                  type="email"
                  value={memberForm.email || ''}
                  onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                  placeholder="artist@ikoniz.com"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Social Media Links
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setMemberForm({
                        ...memberForm,
                        socialLinks: [
                          ...(memberForm.socialLinks || []),
                          { id: `soc-${Date.now()}`, platform: 'LinkedIn', url: '' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-600 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-400"
                  >
                    <Plus className="h-3 w-3" />
                    Add Social
                  </button>
                </div>
                {(memberForm.socialLinks || []).map((soc, sIdx) => (
                  <div key={soc.id || sIdx} className="flex items-center gap-2">
                    <select
                      value={soc.platform}
                      onChange={(e) => {
                        const next = (memberForm.socialLinks || []).map((item, i) =>
                          i === sIdx ? { ...item, platform: e.target.value } : item
                        );
                        setMemberForm({ ...memberForm, socialLinks: next });
                      }}
                      className="w-32 shrink-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2.5 py-2 text-xs font-semibold"
                    >
                      <option value="LinkedIn">LinkedIn</option>
                      <option value="Facebook">Facebook</option>
                      <option value="Instagram">Instagram</option>
                      <option value="Twitter / X">Twitter / X</option>
                      <option value="YouTube">YouTube</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Website">Website</option>
                    </select>
                    <input
                      type="url"
                      value={soc.url}
                      onChange={(e) => {
                        const next = (memberForm.socialLinks || []).map((item, i) =>
                          i === sIdx ? { ...item, url: e.target.value } : item
                        );
                        setMemberForm({ ...memberForm, socialLinks: next });
                      }}
                      placeholder="https://..."
                      className="min-w-0 flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = (memberForm.socialLinks || []).filter((_, i) => i !== sIdx);
                        setMemberForm({ ...memberForm, socialLinks: next });
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setMemberModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
                >
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <AdminConfirmModal
          isOpen={true}
          type="delete"
          title={`Delete ${deleteTarget.type === 'team' ? 'Team Member' : deleteTarget.type === 'value' ? 'Company Value' : deleteTarget.type === 'stat' ? 'Metric' : 'Paragraph'}?`}
          message={`This will permanently delete "${deleteTarget.title}". This cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
