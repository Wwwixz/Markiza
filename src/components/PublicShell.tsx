import React from "react";
import { getCategories, getSettings } from "@/lib/db";
import { LeadModalProvider } from "./LeadModal";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

export function PublicShell({ children }: { children: React.ReactNode }) {
  const settings = getSettings();
  const categories = getCategories(true);

  return (
    <LeadModalProvider>
      <div className="flex min-h-dvh flex-col">
        <SiteHeader settings={settings} />
        <main className="flex-1">{children}</main>
        <SiteFooter settings={settings} categories={categories} />
      </div>
    </LeadModalProvider>
  );
}
