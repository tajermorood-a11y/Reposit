import React, { useState, useEffect, useCallback } from "react";
import {
  SafeAreaView, FlatList, RefreshControl,
  View, Text, Alert, StyleSheet,
} from "react-native";
import { colors, fonts, spacing } from "../theme/colors";
import { fetchLeaderboard } from "../api/leaderboardApi";
import LeaderboardRow from "../components/LeaderboardRow";
import SkeletonBar from "../components/SkeletonBar";

export default function LeaderboardScreen({ route }) {
  const user = route.params?.user;

  // ── State ──────────────────────────────────
  const [players,    setPlayers]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // ── Load ───────────────────────────────────
  const loadData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const data = await fetchLeaderboard();
      setPlayers(data);
    } catch (e) {
      Alert.alert("خطأ", e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // ── FlatList Composition ───────────────────
  const buildItems = () => {
    if (loading) return Array.from({ length: 8 }, (_, i) => ({ key: `sk${i}`, type: "skeleton" }));
    const items = [{ key: "header", type: "header" }];
    players.forEach(p => items.push({ key: String(p.id), type: "player", data: p }));
    return items;
  };

  const renderItem = ({ item }) => {
    switch (item.type) {
      case "skeleton":
        return <SkeletonBar height={56} borderRadius={12} style={{ margin: spacing.sm, marginHorizontal: spacing.lg }} />;
      case "header":
        return (
          <View style={styles.header}>
            <Text style={styles.title}>المتصدرون 🏆</Text>
          </View>
        );
      case "player":
        return (
          <LeaderboardRow
            user={item.data}
            isCurrentUser={user && item.data.id === user.id}
          />
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={buildItems()}
        keyExtractor={item => item.key}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadData(true)}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={{ paddingBottom: spacing.xxl }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical:   spacing.xl,
  },
  title: {
    color:      colors.foreground,
    fontFamily: fonts.extraBold,
    fontSize:   22,
    textAlign:  "right",
  },
});
