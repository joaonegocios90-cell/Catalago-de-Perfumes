"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type SettingsInput = {
  whatsapp_ddd: string | null;
  whatsapp_phone: string | null;
  whatsapp_message_template: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  tiktok_url: string | null;
};

export async function updateSettings(input: SettingsInput) {
  const supabase = createClient();
  const { error } = await supabase.from("settings").update(input).eq("id", 1);
  if (error) return { error: error.message };

  revalidatePath("/configuracoes");
  return { success: true };
}
