import React, { useRef, useEffect } from "react";
import { Animated } from "react-native";
import { colors } from "../theme/colors";

export default function SkeletonBar({ width = "100%", height = 16, borderRadius = 8, style }) {
  const anim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1,   duration: 800, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.secondary,
          opacity: anim,
        },
        style,
      ]}
    />
  );
}
