export type ChestKind = "day" | "night";

const loot = {
  day: [
    ["pearl-silver", "pearl-rainbow"],
    ["moss-agate", "carnelian"],
    ["shell-abalone", "shell-opal-rare"],
  ],
  night: [
    ["moonlit-sea-glass", "moonwashed-shell", "tideglow-pebble"],
    ["glowing-sand-dollar", "pearl-glow-dark", "glass-aquamarine-glow"],
  ],
};

export function rollChestRewards(kind: ChestKind) {
  return {
    items: loot[kind].map(pool => pool[Math.floor(Math.random() * pool.length)]),
    coins: kind === "day" ? 4 + Math.floor(Math.random() * 5) : 0,
  };
}

export const SEALED_JOURNALS = [
  {
    id: "lantern-watch",
    title: "The Lantern Watch",
    text: "The first winter we kept the light, everyone brought a candle. The baker carried hers in a blue cup, and the children tucked theirs inside shells to shelter the flame. By dusk there was a trail of lights from the shore to our door.",
  },
  {
    id: "shell-tide",
    title: "The Tide of Golden Shells",
    text: "After the storm the beach looked as if someone had scattered gold along the waterline. We each took one shell and left the rest for the next walkers. I kept mine on the sill, where it caught the light every morning.",
  },
] as const;
