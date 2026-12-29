// Sanctuary Explorer's Notebook — data module.
// Source: "Shoreline Sanctuary: Explorer's Notebook Design Blueprint" design doc.

import { MUSEUM_KEY } from "./museum";

export type NotebookEntryKind = "item" | "villager" | "sighting" | "tidepool" | "cadence";

export interface NotebookEntry {
  id: string;
  kind: NotebookEntryKind;
  note: string;
  name?: string;
  icon?: string;
}

export interface NotebookSection {
  id: string;
  title: string;
  anchorVillagerId: string;
  entries: NotebookEntry[];
  completionReward?: string;
  showUndiscoveredNotes?: boolean;
  completionRewardItemId?: string;
}

export const NOTEBOOK_SECTIONS: NotebookSection[] = [
  {
    id: "coastal-sewing-materials",
    title: "Coastal Sewing Materials",
    anchorVillagerId: "coralie",
    completionReward: "Magic Thimble — choose thread colors in the Coastal Sewing Studio",
    completionRewardItemId: "magic-sewing-thimble",
    entries: [
      { id: "cotton-plant-seeds", kind: "item", note: "Shelby sells seeds for permanent cotton plants in Coconut Grove." },
      { id: "catnip-plant-seeds", kind: "item", note: "Shelby sells seeds for permanent catnip plants in Coconut Grove." },
      { id: "cotton-balls", kind: "item", note: "Soft stuffing harvested from cotton plants year-round." },
      { id: "catnip", kind: "item", note: "Fragrant leaves harvested for Marshmallow's future cat toys." },
      { id: "washed-beach-towel", kind: "item", note: "A towel washed onto the beach; later recyclable into two pieces of fabric." },
      { id: "bird-feather", kind: "item", note: "A feather discovered on the beach or while tending Coconut Grove." },
    ],
  },
  {
    id: "keys",
    title: "Keys",
    anchorVillagerId: "maeve",
    showUndiscoveredNotes: true,
    entries: [
      { id: "island-saltworn-key", kind: "item", icon: "🔑", note: "Find it on the offshore island’s pocket beach after lighting the lighthouse. It opens the former keeper’s supply locker." },
      { id: MUSEUM_KEY, kind: "item", note: "Where to find it — open sealed frosted bottles. What it opens — bring the key to Barnaby in the Hidden Cove to unlock Shoreline Museum in the Lighthouse Library." },
      { id: "tide-trinket-key", kind: "item", icon: "🔑", note: "Where to find it — a rare find in the Hidden Cove. What it opens — the time capsule beneath the pale-striped stone in the Cove. Look for the stone when the Lighthouse weather station forecasts an unusually low tide." },
      { id: "salvage-brass-key", kind: "item", note: "Where to find it — look for it among the requested artifacts during Shipwreck Salvage. What it does — it is a salvage collectible and a favorite gift for Shelby." },
      { id: "winter-silver-snowflake-key", kind: "item", icon: "🔑", note: "Where to find it — chip open Winter Cove ice blocks or trade with the Beach picnic basket seagull. What it opens — daytime and nighttime treasure chests that wash ashore on the Beach." },
      { id: "winter-golden-shell-key", kind: "item", icon: "🔑", note: "Where to find it — chip open Winter Cove ice blocks or search the Hut patio after sunrise for Archie’s gifts. What it opens — sealed journals in the Lighthouse Library’s Journal Cabinet." },
    ],
  },
  {
    id: "twinkle-beach-hut-furniture",
    title: "Twinkle's Seashell Furniture Collection",
    anchorVillagerId: "twinkle",
    completionReward: "Discover all six furnishings for Twinkle's future beach hut",
    entries: [
      { id: "twinkle-pearl-shell-chair", kind: "item", note: "A seafoam-cushioned shell chair for the beach hut." },
      { id: "twinkle-moonlit-shell-lamp", kind: "item", note: "A glowing crescent shell lamp for a cozy corner." },
      { id: "twinkle-driftwood-shell-bookshelf", kind: "item", note: "A driftwood shelf adorned with shells and books." },
      { id: "twinkle-seashell-treasure-chest", kind: "item", note: "A shell-and-pearl covered keepsake chest." },
      { id: "twinkle-clamshell-fountain", kind: "item", note: "A cascading three-tier clamshell fountain." },
      { id: "twinkle-pearlescent-bottle", kind: "item", note: "A shimmering small bottle for shelf decoration." },
    ],
  },

  {
    id: "imported-botanicals",
    title: "Shelby's Imported Botanicals",
    anchorVillagerId: "shelby",
    completionReward: "Discover all three imported mystery plants",
    entries: [
      { id: "island-vanilla-orchid", kind: "item", note: "Grown from Shelby's imported island seed packet." },
      { id: "moonmint-leaves", kind: "item", note: "Grown from Shelby's imported island seed packet." },
      { id: "tropical-hibiscus", kind: "item", note: "Grown from Shelby's imported island seed packet." },
    ],
  },
  {
    id: "shelldon-treasures",
    title: "Sheldon's Treasures from the Tides",
    anchorVillagerId: "shelldon",
    completionReward: "Complete Sheldon's four friendship milestones",
    entries: [
      { id: "shelldon-botanical-journal", kind: "item", note: "Friendship reward for 3 loved gifts. An illustrated record of Shelldon's coastal travels." },
      { id: "shelldon-verdant-tide-shell", kind: "item", note: "Friendship reward for 5 loved gifts. An iridescent shell patterned with golden leaves." },
      { id: "shelldon-turtle-watering-can", kind: "item", note: "Friendship reward for 8 loved gifts. Reduces Coconut Grove flowerbed growing time to 20 minutes." },
      { id: "shelldon-moon-tide-seed", kind: "item", note: "Friendship reward for 12 loved gifts. Plant it in the Coconut Grove to grow a Moon Tide Blossom." },
    ],
  },
  {
    id: "gems-restorations",
    title: "Gems & Restorations",
    anchorVillagerId: "kaiana",
    completionReward: "Kaiana’s Antique Crystal Curio Case",
    completionRewardItemId: "kaiana-antique-crystal-curio-case",
    entries: [
      { id: "moonstone", kind: "item", note: "Look for Seaweed’s rotating Moonlit Pocket Stone discovery (12 Sand Dollars). Marella and Orion love it as a gift. You can also use it in custom jewelry or trade it with Misty on a full-moon night." },
      { id: "carnelian", kind: "item", note: "Found after a Star Wish returns — warm glow, energy for the cottage." },
      { id: "moss-agate", kind: "item", note: "Near Kai the Clam in the Tide Pools. Green fern-like veins inside clear stone." },
      { id: "tarnished-compass", kind: "item", note: "Bought from Seaweed or pulled from the old shipwreck, waiting to be restored." },
      { id: "locket", kind: "item", note: "An antique locket, salt-worn but still hinged." },
      { id: "trophy-compass", kind: "item", note: "From the locked chest on the Hidden Beach." },
      { id: "magnifying-glass", kind: "item", note: "A brass-handled lens found while searching the Hidden Cove chest." },
      { id: "display-mariners-compass", kind: "item", note: "Secluded Cove, from a rusty chest. Carefully repaired by Kaiana — still points home." },
      { id: "firefly-jar", kind: "item", note: "A glowing lantern, hand-caught at dusk." },
    ],
  },
  {
    id: "wildlife-sightings",
    title: "Wildlife & Sightings",
    anchorVillagerId: "penelope",
    completionReward: "Golden Feather (Crafts Special Wish Bottle)",
    completionRewardItemId: "golden-feather",
    entries: [
      { id: "sandy", kind: "villager", note: "Sandy the Sandpiper — scurries the intertidal zone after every storm." },
      { id: "olli", kind: "villager", note: "Olli the Octopus — a playful ink artist who hides in plain sight." },
      { id: "kai", kind: "villager", note: "Kai the Clam — hides beneath wet sand with a gentle pfft-squirt." },
      { id: "sunny", kind: "villager", note: "Sunny the Starfish — lounges on the Tide Pool stones." },
      { id: "coral", kind: "villager", note: "Coral the Seahorse — tends the Underwater Village gardens." },
      { id: "mina", kind: "villager", note: "Mina the Manatee — bakes in her kelp kitchen." },
      { id: "bubbles", kind: "villager", note: "Bubbles the Dolphin — delivers Message Bottles and mystery gifts." },
      { id: "pearl", kind: "villager", note: "Pearl the Oyster — formed slowly over days of friendship." },
      { id: "splash", kind: "villager", note: "Splash the Seal — tells whimsical fishing tales." },
      { id: "shelldon", kind: "villager", note: "Shelldon the Giant Sea Turtle — visits on \"Shelldon Sundays.\"" },
      { id: "shelby", kind: "villager", note: "Shelby the Crab Captain — arrives with the trading ship." },
      { id: "misty", kind: "villager", note: "Misty the Moon Jellyfish — only seen on full moon nights." },
      { id: "angel", kind: "villager", note: "Angel the Angelfish — returns Star Wish Bottles from the sea." },
      { id: "rainbow-starfish", kind: "tidepool", name: "Rainbow the Starfish", icon: "🌈", note: "A multicolored sea star resting safely beneath the clear water." },
      { id: "pip-urchin", kind: "tidepool", name: "Pip the Sea Urchin", icon: "🟣", note: "A small purple-blue urchin tucked carefully between two rocks." },
      { id: "sparkle-fish", kind: "tidepool", name: "Sparkle the Fish", icon: "🐟", note: "Her silver scales flash like a tiny rainbow when sunlight reaches the pool." },
      { id: "barnaby-hermit-crab", kind: "tidepool", name: "Barnaby the Hermit Crab", icon: "🦀", note: "The cozy shell-seeker from the message bottle, now exploring the tide pool." },
      { id: "pearl-clam", kind: "tidepool", name: "Pearl-Bearing Clam", icon: "🦪", note: "A patient clam holding a softly luminous pearl." },
      { id: "sea-anemones", kind: "tidepool", name: "Sea Anemone Garden", icon: "🪸", note: "Pink and coral anemones waving gently in the moving water." },
      { id: "sea-lettuce-patch", kind: "tidepool", name: "Sea Lettuce Patch", icon: "🥬", note: "Bright green edible leaves growing where the clean water flows." },
    ],
  },
  {
    id: "beachcombing-shells",
    title: "Beachcombing & Shells",
    anchorVillagerId: "sunny",
    completionReward: "Pastel Shell Paint Patterns",
    completionRewardItemId: "pattern-pastel-shell-set",
    entries: [
      { id: "shell-scallop", kind: "item", note: "Common along the tideline, ridged like a fan." },
      { id: "shell-whelk", kind: "item", note: "Smooth and spiraled — hermit crabs love these." },
      { id: "shell-cowrie", kind: "item", note: "Glossy and small, warm to the touch." },
      { id: "shell-clam", kind: "item", note: "Paired halves, often found still hinged." },
      { id: "shell-conch", kind: "item", note: "Hold it to your ear — you'll swear you hear the tide." },
      { id: "shell-murex", kind: "item", note: "Spiky and dramatic, a diver's favorite find." },
      { id: "shell-sanddollar", kind: "item", note: "Bleached pale by the sun and surf." },
      { id: "shell-abalone", kind: "item", note: "Iridescent on the inside — rare and treasured." },
      { id: "iridescent-shell", kind: "item", note: "Catches the light like a tiny rainbow." },
      { id: "shell-opal-rare", kind: "item", note: "Kai's secret burrow trade — vanishingly rare." },
      { id: "sand-snow-white", kind: "item", note: "Pure white island sand found along the shore and across the shifting sandbars." },
      { id: "glass-white", kind: "item", note: "Frosted sea glass swatch — Melody's favorite." },
      { id: "glass-teal", kind: "item", note: "Deep ocean teal, polished smooth by the surf." },
      { id: "glass-rainbow", kind: "item", note: "Neon-bright — said to hold the light of falling stars." },
    ],
  },
  {
    id: "moonlit-beach-finds",
    title: "Moonlit Beach Finds",
    anchorVillagerId: "sunny",
    completionReward: "A complete collection of nighttime beach treasures",
    entries: [
      { id: "moonlit-sea-glass", kind: "item", note: "A glowing piece of sea glass found on the beach after dark." },
      { id: "milky-moonstone-pebbles", kind: "item", note: "Smooth creamy pebbles with a moonlit blue shimmer." },
      { id: "ceramic-bell", kind: "item", note: "A tiny bell washed ashore at night, perfect for future wind chimes." },
      { id: "moonwashed-shell", kind: "item", note: "A pale pearlescent shell found in the moonlit tide." },
      { id: "tideglow-pebble", kind: "item", note: "A rare softly glowing pebble washed in by the night tide." },
      { id: "glowing-sand-dollar", kind: "item", note: "An exceptionally rare luminous sand dollar; repeat finds can be saved for crafts." },
    ],
  },
  {
    id: "lighthouse-lookout",
    title: "Lighthouse Lookout",
    anchorVillagerId: "marella",
    completionReward: "Master Lookout Journal Page — Unlocks Celeste & Orion",
    completionRewardItemId: "master-lookout-journal-page",
    entries: [
      { id: "lookout-humpback-pod", kind: "sighting", name: "Humpback Whale Pod", icon: "🐋", note: "Three humpbacks surfaced beyond the western cove in a cloud of silver mist." },
      { id: "lookout-sunlit-sailboat", kind: "sighting", name: "Sunlit Sailboat", icon: "⛵", note: "A small white sailboat crossed the horizon beneath a bright teal sail." },
      { id: "lookout-dolphin-family", kind: "sighting", name: "Dolphin Family", icon: "🐬", note: "A family leapt beside the eastern reef, with the smallest dolphin close behind." },
      { id: "lookout-roseate-spoonbills", kind: "sighting", name: "Roseate Spoonbills", icon: "🦩", note: "Four unusual pink spoonbills circled high above the island." },
      { id: "lookout-distant-island", kind: "sighting", name: "Distant Moonlit Island", icon: "🏝️", note: "A tiny island appeared beyond the western cove, outlined in moonlight." },
      { id: "lookout-lantern-boat", kind: "sighting", name: "Lantern Fishing Boat", icon: "🚤", note: "Three warm lanterns bobbed across the dark horizon and reflected in the water." },
      { id: "lookout-moonlit-whale", kind: "sighting", name: "Moonlit Whale", icon: "🐳", note: "A lone whale lifted its silver-lit tail beside the eastern reef." },
      { id: "lookout-shooting-stars", kind: "sighting", name: "Shooting Star Pair", icon: "🌠", note: "Two stars crossed above the lighthouse, one gold and one blue." },
    ],
  },
  {
    id: "cottage-chronicle",
    title: "Cottage Chronicle",
    anchorVillagerId: "melody",
    completionReward: "Unlocks the full 4-part Island Melody track",
    entries: [
      { id: "melody", kind: "villager", note: "Stage 1 — Melody's Sunlit Jewelry Parlor welcomes you home." },
      { id: "coralie", kind: "villager", note: "Stage 2 — Coralie's Bioluminescent Grotto blooms below." },
      { id: "marella", kind: "villager", note: "Stage 3 — Marella's Celestial Observatory opens above." },
      { id: "kaiana", kind: "villager", note: "Stage 4 — Kaiana's Antique Restoration Studio, tucked in the attic." },
    ],
  },
  {
    id: "cadence-playroom",
    title: "Cadence's Playroom & Keepsakes",
    anchorVillagerId: "cadence",
    completionReward: "Miniature Driftwood Toy Box (Furniture Piece)",
    completionRewardItemId: "cadence-driftwood-toy-box",
    entries: [
      { id: "cadence-ducky", kind: "cadence", name: "Squeaky Yellow Rubber Ducky", icon: "🐤", note: "Rescued from the outer Sandbars by raft and returned safely to Cadence for bedtime." },
      { id: "cadence-silver-spoon", kind: "cadence", name: "Engraved Silver Baby Spoon", icon: "🥄", note: "An antique sunken-ship relic polished by Kaiana for Cadence's feeding routines." },
      { id: "cadence-golden-rattle", kind: "cadence", name: "Golden Pearl Rattle", icon: "✨", note: "A golden sphere inlaid with tiny pink pearls from Pearl the Oyster." },
      { id: "cadence-signature-beach-ball", kind: "item", note: "Cadence's blush-pink and seafoam beach ball with cheerful gold star panels." },
      { id: "food-cadence-warm-rose-milk", kind: "item", note: "A baby-sized bottle of coconut cream warmed with sea-rose petals until blush pink." },
    ],
  },
];
