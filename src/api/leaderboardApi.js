// ─────────────────────────────────────────────
// طبقة بيانات المتصدرين — لا UI هنا أبداً
// ─────────────────────────────────────────────
import { supabase } from "./supabaseClient";

export async function fetchLeaderboard() {
  const { data, error } = await supabase
    .from("prediction_leaderboard")
    .select("*")
    .order("rank", { ascending: true })
    .limit(100);

  if (error) throw new Error(error.message);
  return data;
}

export async function fetchUserRank(userId) {
  const { data, error } = await supabase
    .from("prediction_leaderboard")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw new Error(error.message);
  return data;
}
