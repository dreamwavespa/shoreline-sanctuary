export const CURRENT_RIDE_KEEPSAKE = "snappy-current-keepsake";

export const CURRENT_RIDE_REWARDS = [
  { id: "sand-dollars", label: "3 Sand Dollars", coins: 3 },
  { id: "coconut", label: "1 Coconut", itemId: "coconut" },
  { id: "raw-driftwood-arch", label: "1 Driftwood", itemId: "raw-driftwood-arch" },
  { id: "raw-driftwood-planks", label: "1 Weathered Plank", itemId: "raw-driftwood-planks" },
] as const;

export type CurrentRideReward = (typeof CURRENT_RIDE_REWARDS)[number]["id"];
