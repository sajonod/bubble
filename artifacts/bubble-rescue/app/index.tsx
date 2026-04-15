import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { StarField } from "@/components/StarField";
import { useGame } from "@/context/GameContext";

const { width, height } = Dimensions.get("window");

function FloatingBubble({
  delay,
  x,
  size,
  duration,
}: {
  delay: number;
  x: number;
  size: number;
  duration: number;
}) {
  const translateY = useRef(new Animated.Value(height + size)).current;
  const wobble = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0.7,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: -size,
            duration,
            useNativeDriver: true,
          }),
          Animated.loop(
            Animated.sequence([
              Animated.timing(wobble, {
                toValue: 15,
                duration: 2000,
                useNativeDriver: true,
              }),
              Animated.timing(wobble, {
                toValue: -15,
                duration: 2000,
                useNativeDriver: true,
              }),
            ])
          ),
        ]),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  return (
    <Animated.View
      style={[
        styles.floatingBubble,
        {
          left: x,
          width: size,
          height: size,
          borderRadius: size / 2,
          opacity,
          transform: [{ translateY }, { translateX: wobble }],
        },
      ]}
    />
  );
}

const BUBBLES = [
  { delay: 0, x: width * 0.1, size: 60, duration: 8000 },
  { delay: 1500, x: width * 0.75, size: 40, duration: 6000 },
  { delay: 800, x: width * 0.35, size: 80, duration: 10000 },
  { delay: 3000, x: width * 0.6, size: 50, duration: 7000 },
  { delay: 500, x: width * 0.85, size: 35, duration: 9000 },
  { delay: 2000, x: width * 0.15, size: 45, duration: 11000 },
  { delay: 4000, x: width * 0.5, size: 65, duration: 8500 },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { gameState } = useGame();
  const playScale = useRef(new Animated.Value(1)).current;
  const titleBounce = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(titleBounce, {
          toValue: -8,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(titleBounce, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.spring(playScale, {
          toValue: 1.05,
          friction: 6,
          useNativeDriver: true,
        }),
        Animated.spring(playScale, {
          toValue: 0.97,
          friction: 6,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handlePlay = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/game");
  };

  const handleCollection = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/collection");
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#f5c8e8", "#e8b4e8", "#d4a0d8", "#c8a0d8", "#b898d0"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
      />

      {BUBBLES.map((b, i) => (
        <FloatingBubble key={i} {...b} />
      ))}

      <StarField />

      <View style={[styles.highScoreContainer, { top: topPad + 8, right: 16 }]}>
        <Text style={styles.highScoreLabel}>High Score</Text>
        <Text style={styles.highScoreValue}>
          {gameState.highScore.toLocaleString()}
        </Text>
      </View>

      <View style={styles.centerContent}>
        <Animated.View style={{ transform: [{ translateY: titleBounce }] }}>
          <Text style={styles.titleBubble}>Bubble</Text>
          <Text style={styles.titleRescue}>Rescue</Text>
        </Animated.View>

        <View style={styles.charactersRow}>
          <Image
            source={require("@/assets/images/creature_fairy.png")}
            style={styles.charLeft}
            resizeMode="contain"
          />
          <Animated.View style={{ transform: [{ scale: playScale }] }}>
            <TouchableOpacity onPress={handlePlay} style={styles.playButton} activeOpacity={0.85}>
              <LinearGradient
                colors={["rgba(255,255,255,0.9)", "rgba(220,200,255,0.85)"]}
                style={styles.playButtonGrad}
                start={{ x: 0.2, y: 0 }}
                end={{ x: 0.8, y: 1 }}
              />
              <Text style={styles.playText}>Play</Text>
            </TouchableOpacity>
          </Animated.View>
          <Image
            source={require("@/assets/images/creature_butterfly.png")}
            style={styles.charRight}
            resizeMode="contain"
          />
        </View>

        <Image
          source={require("@/assets/images/creature_cat.png")}
          style={styles.charBottom}
          resizeMode="contain"
        />
      </View>

      <TouchableOpacity
        style={[styles.collectionBtn, { bottom: bottomPad + 20, left: 20 }]}
        onPress={handleCollection}
        activeOpacity={0.85}
      >
        <Image
          source={require("@/assets/images/treasure_chest.png")}
          style={styles.chestImage}
          resizeMode="contain"
        />
        <Text style={styles.collectionLabel}>Collection</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#e8b4e8",
  },
  floatingBubble: {
    position: "absolute",
    backgroundColor: "rgba(255,255,255,0.35)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.6)",
    shadowColor: "#fff",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
  highScoreContainer: {
    position: "absolute",
    backgroundColor: "rgba(255,255,255,0.4)",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.7)",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  highScoreLabel: {
    color: "rgba(80,40,120,0.8)",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  highScoreValue: {
    color: "#c8860a",
    fontSize: 22,
    fontWeight: "900",
  },
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -40,
  },
  titleBubble: {
    fontSize: 58,
    fontWeight: "900",
    color: "#ff88cc",
    textAlign: "center",
    textShadowColor: "rgba(255,255,255,0.8)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    letterSpacing: 1,
  },
  titleRescue: {
    fontSize: 58,
    fontWeight: "900",
    color: "#ffd86e",
    textAlign: "center",
    textShadowColor: "rgba(200,150,0,0.4)",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
    letterSpacing: 1,
    marginTop: -12,
  },
  charactersRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 24,
    gap: 16,
  },
  charLeft: {
    width: 70,
    height: 70,
  },
  charRight: {
    width: 60,
    height: 60,
  },
  charBottom: {
    width: 120,
    height: 120,
    marginTop: -16,
  },
  playButton: {
    width: 150,
    height: 150,
    borderRadius: 75,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#c0a0ff",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.8)",
  },
  playButtonGrad: {
    ...StyleSheet.absoluteFillObject,
  },
  playText: {
    color: "#5a3080",
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 1,
    textShadowColor: "rgba(255,255,255,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  collectionBtn: {
    position: "absolute",
    alignItems: "center",
  },
  chestImage: {
    width: 64,
    height: 64,
  },
  collectionLabel: {
    color: "#5a3080",
    fontSize: 13,
    fontWeight: "800",
    marginTop: 4,
    textShadowColor: "rgba(255,255,255,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
