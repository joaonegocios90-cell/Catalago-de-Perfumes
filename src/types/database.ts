export type Category = {
  id: string;
  name: string;
  slug: string;
  created_at: string;
};

export type Product = {
  id: string;
  name: string;
  brand: string;
  category_id: string | null;
  volume_ml: number | null;
  sku: string | null;
  barcode: string | null;

  purchase_price: number | null;
  sale_price: number;
  promo_price: number | null;
  promo_start: string | null;
  promo_end: string | null;
  installments_text: string | null;

  stock_qty: number;
  stock_min: number;
  available: boolean;

  description: string | null;
  olfactory_family: string | null;
  top_notes: string | null;
  heart_notes: string | null;
  base_notes: string | null;
  occasion: string | null;
  longevity: string | null;
  projection: string | null;

  is_original: boolean;
  is_imported: boolean;
  is_masculine: boolean;
  is_feminine: boolean;
  is_unisex: boolean;
  is_launch: boolean;
  is_promo: boolean;
  is_bestseller: boolean;
  is_featured: boolean;

  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;

  views_count: number;
  whatsapp_clicks: number;

  created_at: string;
  updated_at: string;

  categories?: Category | null;
  product_images?: ProductImage[];
};

export type ProductImage = {
  id: string;
  product_id: string;
  url: string;
  is_main: boolean;
  position: number;
  created_at: string;
};

export type Banner = {
  id: string;
  image_url: string | null;
  title: string | null;
  subtitle: string | null;
  button_text: string | null;
  button_link: string | null;
  active: boolean;
  position: number;
  created_at: string;
  updated_at: string;
};

export type Settings = {
  id: number;
  whatsapp_ddd: string | null;
  whatsapp_phone: string | null;
  whatsapp_message_template: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  tiktok_url: string | null;
  updated_at: string;
};
