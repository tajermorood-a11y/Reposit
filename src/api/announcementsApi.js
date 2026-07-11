// ─────────────────────────────────────────────
// طبقة بيانات الإعلانات — لا UI هنا أبداً
// ─────────────────────────────────────────────
import { supabase } from "./supabaseClient";

export async function fetchActiveAnnouncement() {
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}
