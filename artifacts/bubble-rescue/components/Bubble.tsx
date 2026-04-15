import React, { useEffect, useRef } from "react";
import { Animated, Image, StyleSheet, TouchableOpacity } from "react-native";
import { BubbleData } from "@/types/game";

interface BubbleProps {
  bubble: BubbleData;
  onPop: (id: string) => void;
}

const creatureImages: Record<string, any> = {
  butterfly: require("@/assets/images/creature_butterfly.png"),
  fairy: require("@/assets/images/creature_fairy.png"),
  dragon: require("@/assets/images/creature_dragon.png"),
  cat: require("@/assets/images/creature_cat.png"),
  spirit: require("@/assets/images/creature_spirit.png"),
  firefly: require("@/assets/images/creature_firefly.png"),
  bird: require("@/assets/images/creature_bird.png"),
};

export function Bubble({ bubble, onPop }: BubbleProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const wobbleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const posX = useRef(new Animated.Value(bubble.x)).current;
  const posY = useRef(new Animated.Value(bubble.y)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 5,
      tension: 40,
      useNativeDriver: true,
    }).start();

    const wobble = Animated.loop(
      Animated.sequence([
        Animated.timing(wobbleAnim, {
          toValue: 1,
          duration: 2000 + Math.random() * 1000,
          useNativeDriver: true,
        }),
        Animated.timing(wobbleAnim, {
          toValue: -1,
          duration: 2000 + Math.random() * 1000,
          useNativeDriver: true,
        }),
        Animated.timing(wobbleAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    wobble.start();

    return () => wobble.stop();
  }, []);

  useEffect(() => {
    Animated.timing(posX, {
      toValue: bubble.x,
      duration: 16,
      useNativeDriver: true,
    }).start();
    Animated.timing(posY, {
      toValue: bubble.y,
      duration: 16,
      useNativeDriver: true,
    }).start();
  }, [bubble.x, bubble.y]);

  const handlePress = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1.5,
        friction: 3,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => onPop(bubble.id));
  };

  const wobbleX = wobbleAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [-6, 0, 6],
  });

  const bubbleColor = getBubbleColor(bubble.type);
  const size = bubble.size;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [
            { translateX: posX },
            { translateY: posY },
            { scale: scaleAnim },
            { translateX: wobbleX },
          ],
          opacity: opacityAnim,
          width: size,
          height: size,
          marginLeft: -size / 2,
          marginTop: -size / 2,
        },
      ]}
    >
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.8}
        style={styles.touchable}
      >
        <Animated.View
          style={[
            styles.bubble,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: bubbleColor,
            },
          ]}
        >
          <Image
            source={creatureImages[bubble.creatureId] ?? creatureImages.fairy}
            style={[
              styles.creature,
              { width: size * 0.65, height: size * 0.65 },
            ]}
            resizeMode="contain"
          />
          {bubble.type === "timed" && (
            <Animated.View style={styles.timedIndicator} />
          )}
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

function getBubbleColor(type: string): string {
  switch (type) {
    case "bonus":
      return "rgba(255, 230, 80, 0.4)";
    case "danger":
      return "rgba(255, 80, 80, 0.4)";
    case "timed":
      return "rgba(80, 255, 180, 0.4)";
    default:
      return "rgba(180, 200, 255, 0.4)";
  }
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
  },
  touchable: {
    flex: 1,
  },
  bubble: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.6)",
    shadowColor: "#b8c8ff",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 6,
    overflow: "hidden",
  },
  creature: {},
  timedIndicator: {
    position: "absolute",
    bottom: 4,
    width: "60%",
    height: 3,
    backgroundColor: "rgba(80, 255, 180, 0.9)",
    borderRadius: 2,
  },
});
