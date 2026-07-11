// ─────────────────────────────────────────────
// طبقة بيانات التوقعات — لا UI هنا أبداً
// ─────────────────────────────────────────────
import { supabase } from "./supabaseClient";

export async function fetchUserPredictions(userId) {
  const { data, error } = await supabase
    .from("predictions")
    .select("*, matches(*)")
    .eq("user_id", userId);

  if (error) throw new Error(error.message);
  return data;
}

export async function submitPrediction({ userId, matchId, predictedHome, predictedAway }) {
  const { data, error } = await supabase
    .from("predictions")
    .upsert(
      {
        user_id:        userId,
        match_id:       matchId,
        predicted_home: predictedHome,
        predicted_away: predictedAway,
      },
      { onConflict: "user_id,match_id" }
    )
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function fetchPredictionForMatch(userId, matchId) {
  const { data, error } = await supabase
    .from("predictions")
    .select("*")
    .eq("user_id", userId)
    .eq("match_id", matchId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}
