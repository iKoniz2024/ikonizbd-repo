'use client';

import { useState, type FormEvent } from 'react';
import { Check, Loader2, Pencil, Plus, Tags, Trash2, X } from 'lucide-react';
import { AdminConfirmModal } from '@/components/admin/AdminConfirmModal';
import type { CmsCategory, CmsCategoryType } from '@/lib/categories';

interface CategoryCMSViewProps {
  categories: CmsCategory[];
  loading: boolean;
  onSave: (category: {
    id?: string;
    name: string;
    type?: CmsCategoryType;
  }) => Promise<boolean>;
  onToggleStatus: (category: CmsCategory, isActive: boolean) => Promise<boolean>;
  onDelete: (category: CmsCategory) => Promise<boolean>;
}

export function CategoryCMSView({
  categories,
  loading,
  onSave,
  onToggleStatus,
  onDelete,
}: CategoryCMSViewProps) {
  const [editing, setEditing] = useState<CmsCategory | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<CmsCategoryType>('service');
  const [saving, setSaving] = useState(false);
  const [busyCategoryId, setBusyCategoryId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setType('service');
    setModalOpen(true);
  };

  const openEdit = (category: CmsCategory) => {
    setEditing(category);
    setName(category.name);
    setType(category.type);
    setModalOpen(true);
  };

  const saveCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const saved = await onSave({
        id: editing?.id,
        name: name.trim(),
        type: editing ? undefined : type,
      });
      if (saved) setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (category: CmsCategory) => {
    setBusyCategoryId(category.id);
    try {
      await onToggleStatus(category, !category.isActive);
    } finally {
      setBusyCategoryId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (await onDelete(deleteTarget)) setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold">Category Management</h2>
          <p className="text-xs text-slate-500 mt-1">
            Add, edit or deactivate categories for Services and Portfolio.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold sm:w-auto"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-2 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
          Loading categories...
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {([
            { type: 'service', title: 'Service categories', description: 'Used for service listings.' },
            { type: 'portfolio', title: 'Portfolio categories', description: 'Used for portfolio projects.' },
          ] as const).map((group) => {
            const groupCategories = categories.filter((category) => category.type === group.type);
            return (
              <section key={group.type} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    <Tags className="w-4 h-4 text-sky-600" />
                    <h3 className="min-w-0 flex-1 font-bold">{group.title}</h3>
                    <span className="ml-auto whitespace-nowrap text-[11px] text-slate-400">{groupCategories.length} total</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{group.description}</p>
                </div>
                {groupCategories.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500">No categories yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {groupCategories.map((category) => (
                      <li key={category.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{category.name}</p>
                          <span className={`inline-flex mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            category.isActive
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}>
                            {category.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 sm:ml-auto sm:flex-nowrap">
                          <button
                            type="button"
                            disabled={busyCategoryId === category.id}
                            onClick={() => void toggleStatus(category)}
                            className="min-h-11 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-semibold hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800 sm:flex-none"
                          >
                            {busyCategoryId === category.id ? 'Saving...' : category.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(category)}
                            aria-label={`Edit ${category.name}`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(category)}
                            aria-label={`Delete ${category.name}`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-rose-200 dark:border-rose-900/50 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center overflow-hidden bg-slate-950/70 p-3 sm:p-4">
          <form onSubmit={saveCategory} className="max-h-[calc(100dvh-2rem)] w-full max-w-md space-y-5 overflow-y-auto no-scrollbar rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">{editing ? 'Edit Category' : 'Add Category'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close category form" className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            {!editing && (
              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wide">Category Type</span>
                <select
                  value={type}
                  onChange={(event) => setType(event.target.value as CmsCategoryType)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm"
                >
                  <option value="service">Services</option>
                  <option value="portfolio">Portfolio</option>
                </select>
              </label>
            )}
            {editing && (
              <p className="text-xs text-slate-500">Type: {editing.type === 'service' ? 'Services' : 'Portfolio'} (cannot be changed)</p>
            )}
            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide">Category name *</span>
              <input
                autoFocus
                required
                maxLength={80}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter a category name"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </label>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setModalOpen(false)} disabled={saving} className="min-h-11 w-full rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold dark:border-slate-700 sm:w-auto">
                Cancel
              </button>
              <button type="submit" disabled={saving || !name.trim()} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-50 sm:w-auto">
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Category'}
              </button>
            </div>
          </form>
        </div>
      )}

      <AdminConfirmModal
        isOpen={Boolean(deleteTarget)}
        type="delete"
        title="Delete category?"
        message={deleteTarget ? `Delete "${deleteTarget.name}"? Categories currently assigned to content cannot be deleted.` : undefined}
        confirmText="Delete Category"
        isLoading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
