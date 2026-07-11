import React, { useState } from "react";
import {
  SafeAreaView, View, Text, TextInput,
  TouchableOpacity, Alert, StyleSheet, KeyboardAvoidingView, Platform,
} from "react-native";
import { colors, fonts, radius, spacing } from "../theme/colors";
import { login } from "../services/authService";

export default function LoginScreen({ navigation }) {
  const [username,   setUsername]   = useState("");
  const [password,   setPassword]   = useState("");
  const [loading,    setLoading]    = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert("تنبيه", "يرجى إدخال اسم المستخدم وكلمة المرور");
      return;
    }
    try {
      setLoading(true);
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
        style={styles.container}
      >
        <Text style={styles.appName}>توقعاتي</Text>
        <Text style={styles.subtitle}>سجّل دخولك للمنافسة</Text>

        <TextInput
          style={styles.input}
          placeholder="اسم المستخدم"
          placeholderTextColor={colors.mutedForeground}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          textAlign="right"
        />
        <TextInput
          style={styles.input}
          placeholder="كلمة المرور"
          placeholderTextColor={colors.mutedForeground}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          textAlign="right"
        />

        <TouchableOpacity
          style={[styles.btn, loading && { opacity: 0.6 }]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.btnText}>{loading ? "جاري الدخول..." : "دخول"}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.registerLink}
          onPress={() => navigation.navigate("Register")}
        >
          <Text style={styles.registerLinkText}>ليس لديك حساب؟ إنشاء حساب جديد</Text>
        </TouchableOpacity>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, justifyContent: "center", padding: spacing.xxl, gap: spacing.md },
  appName:   { color: colors.primary, fontFamily: fonts.black, fontSize: 36, textAlign: "center" },
  subtitle:  { color: colors.mutedForeground, fontFamily: fonts.regular, fontSize: 14, textAlign: "center", marginBottom: spacing.xl },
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
    marginTop:       spacing.sm,
  },
  btnText:          { color: "#fff", fontFamily: fonts.bold, fontSize: 16 },
  registerLink:     { alignItems: "center", paddingVertical: spacing.md },
  registerLinkText: { color: colors.mutedForeground, fontFamily: fonts.regular, fontSize: 14 },
});
