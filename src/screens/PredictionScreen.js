import React, { useState, useEffect, useCallback } from "react";
import {
  SafeAreaView, FlatList, RefreshControl,
  View, Text, TouchableOpacity, Alert, StyleSheet,
} from "react-native";
import { colors, fonts, radius, spacing } from "../theme/colors";
import { fetchPredictionForMatch, submitPrediction } from "../api/predictionsApi";
import SkeletonBar from "../components/SkeletonBar";

export default function PredictionScreen({ navigation, route }) {
  const { match, user } = route.params;
  const isLocked = match.status !== "upcoming";

  // ── State ──────────────────────────────────
  const [existing,   setExisting]   = useState(null);
  const [homeGoals,  setHomeGoals]  = useState(0);
  const [awayGoals,  setAwayGoals]  = useState(0);
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // ── Load Existing Prediction ───────────────
  const loadPrediction = useCallback(async () => {
    try {
      const pred = await fetchPredictionForMatch(user.id, match.id);
      if (pred) {
        setExisting(pred);
        setHomeGoals(pred.predicted_home);
        setAwayGoals(pred.predicted_away);
      }
    } catch (e) {
      Alert.alert("خطأ", e.message);
    } finally {
      setLoading(false);
    }
  }, [user.id, match.id]);

  useEffect(() => { loadPrediction(); }, [loadPrediction]);

  // ── Submit ─────────────────────────────────
  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      await submitPrediction({
        userId:        user.id,
        matchId:       match.id,
        predictedHome: homeGoals,
        predictedAway: awayGoals,
      });
      Alert.alert("✅ تم", "تم حفظ توقعك بنجاح", [
        { text: "حسناً", onPress: () => navigation.goBack() }
      ]);
    } catch (e) {
      Alert.alert("خطأ", e.message);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Counter ────────────────────────────────
  const Counter = ({ value, onChange, label }) => (
    <View style={styles.counter}>
      <Text style={styles.counterLabel}>{label}</Text>
      <View style={styles.counterRow}>
        <TouchableOpacity
          onPress={() => onChange(Math.max(0, value - 1))}
          style={styles.counterBtn}
          disabled={isLocked}
        >
          <Text style={styles.counterBtnText}>−</Text>
        </TouchableOpacity>
        <Text style={styles.counterValue}>{value}</Text>
        <TouchableOpacity
          onPress={() => onChange(value + 1)}
          style={styles.counterBtn}
          disabled={isLocked}
        >
          <Text style={styles.counterBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // ── FlatList ───────────────────────────────
  const buildItems = () => {
    if (loading) return [{ key: "skeleton", type: "skeleton" }];
    return [
      { key: "title",   type: "title" },
      { key: "counter", type: "counter" },
      { key: "submit",  type: "submit" },
    ];
  };

  const renderItem = ({ item }) => {
    switch (item.type) {
      case "skeleton":
        return <SkeletonBar height={200} borderRadius={16} style={{ margin: spacing.lg }} />;
      case "title":
        return (
          <View style={styles.titleBlock}>
            <Text style={styles.vs}>
              {match.home_team} vs {match.away_team}
            </Text>
            {isLocked && (
              <Text style={styles.lockedMsg}>🔒 توقعات هذه المباراة مغلقة</Text>
            )}
            {existing && (
              <Text style={styles.savedMsg}>
                توقعك المحفوظ: {existing.predicted_home} - {existing.predicted_away}
                {existing.points_earned != null ? `  (${existing.points_earned} نقطة)` : ""}
              </Text>
            )}
          </View>
        );
      case "counter":
        return (
          <View style={styles.countersRow}>
            <Counter label={match.home_team} value={homeGoals} onChange={setHomeGoals} />
            <Text style={styles.dash}>-</Text>
            <Counter label={match.away_team} value={awayGoals} onChange={setAwayGoals} />
          </View>
        );
      case "submit":
        return !isLocked ? (
          <TouchableOpacity
            style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            <Text style={styles.submitText}>
              {submitting ? "جاري الحفظ..." : existing ? "تحديث التوقع" : "حفظ التوقع"}
            </Text>
          </TouchableOpacity>
        ) : null;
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
        contentContainerStyle={{ paddingBottom: spacing.xxl }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  titleBlock: {
    padding:   spacing.xl,
    alignItems: "center",
    gap:        spacing.sm,
  },
  vs: {
    color:      colors.foreground,
    fontFamily: fonts.extraBold,
    fontSize:   20,
    textAlign:  "center",
  },
  lockedMsg: {
    color:      colors.live,
    fontFamily: fonts.medium,
    fontSize:   13,
  },
  savedMsg: {
    color:      colors.accent,
    fontFamily: fonts.medium,
    fontSize:   13,
  },
  countersRow: {
    flexDirection:  "row-reverse",
    justifyContent: "center",
    alignItems:     "center",
    gap:            spacing.xl,
    paddingVertical: spacing.xl,
  },
  dash: {
    color:      colors.mutedForeground,
    fontFamily: fonts.bold,
    fontSize:   28,
  },
  counter: { alignItems: "center", gap: spacing.sm },
  counterLabel: {
    color:      colors.mutedForeground,
    fontFamily: fonts.medium,
    fontSize:   12,
    textAlign:  "center",
  },
  counterRow: {
    flexDirection: "row",
    alignItems:    "center",
    gap:           spacing.lg,
  },
  counterBtn: {
    width:           44,
    height:          44,
    borderRadius:    radius.md,
    backgroundColor: colors.secondary,
    alignItems:      "center",
    justifyContent:  "center",
  },
  counterBtnText: {
    color:      colors.foreground,
    fontFamily: fonts.black,
    fontSize:   20,
  },
  counterValue: {
    color:      colors.foreground,
    fontFamily: fonts.extraBold,
    fontSize:   40,
    minWidth:   50,
    textAlign:  "center",
  },
  submitBtn: {
    backgroundColor: colors.primary,
    marginHorizontal: spacing.lg,
    borderRadius:    radius.lg,
    paddingVertical: spacing.lg,
    alignItems:      "center",
    marginTop:       spacing.xl,
  },
  submitText: {
    color:      "#fff",
    fontFamily: fonts.bold,
    fontSize:   16,
  },
});
