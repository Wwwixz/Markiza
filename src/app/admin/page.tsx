import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getCategories, getLeads, getProducts, getProjects, getSettings } from "@/lib/db";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const leads = getLeads();
  const categories = getCategories(false);
  const products = getProducts({ onlyActive: false });
  const projects = getProjects(false);
  const settings = getSettings();

  return (
    <AdminDashboard
      username={session.username}
      initialLeads={leads}
      initialCategories={categories}
      initialProducts={products}
      initialProjects={projects}
      initialSettings={settings}
    />
  );
}
