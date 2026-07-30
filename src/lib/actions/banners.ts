"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type BannerInput = {
  image_url: string | null;
  title: string | null;
  subtitle: string | null;
  button_text: string | null;
  button_link: string | null;
  active: boolean;
};

export async function upsertBanner(id: string | null, input: BannerInput) {
  const supabase = createClient();

  if (id) {
    const { error } = await supabase.from("banners").update(input).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("banners").insert(input);
    if (error) return { error: error.message };
  }

  revalidatePath("/banners");
  return { success: true };
}

export async function deleteBanner(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("banners").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/banners");
  return { success: true };
}
