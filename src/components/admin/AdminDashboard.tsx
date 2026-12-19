"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ExternalLink,
  FolderKanban,
  Images,
  Inbox,
  LogOut,
  Package,
  Plus,
  Settings,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import type { Category, Lead, LeadStatus, MediaItem, Product, Project, SiteSettings } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { formatMskDateTime } from "@/lib/validation";

type Tab = "leads" | "products" | "categories" | "projects" | "settings";

interface Props {
  username: string;
  initialLeads: Lead[];
  initialCategories: Category[];
  initialProducts: Product[];
  initialProjects: Project[];
  initialSettings: SiteSettings;
}

const STATUS_LABELS: Record<LeadStatus, { label: string; color: string }> = {
  new: { label: "Новая", color: "bg-[#B86B43]/15 text-[#B86B43]" },
  in_progress: { label: "В работе", color: "bg-amber-100 text-amber-800" },
  done: { label: "Завершена", color: "bg-emerald-100 text-emerald-800" },
  archived: { label: "Архив", color: "bg-stone-200 text-stone-600" },
};

function getLeadTypeBadge(lead: Lead): { label: string; color: string } {
  const src = (lead.source || "").toLowerCase();
  if (src.includes("карточка товара") || src.includes("страница категории")) {
    return { label: "По товару", color: "bg-sky-50 text-sky-800 border border-sky-200" };
  }
  if (src.includes("калькулятор")) {
    return { label: "Калькулятор", color: "bg-violet-50 text-violet-800 border border-violet-200" };
  }
  if (src.includes("шапка") || src.includes("мобильное меню") || src.includes("монтаж")) {
    return { label: "Замер / выезд", color: "bg-emerald-50 text-emerald-800 border border-emerald-200" };
  }
  return { label: "Обратная связь", color: "bg-stone-100 text-stone-700 border border-stone-200" };
}

