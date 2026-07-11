import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, fonts, radius, spacing } from "../theme/colors";

export default function LeaderboardRow({ user, isCurrentUser }) {
  const isTop3 = user.rank <= 3;
  const rankColor =
    user.rank === 1 ? colors.gold :
    user.rank === 2 ? "#C0C0C0"  :
    user.rank === 3 ? "#CD7F32"  :
    colors.mutedForeground;

  return (
    <View style={[styles.row, isCurrentUser && styles.highlighted]}>
      <View style={styles.inner}>
        {/* النقاط */}
        <View style={styles.pointsCol}>
          <Text style={styles.points}>{user.total_points}</Text>
          <Text style={styles.pointsLabel}>نقطة</Text>
        </View>

        {/* الاسم */}
        <View style={styles.nameCol}>
          <Text style={[styles.displayName, isCurrentUser && { color: colors.primary }]}>
            {user.display_name}
          </Text>
          <Text style={styles.username}>@{user.username}</Text>
        </View>

        {/* الترتيب */}
        <View style={[styles.rankBadge, isTop3 && { backgroundColor: rankColor + "20" }]}>
          <Text style={[styles.rankText, { color: rankColor }]}>#{user.rank}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: spacing.lg,
    paddingVertical:   spacing.sm,
  },
  highlighted: {
    backgroundColor: colors.primaryLight,
    borderRadius:    radius.lg,
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  inner: {
    flexDirection:  "row-reverse",
    alignItems:     "center",
    gap:            spacing.md,
  },
  rankBadge: {
    width:          44,
    height:         44,
    borderRadius:   radius.md,
    alignItems:     "center",
    justifyContent: "center",
  },
  rankText: {
    fontFamily: fonts.extraBold,
    fontSize:   15,
  },
  nameCol: {
    flex: 1,
    alignItems: "flex-end",
  },
  displayName: {
    color:      colors.foreground,
    fontFamily: fonts.bold,
    fontSize:   15,
  },
  username: {
    color:      colors.mutedForeground,
    fontFamily: fonts.regular,
    fontSize:   12,
    marginTop:  2,
  },
  pointsCol: {
    alignItems: "center",
  },
  points: {
    color:      colors.accent,
    fontFamily: fonts.extraBold,
    fontSize:   18,
  },
  pointsLabel: {
    color:      colors.mutedForeground,
    fontFamily: fonts.regular,
    fontSize:   10,
  },
});
