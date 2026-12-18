export interface Category {
  id: number;
  slug: string;
  name: string;
  short_name: string;
  description: string;
  price_from: number;
  image_url: string;
  sort_order: number;
  is_active: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface MediaItem {
  id: number;
  entity_type: "product" | "project";
  entity_id: number;
  kind: "image" | "video";
  url: string;
  thumb_url: string;
  alt: string;
  sort_order: number;
}

export interface Product {
  id: number;
  category_id: number;
  category_slug?: string;
  category_name?: string;
  slug: string;
  name: string;
  short_desc: string;
  full_desc: string;
  price_from: number;
  specs: ProductSpec[];
  options: string[];
  image_url: string;
  is_featured: number;
  is_active: number;
  sort_order: number;
  media?: MediaItem[];
}

export interface Project {
  id: number;
  title: string;
  category_id: number | null;
  category_name?: string;
  location: string;
  year: string;
  description: string;
  cover_url: string;
  video_url: string;
  is_active: number;
  created_at: string;
  media?: MediaItem[];
}

export type LeadStatus = "new" | "in_progress" | "done" | "archived";

export interface Lead {
  id: number;
  source: string;
  name: string;
  phone: string;
  email: string;
  product_name: string;
  details: Record<string, string>;
  comment: string;
  status: LeadStatus;
  notes: string;
  created_at: string;
}

export interface SiteSettings {
  company_name: string;
  phone_1: string;
  phone_2: string;
  phone_3: string;
  email_1: string;
  email_2: string;
  city: string;
  address: string;
  work_hours: string;
  max_phone: string;
  max_url: string;
  vk_url: string;
  telegram_url: string;
  whatsapp_url: string;
  legal_name: string;
  inn: string;
  ogrnip: string;
  leads_email_to: string;
  telegram_bot_token: string;
  telegram_chat_id: string;
}
