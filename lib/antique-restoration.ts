const LANTERN_RESTORATION_STEPS = [
  { action: "Clean the glass and copper", result: "The salt is gone. One glass pane still has a crack." },
  { action: "Fit a new glass pane", result: "The new pane fits snugly. The lantern needs a fresh wick." },
  { action: "Replace the wick", result: "The new wick is in place. The lantern is ready to light." },
  { action: "Light the restored lantern", result: "The lantern is lit. Kaiana has placed it in the antiques cabinet." },
];

export const LANTERN_PROJECT_ID = "salvage-ship-lantern";

export const RESTORATION_PROJECTS: {
  id: string;
  name: string;
  artwork: string;
  atlas?: { salvaged: string; restored: string };
  steps: { action: string; result: string }[];
}[] = [
  {
    id: LANTERN_PROJECT_ID,
    name: "Cabin Oil Lantern",
    artwork: "cabin-oil-lantern.webp",
    steps: LANTERN_RESTORATION_STEPS,
  },
  {
    id: "salvage-spyglass",
    name: "Captain’s Spyglass",
    artwork: "captains-spyglass.webp",
    steps: [
      { action: "Clean the lens and brass", result: "The salt lifts away, revealing a crack across the front lens." },
      { action: "Fit a clear replacement lens", result: "The new glass is clear. The brass tubes are ready to adjust." },
      { action: "Bring the spyglass into focus", result: "The image snaps into focus. The spyglass is ready to use from the cabinet." },
    ],
  },
  {
    id: "salvage-silver-spoon",
    name: "Engraved Silver Spoon",
    artwork: "engraved-silver-spoon.webp",
    steps: [
      { action: "Wash away the grit", result: "The grit is gone. Dark tarnish still covers the silver." },
      { action: "Polish the silver and handle", result: "The silver shines again, and a tiny anchor stands out on the handle." },
    ],
  },
  {
    id: "salvage-dolphin-carving",
    name: "Carved Dolphin Figure",
    artwork: "carved-dolphin-figure.webp",
    steps: [
      { action: "Brush sand out of the carving", result: "The brush frees sand from the fins and the grooves in the base." },
      { action: "Wax the wood and buff it", result: "The wood warms to a honey color and the carved grain is clear." },
    ],
  },
  {
    id: "salvage-ships-bell",
    name: "Ship’s Bell",
    artwork: "restored-ships-bell.webp",
    steps: [
      { action: "Brush away the salt and grit", result: "The loose grit falls away. The clapper is still stiff." },
      { action: "Free the clapper and polish the bronze", result: "The clapper swings freely, and a tiny anchor shows through the polished bronze." },
      { action: "Ring the restored bell", result: "The ship’s bell rings. You can ring it again in the antiques cabinet." },
    ],
  },
  {
    id: "salvage-brass-key",
    name: "Captain’s Brass Key",
    artwork: "restored-cottage-antiques.webp",
    atlas: { salvaged: "left top", restored: "left center" },
    steps: [
      { action: "Brush grit out of the teeth", result: "The brush clears the grit from the teeth and the grooves around the bow." },
      { action: "Polish the brass", result: "The captain’s anchor crest emerges on the polished brass." },
    ],
  },
  {
    id: "salvage-porcelain-cup",
    name: "Blue Porcelain Teacup",
    artwork: "restored-cottage-antiques.webp",
    atlas: { salvaged: "right top", restored: "center" },
    steps: [
      { action: "Wipe salt from the porcelain", result: "The salt lifts away and a faint cobalt wave appears." },
      { action: "Fit the missing chip", result: "The chip settles into place along the rim." },
      { action: "Buff the porcelain", result: "The ivory glaze shines, and the cobalt waves are clear again." },
    ],
  },
  {
    id: "locket",
    name: "Antique Locket",
    artwork: "restored-cottage-antiques.webp",
    atlas: { salvaged: "center bottom", restored: "right center" },
    steps: [
      { action: "Free the clasp", result: "The clasp moves again. The delicate hinge is ready to open." },
      { action: "Polish the gold cover", result: "Tiny flowers shine on the cover. You can open the locket in the antiques cabinet." },
    ],
  },
];

export function restoredAntiqueId(id: string) {
  return `restored-${id}`;
}

export const RESTORED_ANTIQUE_IDS = RESTORATION_PROJECTS.map(({ id }) => restoredAntiqueId(id));

export function restoreAntiqueInventory(inventory: Record<string, number>, id: string) {
  const restored = restoredAntiqueId(id);
  if (!RESTORED_ANTIQUE_IDS.includes(restored) || !(inventory[id] > 0)) return null;
  return { ...inventory, [id]: inventory[id] - 1, [restored]: (inventory[restored] || 0) + 1 };
}
