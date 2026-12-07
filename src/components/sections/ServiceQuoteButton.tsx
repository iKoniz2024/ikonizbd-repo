'use client';

import React from 'react';
import { useModal } from '@/lib/context/ModalContext';

interface ServiceQuoteButtonProps {
  label: string;
  serviceTitle?: string;
  className?: string;
}

export function ServiceQuoteButton({ label, serviceTitle, className }: ServiceQuoteButtonProps) {
  const { openQuoteModal } = useModal();

  return (
    <button type="button" onClick={() => openQuoteModal(serviceTitle)} className={className}>
      {label}
    </button>
  );
}