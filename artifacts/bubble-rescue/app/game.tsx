import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Bubble } from "@/components/Bubble";
import { ComboIndicator } from "@/components/ComboIndicator";
import { PopEffect } from "@/components/PopEffect";
import { StarField } from "@/components/StarField";
import { useGame } from "@/context/GameContext";
import { BubbleData, BubbleType, CreatureId, PopEffect as PopEffectType } from "@/types/game";

const { width, height } = Dimensions.get("window");

const CREATURES: CreatureId[] = [
  "butterfly",
  "fairy",
  "dragon",
  "bird",
  "firefly",
  "cat",
  "spirit",
];

const RARE_CREATURES: CreatureId[] = ["cat", "spirit"];

const SPAWN_INTERVAL_BASE = 1200;
const GAME_DURATION = 60;

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function randomBubbleType(score: number): BubbleType {
  const roll = Math.random();
  if (score > 50 && roll < 0.08) return "danger";
  if (roll < 0.15) return "bonus";
  if (roll < 0.22) return "timed";
  return "normal";
}

function randomCreature(): CreatureId {
  const roll = Math.random();
  if (roll < 0.15) {
    return RARE_CREATURES[Math.floor(Math.random() * RARE_CREATURES.length)];
  }
  return CREATURES[Math.floor(Math.random() * CREATURES.length)];
}

