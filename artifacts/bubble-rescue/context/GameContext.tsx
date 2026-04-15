import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type CreatureId =
  | "butterfly"
  | "fairy"
  | "dragon"
  | "cat"
  | "spirit"
  | "firefly"
  | "bird";

export interface Creature {
  id: CreatureId;
  name: string;
  rarity: "common" | "rare";
  unlocked: boolean;
}

export interface GameState {
  highScore: number;
  collection: Creature[];
  totalRescued: number;
  gamesPlayed: number;
}

interface GameContextType {
  gameState: GameState;
  updateHighScore: (score: number) => Promise<void>;
  unlockCreature: (id: CreatureId) => Promise<Creature | null>;
  incrementGamesPlayed: () => Promise<void>;
  incrementRescued: (count: number) => Promise<void>;
}

const defaultCreatures: Creature[] = [
  { id: "butterfly", name: "Flutter", rarity: "common", unlocked: true },
  { id: "fairy", name: "Fairy", rarity: "common", unlocked: true },
  { id: "dragon", name: "Drako", rarity: "common", unlocked: true },
  { id: "bird", name: "Chirpy", rarity: "common", unlocked: false },
  { id: "firefly", name: "Glow", rarity: "common", unlocked: false },
  { id: "cat", name: "Luna", rarity: "rare", unlocked: false },
  { id: "spirit", name: "Moon Spirit", rarity: "rare", unlocked: false },
];

const defaultState: GameState = {
  highScore: 12850,
  collection: defaultCreatures,
  totalRescued: 0,
  gamesPlayed: 0,
};

const STORAGE_KEY = "@bubble_rescue_game_state";

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [gameState, setGameState] = useState<GameState>(defaultState);

  useEffect(() => {
    loadState();
  }, []);

  const loadState = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as GameState;
        const mergedCollection = defaultCreatures.map((dc) => {
          const found = parsed.collection?.find((c) => c.id === dc.id);
          return found || dc;
        });
        setGameState({ ...parsed, collection: mergedCollection });
      }
    } catch {}
  };

  const saveState = async (state: GameState) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  };

  const updateHighScore = useCallback(
    async (score: number) => {
      if (score > gameState.highScore) {
        const next = { ...gameState, highScore: score };
        setGameState(next);
        await saveState(next);
      }
    },
    [gameState]
  );

  const unlockCreature = useCallback(
    async (id: CreatureId): Promise<Creature | null> => {
      const creature = gameState.collection.find((c) => c.id === id);
      if (!creature || creature.unlocked) return null;

      const updatedCollection = gameState.collection.map((c) =>
        c.id === id ? { ...c, unlocked: true } : c
      );
      const next = { ...gameState, collection: updatedCollection };
      setGameState(next);
      await saveState(next);
      return { ...creature, unlocked: true };
    },
    [gameState]
  );

  const incrementGamesPlayed = useCallback(async () => {
    const next = { ...gameState, gamesPlayed: gameState.gamesPlayed + 1 };
    setGameState(next);
    await saveState(next);
  }, [gameState]);

  const incrementRescued = useCallback(
    async (count: number) => {
      const next = {
        ...gameState,
        totalRescued: gameState.totalRescued + count,
      };
      setGameState(next);
      await saveState(next);
    },
    [gameState]
  );

  return (
    <GameContext.Provider
      value={{
        gameState,
        updateHighScore,
        unlockCreature,
        incrementGamesPlayed,
        incrementRescued,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
