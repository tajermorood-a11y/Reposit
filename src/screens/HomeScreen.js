import React, { useState, useEffect, useCallback } from "react";
import {
  SafeAreaView, FlatList, RefreshControl,
  View, Text, Alert, StyleSheet,
} from "react-native";
import { colors, fonts, spacing } from "../theme/colors";
import { fetchTodayMatches } from "../api/matchesApi";
import { fetchActiveAnnouncement } from "../api/announcementsApi";
import { markAnnouncementSeen } from "../services/authService";
import MatchCard from "../components/MatchCard";
import AnnouncementBanner from "../components/AnnouncementBanner";
import SkeletonBar from "../components/SkeletonBar";

export default function HomeScreen({ navigation, route }) {
  const user = route.params?.user;

  // ── State ──────────────────────────────────
  const [matches,      setMatches]      = useState([]);
  const [announcement, setAnnouncement] = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [refreshing,   setRefreshing]   = useState(false);

  // ── Load ───────────────────────────────────
  const loadData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const [matchData, ann] = await Promise.all([
        fetchTodayMatches(),
        fetchActiveAnnouncement(),
      ]);
      setMatches(matchData);
      if (ann && ann.id !== user?.last_seen_announcement_id) {
        setAnnouncement(ann);
      }
    } catch (e) {
      Alert.alert("خطأ", e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);

  // ── Dismiss Announcement ───────────────────
  const handleDismiss = async () => {
    try {
      await markAnnouncementSeen(user.id, announcement.id);
      setAnnouncement(null);
    } catch {
      setAnnouncement(null);
    }
  };

  // ── FlatList Composition ───────────────────
  const buildItems = () => {
    if (loading) return [
      { key: "sk1", type: "skeleton" },
      { key: "sk2", type: "skeleton" },
      { key: "sk3", type: "skeleton" },
    ];

    const items = [{ key: "header", type: "header" }];

    if (announcement) {
      items.push({ key: "announcement", type: "announcement" });
    }

    if (matches.length === 0) {
      items.push({ key: "empty", type: "empty" });
    } else {
      matches.forEach(m => items.push({ key: String(m.id), type: "match", data: m }));
    }

    return items;
  };

  const renderItem = ({ item }) => {
    switch (item.type) {
      case "skeleton":
        return <SkeletonBar height={88} borderRadius={16} style={{ margin: spacing.lg }} />;
      case "header":
        return (
          <View style={styles.header}>
            <Text style={styles.headerTitle}>مباريات اليوم</Text>
            <Text style={styles.greeting}>أهلاً {user?.display_name} 👋</Text>
          </View>
        );
      case "announcement":
        return <AnnouncementBanner message={announcement.message} onDismiss={handleDismiss} />;
      case "empty":
        return (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>لا توجد مباريات اليوم</Text>
          </View>
        );
      case "match":
        return (
          <MatchCard
            match={item.data}
            onPress={() => navigation.navigate("Prediction", { match: item.data, user })}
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
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical:   spacing.xl,
    flexDirection:     "row-reverse",
    justifyContent:    "space-between",
    alignItems:        "center",
  },
  headerTitle: {
    color:      colors.foreground,
    fontFamily: fonts.extraBold,
    fontSize:   22,
  },
  greeting: {
    color:      colors.mutedForeground,
    fontFamily: fonts.regular,
    fontSize:   14,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 60,
  },
  emptyText: {
    color:      colors.mutedForeground,
    fontFamily: fonts.medium,
    fontSize:   16,
  },
});
