import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { colors, fonts, radius, spacing } from "../theme/colors";

export default function MatchCard({ match, onPress }) {
  const isLive     = match.status === "live";
  const isFinished = match.status === "finished";

  return (
    <TouchableOpacity onPress={onPress} style={styles.card} activeOpacity={0.75}>
      {/* شارة الحالة */}
      {isLive && (
        <View style={styles.liveBadge}>
          <Text style={styles.liveBadgeText}>● مباشر</Text>
        </View>
      )}

      {/* الفريقان */}
      <View style={styles.teamsRow}>
        {/* الفريق الضيف */}
        <View style={styles.teamCol}>
          {match.away_logo ? (
            <Image source={{ uri: match.away_logo }} style={styles.logo} />
          ) : (
            <View style={styles.logoPlaceholder} />
          )}
          <Text style={styles.teamName} numberOfLines={1}>{match.away_team}</Text>
        </View>

        {/* النتيجة أو الوقت */}
        <View style={styles.scoreCol}>
          {isFinished || isLive ? (
            <Text style={[styles.score, isLive && { color: colors.live }]}>
              {match.home_score ?? 0} - {match.away_score ?? 0}
            </Text>
          ) : (
            <Text style={styles.time}>{match.match_time?.slice(0, 5) ?? "--:--"}</Text>
          )}
        </View>

        {/* الفريق المضيف */}
        <View style={styles.teamCol}>
          {match.home_logo ? (
            <Image source={{ uri: match.home_logo }} style={styles.logo} />
          ) : (
            <View style={styles.logoPlaceholder} />
          )}
          <Text style={styles.teamName} numberOfLines={1}>{match.home_team}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius:    radius.lg,
    borderWidth:     1,
    borderColor:     colors.border,
    padding:         spacing.lg,
    marginHorizontal: spacing.lg,
    marginBottom:    spacing.sm,
  },
  liveBadge: {
    alignSelf:       "center",
    backgroundColor: colors.live + "20",
    borderRadius:    radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom:    spacing.sm,
  },
  liveBadgeText: {
    color:      colors.live,
    fontFamily: fonts.bold,
    fontSize:   11,
  },
  teamsRow: {
    flexDirection:  "row-reverse",
    alignItems:     "center",
    justifyContent: "space-between",
  },
  teamCol: {
    flex:       1,
    alignItems: "center",
    gap:        spacing.sm,
  },
  logo: {
    width:        48,
    height:       48,
    resizeMode:   "contain",
  },
  logoPlaceholder: {
    width:           48,
    height:          48,
    borderRadius:    radius.full,
    backgroundColor: colors.secondary,
  },
  teamName: {
    color:      colors.foreground,
    fontFamily: fonts.medium,
    fontSize:   13,
    textAlign:  "center",
  },
  scoreCol: {
    alignItems: "center",
    paddingHorizontal: spacing.md,
  },
  score: {
    color:      colors.foreground,
    fontFamily: fonts.extraBold,
    fontSize:   28,
  },
  time: {
    color:      colors.mutedForeground,
    fontFamily: fonts.bold,
    fontSize:   20,
  },
});