export function AdminDashboard({
  username,
  initialLeads,
  initialCategories,
  initialProducts,
  initialProjects,
  initialSettings,
}: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("leads");
  const [leadFilter, setLeadFilter] = useState<"active" | "all" | LeadStatus>("active");
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [toast, setToast] = useState("");
  const [uploading, setUploading] = useState(false);

  // Editing states
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [editingProject, setEditingProject] = useState<Partial<Project> | null>(null);
  const [newPassword, setNewPassword] = useState("");

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  }

  function scrollToEditor() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function uploadMediaFile(file: File): Promise<{ kind: "image" | "video"; url: string; thumb_url: string } | null> {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Ошибка загрузки файла");
        return null;
      }
      showToast(data.kind === "image" ? "Фото сжато в WebP и загружено" : "Видео загружено");
      return data;
    } catch {
      showToast("Ошибка сети при загрузке");
      return null;
    } finally {
      setUploading(false);
    }
  }

  // --- LEADS ---
  async function updateLeadStatus(id: number, status: LeadStatus) {
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      showToast("Статус заявки обновлён");
    }
  }

  async function updateLeadNotes(id: number, notes: string) {
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes }),
    });
    if (res.ok) {
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, notes } : l)));
      showToast("Заметка сохранена");
    }
  }

  async function deleteLead(id: number) {
    if (!confirm("Удалить эту заявку?")) return;
    const res = await fetch(`/api/admin/leads/${id}`, { method: "DELETE" });
    if (res.ok) {
      setLeads((prev) => prev.filter((l) => l.id !== id));
      showToast("Заявка удалена");
    }
  }

  // --- PRODUCTS ---
  async function refreshProducts() {
    const res = await fetch("/api/admin/products");
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products || []);
    }
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProduct) return;
    const isEdit = Boolean(editingProduct.id);
    const url = isEdit ? `/api/admin/products/${editingProduct.id}` : "/api/admin/products";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category_id: editingProduct.category_id || categories[0]?.id,
        name: editingProduct.name || "",
        slug: editingProduct.slug || "",
        short_desc: editingProduct.short_desc || "",
        full_desc: editingProduct.full_desc || "",
        price_from: Number(editingProduct.price_from || 0),
        image_url: editingProduct.image_url || "",
        specs: (editingProduct.specs || []).filter((s) => s.label.trim() || s.value.trim()),
        options: (editingProduct.options || []).map((s) => s.trim()).filter(Boolean),
        media: editingProduct.media || [],
        is_featured: Boolean(editingProduct.is_featured),
        is_active: editingProduct.is_active !== 0,
        sort_order: Number(editingProduct.sort_order || 10),
      }),
    });

    if (res.ok) {
      await refreshProducts();
      setEditingProduct(null);
      showToast(isEdit ? "Товар обновлён" : "Товар добавлен");
    } else {
      const data = await res.json();
      showToast(data.error || "Ошибка сохранения товара");
    }
  }

  async function deleteProduct(id: number) {
    if (!confirm("Удалить этот товар из каталога?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("Товар удалён");
    }
  }

  // --- CATEGORIES ---
  async function refreshCategories() {
    const res = await fetch("/api/admin/categories");
    if (res.ok) {
      const data = await res.json();
      setCategories(data.categories || []);
    }
  }

  async function saveCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!editingCategory) return;
    const isEdit = Boolean(editingCategory.id);
    const url = isEdit ? `/api/admin/categories/${editingCategory.id}` : "/api/admin/categories";
    const res = await fetch(url, {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editingCategory.name || "",
        short_name: editingCategory.short_name || editingCategory.name || "",
        slug: editingCategory.slug || "",
        description: editingCategory.description || "",
        price_from: Number(editingCategory.price_from || 0),
        image_url: editingCategory.image_url || "",
        sort_order: Number(editingCategory.sort_order || 10),
        is_active: editingCategory.is_active !== 0,
      }),
    });
    if (res.ok) {
      await refreshCategories();
      setEditingCategory(null);
      showToast(isEdit ? "Категория сохранена" : "Категория создана");
    } else {
      const data = await res.json();
      showToast(data.error || "Ошибка сохранения");
    }
  }

  async function deleteCategory(id: number) {
    if (!confirm("Удалить категорию и все её товары?")) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      await refreshCategories();
      await refreshProducts();
      showToast("Категория удалена");
    }
  }

  // --- PROJECTS ---
  async function refreshProjects() {
    const res = await fetch("/api/admin/projects");
    if (res.ok) {
      const data = await res.json();
      setProjects(data.projects || []);
    }
  }

  async function saveProject(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProject) return;
    const isEdit = Boolean(editingProject.id);
    const url = isEdit ? `/api/admin/projects/${editingProject.id}` : "/api/admin/projects";
    const res = await fetch(url, {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editingProject.title || "",
        category_id: editingProject.category_id || null,
        location: editingProject.location || "Санкт-Петербург",
        year: editingProject.year || "2026",
        description: editingProject.description || "",
        cover_url: editingProject.cover_url || "",
        video_url: editingProject.video_url || "",
        is_active: editingProject.is_active !== 0,
      }),
    });
    if (res.ok) {
      await refreshProjects();
      setEditingProject(null);
      showToast(isEdit ? "Проект обновлён" : "Проект добавлен");
    } else {
      showToast("Ошибка сохранения проекта");
    }
  }

  async function deleteProject(id: number) {
    if (!confirm("Удалить проект из портфолио?")) return;
    const res = await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      showToast("Проект удалён");
    }
  }

  // --- SETTINGS ---
  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        settings,
        new_password: newPassword.trim() || undefined,
      }),
    });
    if (res.ok) {
      setNewPassword("");
      showToast("Настройки сохранены");
    } else {
      showToast("Ошибка сохранения настроек");
    }
  }

  const newLeadsCount = leads.filter((l) => l.status === "new").length;
  const activeLeadsCount = leads.filter((l) => l.status === "new" || l.status === "in_progress").length;
  const inProgressCount = leads.filter((l) => l.status === "in_progress").length;
  const doneCount = leads.filter((l) => l.status === "done").length;
  const archivedCount = leads.filter((l) => l.status === "archived").length;

  const filteredLeads = leads.filter((l) => {
    if (leadFilter === "all") return true;
    if (leadFilter === "active") return l.status === "new" || l.status === "in_progress";
    return l.status === leadFilter;
  });

  return (
    <div className="min-h-dvh bg-[#F7F5F2] text-[#181A1B]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E6E1D9] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-[#181A1B] px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
              Админ
            </span>
            <span className="text-sm font-bold text-[#181A1B]">Маркиза ТД</span>
            <span className="hidden text-xs text-[#66635E] sm:inline">({username})</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6E1D9] px-3 py-2 text-xs font-semibold text-[#181A1B] hover:bg-[#F7F5F2]"
            >
              На сайт
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F7F5F2] px-3 py-2 text-xs font-semibold text-[#66635E] hover:bg-red-50 hover:text-red-700 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Выйти
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6">
          {[
            { id: "leads" as Tab, label: "Заявки", icon: Inbox, badge: newLeadsCount },
            { id: "products" as Tab, label: "Товары", icon: Package, badge: products.length },
            { id: "categories" as Tab, label: "Категории", icon: FolderKanban },
            { id: "projects" as Tab, label: "Портфолио", icon: Images },
            { id: "settings" as Tab, label: "Настройки", icon: Settings },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                tab === item.id
                  ? "bg-[#181A1B] text-white"
                  : "text-[#66635E] hover:bg-[#F7F5F2] hover:text-[#181A1B]"
              }`}
            >
              <item.icon className="h-4 w-4" />
              <span>{item.label}</span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    tab === item.id ? "bg-[#B86B43] text-white" : "bg-[#E6E1D9] text-[#181A1B]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-[#181A1B] px-5 py-3 text-sm font-medium text-white shadow-xl">
          <Check className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* ================= LEADS TAB ================= */}
        {tab === "leads" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h1 className="text-2xl font-extrabold">Поступившие заявки ({leads.length})</h1>
            </div>

            {/* Status filter pills */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: "active" as const, label: "Активные", count: activeLeadsCount },
                { id: "new" as const, label: "Новые", count: newLeadsCount },
                { id: "in_progress" as const, label: "В работе", count: inProgressCount },
                { id: "done" as const, label: "Завершённые", count: doneCount },
                { id: "archived" as const, label: "Архив", count: archivedCount },
                { id: "all" as const, label: "Все", count: leads.length },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setLeadFilter(f.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    leadFilter === f.id
                      ? "bg-[#181A1B] text-white"
                      : "border border-[#E6E1D9] bg-white text-[#181A1B] hover:border-[#B86B43]"
                  }`}
                >
                  <span>{f.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      leadFilter === f.id ? "bg-[#B86B43] text-white" : "bg-[#F7F5F2] text-[#66635E]"
                    }`}
                  >
                    {f.count}
                  </span>
                </button>
              ))}
            </div>

            {filteredLeads.length === 0 ? (
              <div className="rounded-3xl border border-[#E6E1D9] bg-white p-10 text-center text-sm text-[#66635E]">
                {leads.length === 0
                  ? "Заявок пока нет. Все обращения с форм сайта будут появляться здесь и дублироваться на почту."
                  : "В этой категории пока нет заявок."}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredLeads.map((lead) => {
                  const typeBadge = getLeadTypeBadge(lead);
                  return (
                  <div
                    key={lead.id}
                    className="overflow-hidden rounded-2xl border border-[#E6E1D9] bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#66635E]">#{lead.id}</span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              STATUS_LABELS[lead.status]?.color || STATUS_LABELS.new.color
                            }`}
                          >
                            {STATUS_LABELS[lead.status]?.label || lead.status}
                          </span>
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${typeBadge.color}`}>
                            {typeBadge.label}
                          </span>
                          <span className="break-words [overflow-wrap:anywhere] text-xs text-[#66635E]">
                            {lead.source}
                          </span>
                          <span className="text-xs text-[#66635E]">· {formatMskDateTime(lead.created_at)}</span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                          <span className="break-words [overflow-wrap:anywhere] text-lg font-bold">{lead.name}</span>
                          <a href={`tel:${lead.phone}`} className="whitespace-nowrap text-base font-bold text-[#B86B43] hover:underline">
                            {lead.phone}
                          </a>
                          {lead.email && (
                            <span className="break-all text-sm text-[#66635E]">{lead.email}</span>
                          )}
                        </div>
                        {lead.product_name && (
                          <div className="mt-2 break-words [overflow-wrap:anywhere] text-sm font-semibold text-[#181A1B]">
                            Система: {lead.product_name}
                          </div>
                        )}
                        {lead.details && Object.keys(lead.details).length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-2">
                            {Object.entries(lead.details).map(([k, v]) => (
                              <span key={k} className="break-words [overflow-wrap:anywhere] rounded-lg bg-[#F7F5F2] px-2.5 py-1 text-xs text-[#181A1B]">
                                {k}: <strong>{v}</strong>
                              </span>
                            ))}
                          </div>
                        )}
                        {lead.comment && (
                          <p className="mt-2 whitespace-pre-wrap break-words [overflow-wrap:anywhere] rounded-xl bg-[#F7F5F2]/80 p-3 text-sm text-[#181A1B]/85">
                            {lead.comment}
                          </p>
                        )}
                        <div className="mt-3 flex items-center gap-2">
                          <input
                            type="text"
                            defaultValue={lead.notes || ""}
                            placeholder="Заметка для себя (например: перезвонить весной, VIP-клиент)..."
                            onBlur={(e) => {
                              const next = e.target.value.trim();
                              if (next !== (lead.notes || "").trim()) {
                                updateLeadNotes(lead.id, next);
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.currentTarget.blur();
                              }
                            }}
                            className="w-full max-w-lg rounded-xl border border-dashed border-[#E6E1D9] bg-transparent px-3 py-1.5 text-xs text-[#181A1B] placeholder:text-[#66635E]/70 outline-none transition focus:border-[#B86B43] focus:bg-[#F7F5F2]/50"
                          />
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <select
                          value={lead.status}
                          onChange={(e) => updateLeadStatus(lead.id, e.target.value as LeadStatus)}
                          className="rounded-xl border border-[#E6E1D9] bg-[#F7F5F2] px-3 py-2 text-xs font-semibold outline-none focus:border-[#B86B43]"
                        >
                          <option value="new">Новая</option>
                          <option value="in_progress">В работе</option>
                          <option value="done">Завершена</option>
                          <option value="archived">Архив</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => deleteLead(lead.id)}
                          aria-label="Удалить заявку"
                          className="rounded-xl p-2 text-[#66635E] hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= PRODUCTS TAB ================= */}
        {tab === "products" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="text-2xl font-extrabold">Товары и модели ({products.length})</h1>
              <button
                type="button"
                onClick={() =>
                  setEditingProduct({
                    category_id: categories[0]?.id,
                    name: "",
                    short_desc: "",
                    full_desc: "",
                    price_from: 0,
                    image_url: "",
                    specs: [{ label: "Каркас", value: "" }],
                    options: [],
                    media: [],
                    is_featured: 1,
                    is_active: 1,
                    sort_order: 10,
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#B86B43] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#A15A35] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Добавить товар
              </button>
            </div>

            {editingProduct && (
              <form
                onSubmit={saveProduct}
                className="rounded-3xl border border-[#B86B43]/40 bg-white p-6 shadow-sm space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold">
                    {editingProduct.id ? "Редактировать товар" : "Новый товар"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="text-xs font-semibold text-[#66635E] hover:text-[#181A1B]"
                  >
                    Отмена
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="block text-xs font-semibold">Название *</label>
                      <span className="text-[11px] text-[#66635E]">
                        {(editingProduct.name || "").length}/120
                      </span>
                    </div>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={editingProduct.name || ""}
                      onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                      className="w-full rounded-xl border border-[#E6E1D9] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Категория *</label>
                    <select
                      value={editingProduct.category_id || categories[0]?.id || ""}
                      onChange={(e) => setEditingProduct({ ...editingProduct, category_id: Number(e.target.value) })}
                      className="w-full rounded-xl border border-[#E6E1D9] px-3.5 py-2.5 text-sm"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.short_name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Цена «от» (₽)</label>
                    <input
                      type="number"
                      min={0}
                      max={99999999}
                      value={editingProduct.price_from || 0}
                      onChange={(e) => setEditingProduct({ ...editingProduct, price_from: Number(e.target.value) })}
                      className="w-full rounded-xl border border-[#E6E1D9] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="block text-xs font-semibold">Краткое описание (для карточки)</label>
                      <span
                        className={`text-[11px] ${
                          (editingProduct.short_desc || "").length >= 170 ? "font-semibold text-[#B86B43]" : "text-[#66635E]"
                        }`}
                      >
                        {(editingProduct.short_desc || "").length}/180
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      maxLength={180}
                      placeholder="1–2 предложения: главные преимущества модели (до 180 символов)"
                      value={editingProduct.short_desc || ""}
                      onChange={(e) => setEditingProduct({ ...editingProduct, short_desc: e.target.value })}
                      className="w-full rounded-xl border border-[#E6E1D9] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="block text-xs font-semibold">Полное описание</label>
                      <span className="text-[11px] text-[#66635E]">
                        {(editingProduct.full_desc || "").length}/3000
                      </span>
                    </div>
                    <textarea
                      rows={4}
                      maxLength={3000}
                      placeholder="Подробное описание конструкции, материалов, комплектации и применения"
                      value={editingProduct.full_desc || ""}
                      onChange={(e) => setEditingProduct({ ...editingProduct, full_desc: e.target.value })}
                      className="w-full rounded-xl border border-[#E6E1D9] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                {/* Photo & Video Upload (WebP auto-compression) */}
                <div className="rounded-2xl bg-[#F7F5F2] p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold">Главное фото и галерея (фото сжимаются в WebP автоматически)</div>
                      <div className="text-[11px] text-[#66635E]">Можно загружать прямо с телефона: JPG, PNG, HEIC, MP4, MOV</div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#181A1B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#242729]">
                        <Upload className="h-3.5 w-3.5" />
                        {uploading ? "Загрузка..." : "Главное фото"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploading}
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const uploaded = await uploadMediaFile(f);
                            if (uploaded) {
                              setEditingProduct((prev) => (prev ? { ...prev, image_url: uploaded.url } : prev));
                            }
                            e.target.value = "";
                          }}
                        />
                      </label>

                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#181A1B] bg-white px-3.5 py-2 text-xs font-semibold text-[#181A1B] hover:bg-[#F7F5F2]">
                        <Video className="h-3.5 w-3.5" />
                        + Фото / Видео в галерею
                        <input
                          type="file"
                          accept="image/*,video/*"
                          className="hidden"
                          disabled={uploading}
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const uploaded = await uploadMediaFile(f);
                            if (uploaded) {
                              setEditingProduct((prev) => {
                                if (!prev) return prev;
                                const nextMedia: MediaItem[] = [
                                  ...(prev.media || []),
                                  {
                                    id: Date.now(),
                                    entity_type: "product",
                                    entity_id: prev.id || 0,
                                    kind: uploaded.kind,
                                    url: uploaded.url,
                                    thumb_url: uploaded.thumb_url,
                                    alt: prev.name || "",
                                    sort_order: (prev.media || []).length,
                                  },
                                ];
                                return { ...prev, media: nextMedia };
                              });
                            }
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {editingProduct.image_url && (
                      <div className="relative h-20 w-28 overflow-hidden rounded-xl border-2 border-[#B86B43] bg-white">
                        <img src={editingProduct.image_url} alt="Обложка" className="h-full w-full object-cover" />
                        <span className="absolute bottom-0 left-0 right-0 bg-[#B86B43] px-1 text-center text-[10px] font-bold text-white">
                          Обложка
                        </span>
                      </div>
                    )}
                    {(editingProduct.media || []).map((m, idx) => (
                      <div key={`${m.url}-${idx}`} className="relative h-20 w-28 overflow-hidden rounded-xl border border-[#E6E1D9] bg-black">
                        {m.kind === "video" ? (
                          <div className="flex h-full items-center justify-center text-xs font-semibold text-white">
                            Видео
                          </div>
                        ) : (
                          <img src={m.thumb_url || m.url} alt="" className="h-full w-full object-cover" />
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProduct((prev) =>
                              prev ? { ...prev, media: (prev.media || []).filter((_, i) => i !== idx) } : prev
                            )
                          }
                          className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white hover:bg-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Specs */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold">Характеристики</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct({
                          ...editingProduct,
                          specs: [...(editingProduct.specs || []), { label: "", value: "" }],
                        })
                      }
                      className="text-xs font-semibold text-[#B86B43]"
                    >
                      + Добавить строку
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(editingProduct.specs || []).map((s, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Параметр (например: Привод)"
                          value={s.label}
                          onChange={(e) => {
                            const next = [...(editingProduct.specs || [])];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setEditingProduct({ ...editingProduct, specs: next });
                          }}
                          className="w-1/2 rounded-xl border border-[#E6E1D9] px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Значение (например: Somfy)"
                          value={s.value}
                          onChange={(e) => {
                            const next = [...(editingProduct.specs || [])];
                            next[idx] = { ...next[idx], value: e.target.value };
                            setEditingProduct({ ...editingProduct, specs: next });
                          }}
                          className="w-1/2 rounded-xl border border-[#E6E1D9] px-3 py-2 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProduct({
                              ...editingProduct,
                              specs: (editingProduct.specs || []).filter((_, i) => i !== idx),
                            })
                          }
                          className="rounded-xl px-2 text-[#66635E] hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Options (textarea line-by-line) */}
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Доступные опции (каждая с новой строки)
                  </label>
                  <textarea
                    rows={4}
                    value={(editingProduct.options || []).join("\n")}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        options: e.target.value.split("\n"),
                      })
                    }
                    className="w-full rounded-xl border border-[#E6E1D9] px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct.is_featured)}
                      onChange={(e) => setEditingProduct({ ...editingProduct, is_featured: e.target.checked ? 1 : 0 })}
                      className="h-4 w-4 accent-[#B86B43]"
                    />
                    Показывать на главной (хит)
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.is_active !== 0}
                      onChange={(e) => setEditingProduct({ ...editingProduct, is_active: e.target.checked ? 1 : 0 })}
                      className="h-4 w-4 accent-[#B86B43]"
                    />
                    Опубликован на сайте
                  </label>
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="rounded-xl bg-[#B86B43] px-6 py-3 text-sm font-semibold text-white hover:bg-[#A15A35] cursor-pointer"
                  >
                    Сохранить товар
                  </button>
                </div>
              </form>
            )}

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#E6E1D9] bg-white"
                >
                  <div className="relative h-40 bg-[#EAE6E1]">
                    <img
                      src={p.image_url || "/placeholders/pergola.jpg"}
                      alt={p.name}
                      className="h-full w-full object-cover"
                    />
                    {!p.is_active && (
                      <span className="absolute left-3 top-3 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-bold text-white">
                        Скрыт
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#B86B43]">
                      {p.category_name}
                    </div>
                    <h3 className="mt-1 font-bold">{p.name}</h3>
                    <div className="mt-1 text-sm font-semibold text-[#181A1B]">
                      {formatPrice(p.price_from)}
                    </div>
                    <div className="mt-auto flex items-center gap-2 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(p);
                          scrollToEditor();
                        }}
                        className="flex-1 rounded-xl bg-[#F7F5F2] py-2 text-xs font-semibold hover:bg-[#181A1B] hover:text-white cursor-pointer"
                      >
                        Редактировать
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="rounded-xl p-2 text-[#66635E] hover:bg-red-50 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= CATEGORIES TAB ================= */}
        {tab === "categories" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-extrabold">Категории каталога ({categories.length})</h1>
              <button
                type="button"
                onClick={() =>
                  setEditingCategory({
                    name: "",
                    short_name: "",
                    description: "",
                    price_from: 0,
                    image_url: "",
                    sort_order: categories.length + 1,
                    is_active: 1,
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#B86B43] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#A15A35] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Добавить категорию
              </button>
            </div>

            {editingCategory && (
              <form
                onSubmit={saveCategory}
                className="rounded-3xl border border-[#B86B43]/40 bg-white p-6 space-y-4"
              >
                <div className="flex justify-between">
                  <h2 className="font-bold">
                    {editingCategory.id ? "Редактировать категорию" : "Новая категория"}
                  </h2>
                  <button type="button" onClick={() => setEditingCategory(null)} className="text-xs text-[#66635E]">
                    Отмена
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Полное название *</label>
                    <input
                      type="text"
                      required
                      value={editingCategory.name || ""}
                      onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                      className="w-full rounded-xl border border-[#E6E1D9] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Короткое (для меню) *</label>
                    <input
                      type="text"
                      required
                      value={editingCategory.short_name || ""}
                      onChange={(e) => setEditingCategory({ ...editingCategory, short_name: e.target.value })}
                      className="w-full rounded-xl border border-[#E6E1D9] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Цена «от» (₽)</label>
                    <input
                      type="number"
                      value={editingCategory.price_from || 0}
                      onChange={(e) => setEditingCategory({ ...editingCategory, price_from: Number(e.target.value) })}
                      className="w-full rounded-xl border border-[#E6E1D9] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Описание</label>
                  <textarea
                    rows={2}
                    value={editingCategory.description || ""}
                    onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                    className="w-full rounded-xl border border-[#E6E1D9] px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#181A1B] px-4 py-2 text-xs font-semibold text-white">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Загрузка..." : "Загрузить обложку (авто-WebP)"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const uploaded = await uploadMediaFile(f);
                        if (uploaded) {
                          setEditingCategory((prev) => (prev ? { ...prev, image_url: uploaded.url } : prev));
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {editingCategory.image_url && (
                    <img src={editingCategory.image_url} alt="" className="h-14 w-20 rounded-lg object-cover" />
                  )}
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-[#B86B43] px-6 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  Сохранить
                </button>
              </form>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center gap-4 rounded-2xl border border-[#E6E1D9] bg-white p-4">
                  <img
                    src={cat.image_url || "/placeholders/pergola.jpg"}
                    alt={cat.name}
                    className="h-20 w-24 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold">{cat.short_name}</div>
                    <div className="text-xs text-[#66635E] truncate">{cat.name}</div>
                    <div className="mt-1 text-xs font-semibold text-[#B86B43]">{formatPrice(cat.price_from)}</div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategory(cat);
                        scrollToEditor();
                      }}
                      className="rounded-xl bg-[#F7F5F2] px-3 py-2 text-xs font-semibold hover:bg-[#181A1B] hover:text-white cursor-pointer"
                    >
                      Изм.
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCategory(cat.id)}
                      className="rounded-xl p-2 text-[#66635E] hover:bg-red-50 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= PROJECTS TAB ================= */}
        {tab === "projects" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-extrabold">Портфолио объектов ({projects.length})</h1>
              <button
                type="button"
                onClick={() =>
                  setEditingProject({
                    title: "",
                    category_id: categories[0]?.id || null,
                    location: "Санкт-Петербург",
                    year: String(new Date().getFullYear()),
                    description: "",
                    cover_url: "",
                    video_url: "",
                    is_active: 1,
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#B86B43] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#A15A35] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Добавить проект
              </button>
            </div>

            {editingProject && (
              <form onSubmit={saveProject} className="rounded-3xl border border-[#B86B43]/40 bg-white p-6 space-y-4">
                <div className="flex justify-between">
                  <h2 className="font-bold">
                    {editingProject.id ? "Редактировать проект" : "Новый проект в портфолио"}
                  </h2>
                  <button type="button" onClick={() => setEditingProject(null)} className="text-xs text-[#66635E]">
                    Отмена
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1">Название объекта *</label>
                    <input
                      type="text"
                      required
                      value={editingProject.title || ""}
                      onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                      className="w-full rounded-xl border border-[#E6E1D9] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Направление</label>
                    <select
                      value={editingProject.category_id || ""}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          category_id: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                      className="w-full rounded-xl border border-[#E6E1D9] px-3 py-2 text-sm"
                    >
                      <option value="">Без категории</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.short_name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Город / район</label>
                    <input
                      type="text"
                      value={editingProject.location || ""}
                      onChange={(e) => setEditingProject({ ...editingProject, location: e.target.value })}
                      className="w-full rounded-xl border border-[#E6E1D9] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Описание работы</label>
                  <textarea
                    rows={2}
                    value={editingProject.description || ""}
                    onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                    className="w-full rounded-xl border border-[#E6E1D9] px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#181A1B] px-4 py-2 text-xs font-semibold text-white">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Загрузка..." : "Загрузить фото (авто-WebP)"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const uploaded = await uploadMediaFile(f);
                        if (uploaded) {
                          setEditingProject((prev) => (prev ? { ...prev, cover_url: uploaded.url } : prev));
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#181A1B] bg-white px-4 py-2 text-xs font-semibold text-[#181A1B]">
                    <Video className="h-3.5 w-3.5" />
                    Загрузить видео (MP4/MOV)
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const uploaded = await uploadMediaFile(f);
                        if (uploaded) {
                          setEditingProject((prev) => (prev ? { ...prev, video_url: uploaded.url } : prev));
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {editingProject.cover_url && (
                    <img src={editingProject.cover_url} alt="" className="h-14 w-20 rounded-lg object-cover" />
                  )}
                  {editingProject.video_url && (
                    <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                      Видео прикреплено
                    </span>
                  )}
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-[#B86B43] px-6 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  Сохранить проект
                </button>
              </form>
            )}

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((pr) => (
                <div key={pr.id} className="overflow-hidden rounded-2xl border border-[#E6E1D9] bg-white">
                  <div className="relative h-40 bg-[#EAE6E1]">
                    <img
                      src={pr.cover_url || "/placeholders/pergola.jpg"}
                      alt={pr.title}
                      className="h-full w-full object-cover"
                    />
                    {pr.video_url && (
                      <span className="absolute right-2 top-2 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-bold text-white">
                        Видео
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="text-xs text-[#66635E]">{pr.location}</div>
                    <div className="mt-1 font-bold">{pr.title}</div>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProject(pr);
                          scrollToEditor();
                        }}
                        className="flex-1 rounded-xl bg-[#F7F5F2] py-2 text-xs font-semibold hover:bg-[#181A1B] hover:text-white cursor-pointer"
                      >
                        Редактировать
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProject(pr.id)}
                        className="rounded-xl p-2 text-[#66635E] hover:bg-red-50 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= SETTINGS TAB ================= */}
        {tab === "settings" && (
          <form onSubmit={saveSettings} className="max-w-3xl space-y-6">
            <h1 className="text-2xl font-extrabold">Настройки сайта, контактов и уведомлений</h1>

            <div className="rounded-3xl border border-[#E6E1D9] bg-white p-6 space-y-4">
              <h2 className="text-base font-bold">Контакты и мессенджеры</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { key: "phone_1", label: "Основной телефон" },
                  { key: "phone_2", label: "Телефон 2" },
                  { key: "phone_3", label: "Телефон 3" },
                  { key: "max_phone", label: "Мессенджер MAX (номер)" },
                  { key: "max_url", label: "Ссылка на профиль MAX (max.ru/u/...)" },
                  { key: "email_1", label: "Email 1" },
                  { key: "email_2", label: "Email 2" },
                  { key: "city", label: "Город" },
                  { key: "work_hours", label: "График работы" },
                  { key: "vk_url", label: "Ссылка на ВКонтакте" },
                  { key: "telegram_url", label: "Ссылка на Telegram" },
                  { key: "whatsapp_url", label: "Ссылка на WhatsApp" },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-xs font-semibold mb-1">{f.label}</label>
                    <input
                      type="text"
                      value={settings[f.key as keyof SiteSettings] || ""}
                      onChange={(e) =>
                        setSettings({ ...settings, [f.key]: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#E6E1D9] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Адрес офиса / шоурума</label>
                  <input
                    type="text"
                    value={settings.address}
                    onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                    className="w-full rounded-xl border border-[#E6E1D9] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-[#E6E1D9] bg-white p-6 space-y-4">
              <h2 className="text-base font-bold">Уведомления о заявках (Почта и Telegram)</h2>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Почты для получения заявок (через запятую)
                </label>
                <input
                  type="text"
                  value={settings.leads_email_to}
                  onChange={(e) => setSettings({ ...settings, leads_email_to: e.target.value })}
                  placeholder="markiza_td@bk.ru,info@markizatd.ru"
                  className="w-full rounded-xl border border-[#E6E1D9] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">Telegram Bot Token (опционально)</label>
                  <input
                    type="text"
                    value={settings.telegram_bot_token}
                    onChange={(e) => setSettings({ ...settings, telegram_bot_token: e.target.value })}
                    placeholder="123456:ABC-DEF..."
                    className="w-full rounded-xl border border-[#E6E1D9] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Telegram Chat ID</label>
                  <input
                    type="text"
                    value={settings.telegram_chat_id}
                    onChange={(e) => setSettings({ ...settings, telegram_chat_id: e.target.value })}
                    placeholder="123456789"
                    className="w-full rounded-xl border border-[#E6E1D9] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-[#E6E1D9] bg-white p-6 space-y-4">
              <h2 className="text-base font-bold">Смена пароля администратора</h2>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Новый пароль (оставьте пустым, если менять не нужно)
                </label>
                <input
                  type="password"
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Минимум 6 символов"
                  className="w-full rounded-xl border border-[#E6E1D9] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="rounded-xl bg-[#B86B43] px-8 py-3.5 text-sm font-semibold text-white hover:bg-[#A15A35] cursor-pointer"
            >
              Сохранить настройки
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
