import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
  Dimensions,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { StarField } from "@/components/StarField";
import { useGame } from "@/context/GameContext";

const { width } = Dimensions.get("window");
const CARD_SIZE = (width - 48) / 3;

const creatureImages: Record<string, any> = {
  butterfly: require("@/assets/images/creature_butterfly.png"),
  fairy: require("@/assets/images/creature_fairy.png"),
  dragon: require("@/assets/images/creature_dragon.png"),
  cat: require("@/assets/images/creature_cat.png"),
  spirit: require("@/assets/images/creature_spirit.png"),
  firefly: require("@/assets/images/creature_firefly.png"),
  bird: require("@/assets/images/creature_bird.png"),
};

export default function CollectionScreen() {
  const insets = useSafeAreaInsets();
  const { gameState } = useGame();
  const { collection } = gameState;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#0a0520", "#1a0a4a", "#0d1a3a"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <StarField />

      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>BUBBLE{"\n"}RESCUE</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.grid,
          { paddingBottom: bottomPad + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {collection.map((creature) => (
          <View key={creature.id} style={styles.cardWrapper}>
            {creature.unlocked ? (
              <View
                style={[
                  styles.card,
                  styles.cardUnlocked,
                  creature.rarity === "rare" && styles.cardRare,
                ]}
              >
                <Image
                  source={creatureImages[creature.id]}
                  style={styles.creatureImage}
                  resizeMode="contain"
                />
                <Text style={styles.creatureName}>{creature.name}</Text>
                {creature.rarity === "rare" && (
                  <View style={styles.rareBadge}>
                    <Text style={styles.rareBadgeText}>RARE</Text>
                  </View>
                )}
              </View>
            ) : (
              <View style={[styles.card, styles.cardLocked]}>
                <View style={styles.lockedContent}>
                  <View style={styles.shadowCreature} />
                  <View style={styles.lockIcon}>
                    <Text style={styles.lockEmoji}>🔒</Text>
                  </View>
                </View>
                <Text style={styles.lockedName}>???</Text>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0520",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: 2,
    textShadowColor: "rgba(180,150,255,0.8)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 12,
    justifyContent: "flex-start",
  },
  cardWrapper: {
    width: CARD_SIZE,
  },
  card: {
    width: CARD_SIZE,
    height: CARD_SIZE + 24,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 8,
  },
  cardUnlocked: {
    backgroundColor: "rgba(100,80,200,0.35)",
    borderWidth: 1.5,
    borderColor: "rgba(180,150,255,0.4)",
    shadowColor: "#a080ff",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 4,
  },
  cardRare: {
    backgroundColor: "rgba(80,60,160,0.5)",
    borderColor: "rgba(255,215,0,0.5)",
    shadowColor: "#ffd700",
  },
  cardLocked: {
    backgroundColor: "rgba(30,20,60,0.7)",
    borderWidth: 1,
    borderColor: "rgba(80,60,120,0.4)",
  },
  creatureImage: {
    width: CARD_SIZE * 0.72,
    height: CARD_SIZE * 0.72,
  },
  creatureName: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 4,
  },
  rareBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "#ffd700",
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  rareBadgeText: {
    color: "#2d1b00",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  lockedContent: {
    width: CARD_SIZE * 0.65,
    height: CARD_SIZE * 0.65,
    alignItems: "center",
    justifyContent: "center",
  },
  shadowCreature: {
    width: CARD_SIZE * 0.55,
    height: CARD_SIZE * 0.55,
    borderRadius: CARD_SIZE * 0.275,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  lockIcon: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  lockEmoji: {
    fontSize: 24,
  },
  lockedName: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 8,
  },
});
