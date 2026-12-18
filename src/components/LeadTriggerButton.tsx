"use client";

import React from "react";
import { useLeadModal, type LeadModalOptions } from "./LeadModal";

interface Props {
  children: React.ReactNode;
  className?: string;
  modalOptions?: LeadModalOptions;
}

export function LeadTriggerButton({ children, className, modalOptions }: Props) {
  const { openLeadModal } = useLeadModal();
  return (
    <button
      type="button"
      onClick={() => openLeadModal(modalOptions)}
      className={className}
    >
      {children}
    </button>
  );
}
