export type BubbleType = "normal" | "bonus" | "danger" | "timed";
export type CreatureId =
  | "butterfly"
  | "fairy"
  | "dragon"
  | "cat"
  | "spirit"
  | "firefly"
  | "bird";

export interface BubbleData {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  type: BubbleType;
  creatureId: CreatureId;
  spawnTime: number;
  maxLifetime: number;
}

export interface PopEffect {
  id: string;
  x: number;
  y: number;
  score: number;
  color: string;
}
