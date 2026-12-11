'use client';

import React, { useEffect, useRef } from 'react';
import { Trash2, CheckCircle2 } from 'lucide-react';

export interface AdminConfirmModalProps {
  isOpen: boolean;
  type?: 'update' | 'delete';
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export function AdminConfirmModal({
  isOpen,
  type = 'update',
  title,
  message,
  confirmText,
  cancelText = 'Cancel',
  isLoading = false,
  onConfirm,
  onCancel,
}: AdminConfirmModalProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const confirmInProgressRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    cancelButtonRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) {
        onCancel();
        return;
      }

      if (e.key !== 'Tab') return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusableElements = dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];

      if (!first || !last) {
        e.preventDefault();
        dialog.focus();
      } else if (!dialog.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus();
    };
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    if (isLoading || confirmInProgressRef.current) return;
    confirmInProgressRef.current = true;
    try {
      await onConfirm();
    } finally {
      confirmInProgressRef.current = false;
    }
  };

  const isDelete = type === 'delete';
  const defaultTitle = isDelete ? 'Delete this item?' : 'Save these changes?';
  const defaultMessage = isDelete
    ? 'This item will be permanently deleted. This cannot be undone.'
    : 'Save these changes now?';
  const defaultConfirmText = isDelete ? 'Delete item' : 'Save changes';
  const loadingText = isDelete ? 'Deleting...' : 'Saving...';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150 sm:p-6">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="admin-confirm-title"
        aria-describedby="admin-confirm-message"
        aria-busy={isLoading}
        className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto no-scrollbar bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 text-center space-y-4 sm:p-6"
      >
        {/* Animated Icon Header */}
        <div
          aria-hidden="true"
          className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center shadow-lg transition-transform ${
            isDelete
              ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 shadow-rose-500/20'
              : 'bg-sky-100 dark:bg-sky-950/80 text-sky-600 dark:text-sky-400 shadow-sky-500/20'
          }`}
        >
          {isDelete ? (
            <Trash2 className="w-7 h-7" />
          ) : (
            <CheckCircle2 className="w-7 h-7" />
          )}
        </div>

        <div>
          <h3 id="admin-confirm-title" className="text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
            {title || defaultTitle}
          </h3>
          <p id="admin-confirm-message" className="mt-1.5 break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {message || defaultMessage}
          </p>
        </div>

        <div className="flex flex-col items-stretch justify-center gap-2 pt-2 sm:flex-row sm:items-center sm:gap-3">
          <button
            ref={cancelButtonRef}
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="min-h-11 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 sm:w-auto"
          >
            {cancelText}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={handleConfirm}
            className={`min-h-11 w-full rounded-xl px-6 py-2.5 text-sm font-bold text-white shadow-md transition-all sm:w-auto ${
              isDelete
                ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/30 active:scale-95'
                : 'bg-sky-600 hover:bg-sky-700 shadow-sky-600/30 active:scale-95'
            }`}
          >
            <span aria-live="polite">
              {isLoading ? loadingText : (confirmText || defaultConfirmText)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
