import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text } from "react-native";
import { PopEffect as PopEffectType } from "@/types/game";

interface PopEffectProps {
  effect: PopEffectType;
  onComplete: (id: string) => void;
}

export function PopEffect({ effect, onComplete }: PopEffectProps) {
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const translateYAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1.5,
        friction: 4,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(translateYAnim, {
        toValue: -60,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start(() => onComplete(effect.id));
  }, []);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          left: effect.x - 30,
          top: effect.y - 30,
          transform: [{ scale: scaleAnim }, { translateY: translateYAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <Text style={[styles.text, { color: effect.color }]}>
        {effect.score > 0 ? `+${effect.score}` : "💥"}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
  },
  text: {
    fontSize: 22,
    fontWeight: "900",
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
});