function spawnBubble(): BubbleData {
  const padding = 80;
  const x = padding + Math.random() * (width - padding * 2);
  const y = height * 0.7 + Math.random() * (height * 0.2);
  const size = 70 + Math.random() * 50;
  const type = randomBubbleType(0);

  return {
    id: generateId(),
    x,
    y,
    vx: (Math.random() - 0.5) * 1.5,
    vy: -(0.8 + Math.random() * 1.2),
    size,
    type,
    creatureId: randomCreature(),
    spawnTime: Date.now(),
    maxLifetime: type === "timed" ? 4000 : 12000,
  };
}

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const { updateHighScore, unlockCreature, incrementGamesPlayed, incrementRescued } = useGame();

  const [bubbles, setBubbles] = useState<BubbleData[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [popEffects, setPopEffects] = useState<PopEffectType[]>([]);
  const [newDiscovery, setNewDiscovery] = useState<string | null>(null);
  const [rescuedThisRound, setRescuedThisRound] = useState(0);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const comboTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gameOverRef = useRef(false);
  const bubblesRef = useRef<BubbleData[]>([]);
  const frameRef = useRef<number | null>(null);
  const spawnRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const getMultiplier = (c: number) => {
    if (c >= 6) return 3;
    if (c >= 3) return 2;
    return 1;
  };

  const endGame = useCallback(async () => {
    if (gameOverRef.current) return;
    gameOverRef.current = true;
    setIsGameOver(true);

    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    if (spawnRef.current) clearInterval(spawnRef.current);
    if (timerRef.current) clearInterval(timerRef.current);

    await updateHighScore(scoreRef.current);
    await incrementGamesPlayed();
    await incrementRescued(rescuedThisRound);
  }, [rescuedThisRound]);

  useEffect(() => {
    bubblesRef.current = bubbles;
  }, [bubbles]);

  useEffect(() => {
    let spawnInterval = SPAWN_INTERVAL_BASE;

    const updatePhysics = () => {
      if (gameOverRef.current) return;

      const now = Date.now();
      setBubbles((prev) => {
        const updated = prev
          .map((b) => ({
            ...b,
            x: b.x + b.vx,
            y: b.y + b.vy,
            vx: b.vx + (Math.random() - 0.5) * 0.05,
            vy: b.vy - 0.01,
          }))
          .filter((b) => {
            const age = now - b.spawnTime;
            if (age > b.maxLifetime) {
              if (b.type === "timed" && !gameOverRef.current) {
                endGame();
              }
              return false;
            }
            return b.y > -b.size;
          });
        return updated;
      });

      frameRef.current = requestAnimationFrame(updatePhysics);
    };

    frameRef.current = requestAnimationFrame(updatePhysics);

    spawnRef.current = setInterval(() => {
      if (gameOverRef.current) return;
      setBubbles((prev) => {
        if (prev.length >= 12) return prev;
        return [...prev, spawnBubble()];
      });
      spawnInterval = Math.max(400, spawnInterval - 15);
    }, spawnInterval);

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          endGame();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    setBubbles([spawnBubble(), spawnBubble(), spawnBubble()]);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      if (spawnRef.current) clearInterval(spawnRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handlePop = useCallback(
    async (id: string) => {
      if (gameOverRef.current) return;

      const bubble = bubblesRef.current.find((b) => b.id === id);
      if (!bubble) return;

      if (bubble.type === "danger") {
        if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        endGame();
        return;
      }

      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const newCombo = comboRef.current + 1;
      comboRef.current = newCombo;
      setCombo(newCombo);

      if (comboTimerRef.current) clearTimeout(comboTimerRef.current);
      comboTimerRef.current = setTimeout(() => {
        comboRef.current = 0;
        setCombo(0);
      }, 2000);

      const multiplier = getMultiplier(newCombo);
      const baseScore = bubble.type === "bonus" ? 3 : 1;
      const earned = baseScore * multiplier;

      scoreRef.current += earned;
      setScore(scoreRef.current);
      setRescuedThisRound((r) => r + 1);

      const effectColor =
        bubble.type === "bonus"
          ? "#ffd700"
          : multiplier >= 3
          ? "#ff6b35"
          : multiplier >= 2
          ? "#00ff9f"
          : "#ffffff";

      const effect: PopEffectType = {
        id: generateId(),
        x: bubble.x,
        y: bubble.y,
        score: earned,
        color: effectColor,
      };
      setPopEffects((prev) => [...prev, effect]);

      setBubbles((prev) => prev.filter((b) => b.id !== id));

      const unlocked = await unlockCreature(bubble.creatureId as any);
      if (unlocked) {
        setNewDiscovery(unlocked.name);
        setTimeout(() => setNewDiscovery(null), 3000);
      }
    },
    [endGame, unlockCreature]
  );

  const handleRemoveEffect = useCallback((id: string) => {
    setPopEffects((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const handleRetry = () => {
    router.replace("/game");
  };

  const handleHome = () => {
    router.replace("/");
  };

  const timeColor =
    timeLeft <= 10 ? "#ff4444" : timeLeft <= 20 ? "#ffa500" : "#ffffff";

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#1a0a2e", "#2d1b69", "#4a2a8a", "#2d1b69"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <StarField />

      {bubbles.map((bubble) => (
        <Bubble key={bubble.id} bubble={bubble} onPop={handlePop} />
      ))}

      {popEffects.map((effect) => (
        <PopEffect key={effect.id} effect={effect} onComplete={handleRemoveEffect} />
      ))}

      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <TouchableOpacity onPress={handleHome} style={styles.backBtn}>
          <Feather name="x" size={22} color="#fff" />
        </TouchableOpacity>

        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>Score</Text>
          <Text style={styles.scoreValue}>{score.toLocaleString()}</Text>
        </View>

        <View style={[styles.timerContainer, { borderColor: timeColor }]}>
          <Text style={[styles.timerText, { color: timeColor }]}>{timeLeft}</Text>
        </View>
      </View>

      <View style={styles.comboContainer}>
        <ComboIndicator combo={combo} multiplier={getMultiplier(combo)} />
      </View>

      {newDiscovery && (
        <View style={styles.discoveryBanner}>
          <Text style={styles.discoveryText}>✨ {newDiscovery} rescued!</Text>
        </View>
      )}

      {isGameOver && (
        <View style={styles.overlay}>
          <LinearGradient
            colors={["rgba(0,0,0,0.2)", "rgba(0,0,0,0.6)"]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.gameOverPanel}>
            <Text style={styles.gameOverTitle}>Rescue Mission{"\n"}Complete!</Text>
            <View style={styles.scoreDivider} />
            <Text style={styles.finalScoreLabel}>Score</Text>
            <Text style={styles.finalScore}>{score.toLocaleString()}</Text>
            <Text style={styles.rescuedCount}>{rescuedThisRound} creatures rescued</Text>

            <View style={styles.gameOverButtons}>
              <TouchableOpacity style={styles.retryBtn} onPress={handleRetry}>
                <Text style={styles.retryBtnText}>Retry</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.homeBtn} onPress={handleHome}>
                <Text style={styles.homeBtnText}>Home</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a0a2e",
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 8,
    zIndex: 50,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  scoreContainer: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 6,
  },
  scoreLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  scoreValue: {
    color: "#ffffff",
    fontSize: 26,
    fontWeight: "900",
    textShadowColor: "rgba(180,150,255,0.8)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  timerContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  timerText: {
    fontSize: 20,
    fontWeight: "900",
  },
  comboContainer: {
    position: "absolute",
    bottom: 120,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 40,
  },
  discoveryBanner: {
    position: "absolute",
    top: 140,
    alignSelf: "center",
    backgroundColor: "rgba(255, 215, 0, 0.9)",
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 8,
    zIndex: 60,
  },
  discoveryText: {
    color: "#2d1b00",
    fontWeight: "800",
    fontSize: 16,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
  },
  gameOverPanel: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 32,
    padding: 32,
    alignItems: "center",
    width: width * 0.85,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  gameOverTitle: {
    color: "#ffd700",
    fontSize: 30,
    fontWeight: "900",
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  scoreDivider: {
    width: "80%",
    height: 1,
    backgroundColor: "rgba(255,255,255,0.3)",
    marginVertical: 16,
  },
  finalScoreLabel: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  finalScore: {
    color: "#ffffff",
    fontSize: 48,
    fontWeight: "900",
    textShadowColor: "rgba(180,150,255,0.8)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  rescuedCount: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 14,
    marginTop: 4,
    marginBottom: 24,
  },
  gameOverButtons: {
    flexDirection: "row",
    gap: 16,
  },
  retryBtn: {
    backgroundColor: "#20c9a6",
    borderRadius: 30,
    paddingHorizontal: 32,
    paddingVertical: 14,
    shadowColor: "#20c9a6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  retryBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
  homeBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 30,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
  },
  homeBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
});
