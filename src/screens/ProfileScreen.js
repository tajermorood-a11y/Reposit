import React, { useState, useEffect, useCallback } from "react";
import {
  SafeAreaView, FlatList, View, Text,
  TouchableOpacity, Alert, StyleSheet,
} from "react-native";
import { colors, fonts, radius, spacing } from "../theme/colors";
import { fetchUserPredictions } from "../api/predictionsApi";
import { fetchUserRank } from "../api/leaderboardApi";
import { logout } from "../services/authService";
import SkeletonBar from "../components/SkeletonBar";

export default function ProfileScreen({ navigation, route }) {
  const user = route.params?.user;

  const [predictions, setPredictions] = useState([]);
  const [rankData,    setRankData]    = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [refreshing,  setRefreshing]  = useState(false);

  const loadData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const [preds, rank] = await Promise.all([
        fetchUserPredictions(user.id),
        fetchUserRank(user.id),
      ]);
      setPredictions(preds);
      setRankData(rank);
    } catch (e) {
      Alert.alert("خطأ", e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user.id]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleLogout = () => {
    Alert.alert("تسجيل الخروج", "هل أنت متأكد؟", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "خروج", style: "destructive",
        onPress: async () => {
          await logout();
          navigation.replace("Login");
        }
      }
    ]);
  };

  const buildItems = () => {
    if (loading) return [{ key: "sk", type: "skeleton" }];
    const items = [
      { key: "profile", type: "profile" },
      { key: "statsHeader", type: "statsHeader" },
    ];
    if (predictions.length === 0) {
      items.push({ key: "empty", type: "empty" });
    } else {
      predictions.forEach(p => items.push({ key: String(p.id), type: "pred", data: p }));
    }
    return items;
  };

  const renderItem = ({ item }) => {
    switch (item.type) {
      case "skeleton":
        return <SkeletonBar height={120} borderRadius={16} style={{ margin: spacing.lg }} />;
      case "profile":
        return (
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user.display_name?.[0] ?? "?"}</Text>
            </View>
            <Text style={styles.displayName}>{user.display_name}</Text>
            <Text style={styles.username}>@{user.username}</Text>
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{rankData?.total_points ?? 0}</Text>
                <Text style={styles.statLabel}>نقطة</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.stat}>
                <Text style={styles.statValue}>#{rankData?.rank ?? "--"}</Text>
                <Text style={styles.statLabel}>ترتيب</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Text style={styles.logoutText}>تسجيل الخروج</Text>
            </TouchableOpacity>
          </View>
        );
      case "statsHeader":
        return <Text style={styles.sectionTitle}>توقعاتي</Text>;
      case "empty":
        return <Text style={styles.emptyText}>لم تضع أي توقعات بعد</Text>;
      case "pred":
        const p = item.data;
        const m = p.matches;
        return (
          <View style={styles.predRow}>
            <Text style={[styles.predPoints, { color: p.points_earned > 0 ? colors.accent : colors.mutedForeground }]}>
              {p.points_earned != null ? `+${p.points_earned}` : "—"}
            </Text>
            <View style={styles.predInfo}>
              <Text style={styles.predScore}>{p.predicted_home} - {p.predicted_away}</Text>
              <Text style={styles.predMatch}>{m?.home_team} vs {m?.away_team}</Text>
            </View>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={buildItems()}
        keyExtractor={i => i.key}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadData(true)} tintColor={colors.primary} />
        }
        contentContainerStyle={{ paddingBottom: spacing.xxl }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  profileCard: {
    backgroundColor: colors.card,
    borderRadius:    radius.xl,
    margin:          spacing.lg,
    padding:         spacing.xl,
    alignItems:      "center",
    gap:             spacing.sm,
    borderWidth:     1,
    borderColor:     colors.border,
  },
  avatar: {
    width:           72, height: 72,
    borderRadius:    radius.full,
    backgroundColor: colors.primary,
    alignItems:      "center",
    justifyContent:  "center",
    marginBottom:    spacing.sm,
  },
  avatarText:   { color: "#fff", fontFamily: fonts.extraBold, fontSize: 28 },
  displayName:  { color: colors.foreground, fontFamily: fonts.bold, fontSize: 20, textAlign: "center" },
  username:     { color: colors.mutedForeground, fontFamily: fonts.regular, fontSize: 13 },
  statsRow:     { flexDirection: "row", gap: spacing.xl, marginTop: spacing.md },
  stat:         { alignItems: "center" },
  statValue:    { color: colors.foreground, fontFamily: fonts.extraBold, fontSize: 22 },
  statLabel:    { color: colors.mutedForeground, fontFamily: fonts.regular, fontSize: 12 },
  statDivider:  { width: 1, backgroundColor: colors.border },
  logoutBtn: {
    marginTop:       spacing.md,
    backgroundColor: colors.live + "20",
    borderRadius:    radius.full,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  logoutText:   { color: colors.live, fontFamily: fonts.bold, fontSize: 13 },
  sectionTitle: { color: colors.foreground, fontFamily: fonts.bold, fontSize: 16, textAlign: "right", paddingHorizontal: spacing.lg, marginTop: spacing.md },
  emptyText:    { color: colors.mutedForeground, fontFamily: fonts.regular, fontSize: 14, textAlign: "center", marginTop: spacing.xl },
  predRow: {
    flexDirection:   "row-reverse",
    alignItems:      "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap:             spacing.md,
  },
  predInfo:     { flex: 1, alignItems: "flex-end" },
  predScore:    { color: colors.foreground, fontFamily: fonts.bold, fontSize: 16 },
  predMatch:    { color: colors.mutedForeground, fontFamily: fonts.regular, fontSize: 12, marginTop: 2 },
  predPoints:   { fontFamily: fonts.extraBold, fontSize: 18, minWidth: 40, textAlign: "center" },
});
