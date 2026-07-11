// ─────────────────────────────────────────────
// منطق المصادقة والجلسة — لا UI هنا أبداً
// ─────────────────────────────────────────────
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "../api/supabaseClient";

const SESSION_KEY = "@tawaquat_user";

export async function login(username, password) {
  // نستخدم جدول prediction_users المستقل عن Supabase Auth
  const { data, error } = await supabase
    .from("prediction_users")
    .select("*")
    .eq("username", username.toLowerCase().trim())
    .single();

  if (error || !data) throw new Error("اسم المستخدم غير موجود");

  // مقارنة كلمة المرور (يُفضَّل استخدام bcrypt في production)
  if (data.password_hash !== password) throw new Error("كلمة المرور غير صحيحة");

  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(data));
  return data;
}

export async function logout() {
  await AsyncStorage.removeItem(SESSION_KEY);
}

export async function getStoredUser() {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function updateStoredUser(updatedData) {
  const current = await getStoredUser();
  if (!current) return;
  const merged = { ...current, ...updatedData };
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(merged));
  return merged;
}

export async function markAnnouncementSeen(userId, announcementId) {
  const { error } = await supabase
    .from("prediction_users")
    .update({ last_seen_announcement_id: announcementId })
    .eq("id", userId);

  if (error) throw new Error(error.message);
  await updateStoredUser({ last_seen_announcement_id: announcementId });
}
