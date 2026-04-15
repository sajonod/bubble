import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

interface ComboIndicatorProps {
  combo: number;
  multiplier: number;
}

export function ComboIndicator({ combo, multiplier }: ComboIndicatorProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (combo > 0) {
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1.3,
          friction: 4,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          useNativeDriver: true,
        }),
      ]).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0.3,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
        { iterations: 3 }
      ).start();
    }
  }, [combo]);

  if (combo < 3) return null;

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0.3, 1],
    outputRange: [0.6, 1],
  });

  const comboColor =
    multiplier >= 3 ? "#ff6b35" : multiplier >= 2 ? "#ffd700" : "#00ff9f";

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ scale: scaleAnim }], opacity: glowOpacity },
      ]}
    >
      <Text style={[styles.comboText, { color: comboColor }]}>
        {combo}x COMBO!
      </Text>
      {multiplier > 1 && (
        <View style={[styles.multiplierBadge, { backgroundColor: comboColor }]}>
          <Text style={styles.multiplierText}>x{multiplier}</Text>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  comboText: {
    fontSize: 24,
    fontWeight: "900",
    textShadowColor: "rgba(0,0,0,0.4)",
    textShadowOffset: { width: 1, height: 2 },
    textShadowRadius: 4,
  },
  multiplierBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  multiplierText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 16,
  },
});
