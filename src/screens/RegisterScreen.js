import React, { useState } from "react";
import {
  SafeAreaView, View, Text, TextInput,
  TouchableOpacity, Alert, StyleSheet, KeyboardAvoidingView, Platform, ScrollView,
} from "react-native";
import { colors, fonts, radius, spacing } from "../theme/colors";
import { supabase } from "../api/supabaseClient";
import { login } from "../services/authService";

export default function RegisterScreen({ navigation }) {
  const [displayName, setDisplayName] = useState("");
  const [username,    setUsername]    = useState("");
  const [password,    setPassword]    = useState("");
  const [confirm,     setConfirm]     = useState("");
  const [loading,     setLoading]     = useState(false);

  const handleRegister = async () => {
    // ── تحقق من الحقول ─────────────────────────
    if (!displayName.trim() || !username.trim() || !password.trim()) {
      Alert.alert("تنبيه", "يرجى تعبئة جميع الحقول");
      return;
    }
    if (username.trim().length < 3) {
      Alert.alert("تنبيه", "اسم المستخدم يجب أن يكون 3 أحرف على الأقل");
      return;
    }
    if (password.length < 4) {
      Alert.alert("تنبيه", "كلمة المرور يجب أن تكون 4 أحرف على الأقل");
      return;
    }
    if (password !== confirm) {
      Alert.alert("تنبيه", "كلمة المرور غير متطابقة");
      return;
    }

    try {
      setLoading(true);

      // ── تحقق إن اسم المستخدم غير موجود ────────
      const { data: existing } = await supabase
        .from("prediction_users")
        .select("id")
        .eq("username", username.toLowerCase().trim())
        .maybeSingle();

      if (existing) {
        Alert.alert("تنبيه", "اسم المستخدم مأخوذ، جرب اسماً آخر");
        return;
      }

      // ── إنشاء الحساب ───────────────────────────
      const { error } = await supabase
        .from("prediction_users")
        .insert({
          username:      username.toLowerCase().trim(),
          password_hash: password,
          display_name:  displayName.trim(),
          avatar_id:     1,
          total_points:  0,
        });

      if (error) throw new Error(error.message);

      // ── تسجيل الدخول تلقائياً ──────────────────
      const user = await login(username, password);
      navigation.replace("Main", { user });

    } catch (e) {
      Alert.alert("خطأ", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.appName}>توقعاتي</Text>
          <Text style={styles.subtitle}>إنشاء حساب جديد</Text>

          <View style={styles.form}>
            <Text style={styles.label}>الاسم الظاهر</Text>
            <TextInput
              style={styles.input}
              placeholder="مثال: أحمد العتيبي"
              placeholderTextColor={colors.mutedForeground}
              value={displayName}
              onChangeText={setDisplayName}
              textAlign="right"
            />

            <Text style={styles.label}>اسم المستخدم</Text>
            <TextInput
              style={styles.input}
              placeholder="مثال: ahmed99"
              placeholderTextColor={colors.mutedForeground}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              textAlign="right"
            />

            <Text style={styles.label}>كلمة المرور</Text>
            <TextInput
              style={styles.input}
              placeholder="4 أحرف على الأقل"
              placeholderTextColor={colors.mutedForeground}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              textAlign="right"
            />

            <Text style={styles.label}>تأكيد كلمة المرور</Text>
            <TextInput
              style={styles.input}
              placeholder="أعد كتابة كلمة المرور"
              placeholderTextColor={colors.mutedForeground}
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
              textAlign="right"
            />
          </View>

          <TouchableOpacity
            style={[styles.btn, loading && { opacity: 0.6 }]}
            onPress={handleRegister}
            disabled={loading}
          >
            <Text style={styles.btnText}>
              {loading ? "جاري الإنشاء..." : "إنشاء الحساب"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.loginLinkText}>عندي حساب — تسجيل الدخول</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.xxl, gap: spacing.md },
  appName:   { color: colors.primary, fontFamily: fonts.black, fontSize: 36, textAlign: "center", marginTop: spacing.xl },
  subtitle:  { color: colors.mutedForeground, fontFamily: fonts.regular, fontSize: 14, textAlign: "center", marginBottom: spacing.sm },
  form:      { gap: spacing.sm },
  label: {
    color:      colors.mutedForeground,
    fontFamily: fonts.medium,
    fontSize:   13,
    textAlign:  "right",
    marginTop:  spacing.sm,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth:     1,
    borderColor:     colors.border,
    borderRadius:    radius.md,
    padding:         spacing.lg,
    color:           colors.foreground,
    fontFamily:      fonts.regular,
    fontSize:        15,
  },
  btn: {
    backgroundColor: colors.primary,
    borderRadius:    radius.lg,
    paddingVertical: spacing.lg,
    alignItems:      "center",
    marginTop:       spacing.lg,
  },
  btnText:       { color: "#fff", fontFamily: fonts.bold, fontSize: 16 },
  loginLink:     { alignItems: "center", paddingVertical: spacing.md },
  loginLinkText: { color: colors.mutedForeground, fontFamily: fonts.regular, fontSize: 14 },
});
