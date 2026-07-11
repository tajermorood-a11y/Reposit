// ─────────────────────────────────────────────
// طبقة بيانات المباريات — لا UI هنا أبداً
// ─────────────────────────────────────────────
import { supabase } from "./supabaseClient";

export async function fetchTodayMatches() {
  const today = new Date().toISOString().split("T")[0];
  const { data, error } = await supabase
    .from("matches")
    .select("*")
    .eq("match_date", today)
    .order("match_time");

  if (error) throw new Error(error.message);
  return data;
}

export async function fetchAllMatches() {
  const { data, error } = await supabase
    .from("matches")
    .select("*")
    .order("match_date", { ascending: true })
    .order("match_time", { ascending: true });

  if (error) throw new Error(error.message);
  return data;
}

export async function fetchMatchById(matchId) {
  const { data, error } = await supabase
    .from("matches")
    .select("*")
    .eq("id", matchId)
    .single();

  if (error) throw new Error(error.message);
  return data;
}
