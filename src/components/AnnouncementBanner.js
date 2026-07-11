import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { colors, fonts, radius, spacing } from "../theme/colors";

export default function AnnouncementBanner({ message, onDismiss }) {
  return (
    <View style={styles.banner}>
      <Text style={styles.message}>{message}</Text>
      <TouchableOpacity onPress={onDismiss} style={styles.btn} activeOpacity={0.8}>
        <Text style={styles.btnText}>فهمت ✓</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.primary + "18",
    borderWidth:     1,
    borderColor:     colors.primary + "50",
    borderRadius:    radius.lg,
    padding:         spacing.lg,
    margin:          spacing.lg,
    gap:             spacing.md,
  },
  message: {
    color:      colors.foreground,
    fontFamily: fonts.medium,
    fontSize:   14,
    textAlign:  "right",
    lineHeight: 22,
  },
  btn: {
    alignSelf:       "flex-start",
    backgroundColor: colors.primary,
    borderRadius:    radius.full,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  btnText: {
    color:      "#fff",
    fontFamily: fonts.bold,
    fontSize:   13,
  },
});
