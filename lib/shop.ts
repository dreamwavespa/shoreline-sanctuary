export interface ShopStockItem {
  itemId: string;
  price: number;
  quantity?: number;
  note: string;
}

export interface SeaweedDiscovery extends ShopStockItem {
  title: string;
  story: string;
}

export const GLAZE_PACKS: Record<string, { contents: { itemId: string; count: number }[] }> = {
  "glaze-pack-classic": { contents: [{ itemId: "glaze-ruby-red", count: 5 }, { itemId: "glaze-sunflower-yellow", count: 5 }, { itemId: "glaze-sky-blue", count: 5 }] },
  "glaze-pack-pastels": { contents: [{ itemId: "glaze-sea-foam-green", count: 5 }, { itemId: "glaze-baby-pink", count: 5 }, { itemId: "glaze-pearl-white", count: 5 }] },
  "glaze-pack-earth": { contents: [{ itemId: "glaze-midnight-black", count: 5 }, { itemId: "glaze-purple-grape", count: 5 }, { itemId: "glaze-chocolate-brown", count: 5 }] },
  "glaze-pack-specialty": { contents: [{ itemId: "glaze-metallic-gold", count: 4 }, { itemId: "glaze-shimmering-silver", count: 4 }, { itemId: "iridescent-pottery-glaze", count: 4 }] },
};

export const SHOP_STOCK: ShopStockItem[] = [
  { itemId: "bottle-writing-paper", price: 3, quantity: 5, note: "Five sheets for sending letters from the bottle pavilion." },
  { itemId: "birdseed", price: 1, note: "One serving for Robin’s refillable pinecone feeder. Buy five servings for 5 sand dollars." },
  { itemId: "glaze-pack-classic", price: 35, note: "5 portions each of 3 glaze colors; 15 portions total. Contents added directly to inventory." },
  { itemId: "glaze-pack-pastels", price: 40, note: "5 portions each of 3 glaze colors; 15 portions total. Contents added directly to inventory." },
  { itemId: "glaze-pack-earth", price: 40, note: "5 portions each of 3 glaze colors; 15 portions total. Contents added directly to inventory." },
  { itemId: "glaze-pack-specialty", price: 60, note: "4 portions each of 3 glaze colors; 12 portions total. Contents added directly to inventory." },

  { itemId: "uv-dive-torch", price: 25, note: "Illuminates the deepest cave and reveals fluorescence." },
  { itemId: "deep-fins", price: 45, note: "Stabilizes you in the Siphon Trench currents." },
  { itemId: "reserve-tank", price: 75, note: "Enables the Abyssal Hearth with fins and a UV torch." },

  { itemId: "food-beach-plum-jelly", price: 4, note: "A sweet shoreline favorite." },
  { itemId: "food-seaweed-chips", price: 3, note: "Crisp, salty, and packed by Seaweed." },
  { itemId: "soothing-sea-salt", price: 3, note: "Useful in the kitchen and workshop." },
  { itemId: "glass-blue", price: 6, note: "A polished cobalt piece from deeper water." },
  { itemId: "shell-abalone", price: 7, note: "An iridescent shell for crafting or gifting." },
  { itemId: "copper-wire", price: 5, note: "Weathered wire cleaned and coiled for custom earrings and pendants." },
  { itemId: "tarnished-compass", price: 10, note: "A small brass compass awaiting restoration." },
];

export const SELL_PRICES: Record<string, number> = {
  "lobster-trap": 18,
  "coastal-polished-pebble-pouch": 8,
  "colorful-gemstone-pouch": 15,
  "rare-shimmering-stone-pouch": 25,
  "crystal-walrus": 12,
  "crystal-dolphin": 12,
  "polished-enhydro": 6,
  "raw-driftwood-arch": 1,
  "raw-driftwood-planks": 2,
  "raw-barnacle-wood": 2,
  "raw-stone": 1,
  "raw-pebbles": 1,
  "wild-beach-plum": 2,
  "seaweed-fronds": 1,
  "sea-lettuce": 2,
  "shell-scallop": 1,
  "shell-whelk": 2,
  "shell-cowrie": 2,
  "shell-clam": 1,
  "shell-conch": 3,
  "shell-abalone": 4,
  "glass-green": 2,
  "glass-white": 2,
  "glass-teal": 3,
  "glass-amber": 3,
  "glass-blue": 4,
  "glass-pink": 4,
  "glass-purple": 5,
  "food-beach-plum-jelly": 3,
  "food-seaweed-chips": 2,
  "food-sea-lettuce-wrap": 4,
  "bottled-rose-milk": 7,
  "shipwreck-teapot-restored": 30,
  "seashell-treasure-chest": 28,
  "sea-glass-mirror": 35,
  "sewing-seashell-pillow": 12,
  "sewing-moon-pillow": 12,
  "sewing-luxury-feather-pillow": 20,
  "sewing-patchwork-beach-blanket": 24,
  "sewing-cozy-fluffy-baby-blanket": 18,
  "sewing-turtle-plushie": 17,
  "sewing-octopus-plushie": 18,
  "sewing-moon-jelly-plushie": 21,
  "sewing-fluffy-snowball-cat-toy": 9,
  "sewing-catnip-moon": 12,
  "sewing-crinkly-starfish": 12,
  "sewing-seaside-knit-hat": 19,
  "sewing-seaside-mittens": 17,
  "sewing-cozy-christmas-sweater": 32,
  "sewing-pumpkin-spice-latte-plush": 21,
  "sewing-fluffy-snowman-plush": 23,
  "sewing-rainbow-and-cloud-plush": 24,
  "sewing-plush-flower-pillow": 19,
  "beach-umbrella": 8,
  "picnic-basket": 8,
  "coastal-salt-lamp": 10,
  "woven-sun-hat": 9,
  "wind-chime": 10,
  "beach-bag": 6,
  "shoreline-snow-globe": 12,
  "coastal-beeswax-candle": 14,
  "glowing-moonlight-candle": 18,
  "angels-tidal-geode-candle": 24,
  "bottle-sunset-shoreline": 5,
  "bottle-subaquatic-sandbar": 6,
  "bottle-legendary-tidepool": 9,
  "star-wish-bottle": 10,
  "beach-bottle": 8,
};


// Finished pottery can be traded without selling permanent mastery or glaze-kit rewards.
const POTTERY_BASE_VALUES: Record<string, number> = {
  "ceramic-coffee-mug": 12, "scalloped-dinner-plate": 16, "cauldron-candle-holder": 14, "glowing-cauldron-candle": 30,
  "flower-vase": 10, "coastal-bowl": 8, "seashell-cup": 9, "driftwood-candleholder": 11,
  "porcelain-tea-set": 20, "pearl-vase": 14, "porcelain-bowl": 12, "moonlight-candleholder": 15,
};
export function potterySalePrice(itemId: string): number {
  const [shape, finish] = itemId.split("--");
  const base = POTTERY_BASE_VALUES[shape];
  if (!base) return 0;
  if (!finish) return base;
  if (finish.startsWith("special-")) return base + 20;
  const rareGlazes = ["iridescent-pottery-glaze", "pearl-pottery-glaze", "glaze-metallic-gold", "glaze-shimmering-silver", "glaze-pearl-white"];
  return base + (rareGlazes.includes(finish) ? 10 : 2);
}
export function seaweedSalePrice(itemId: string): number {
  if (itemId.startsWith("sewing-embroidered-")) {
    // Custom embroidery commands a premium without selling the tools or friendship rewards.
    const base = itemId.includes("blanket") ? 24 : 15;
    return base + 6;
  }
  return SELL_PRICES[itemId] || potterySalePrice(itemId);
}

export const SEAWEED_DISCOVERIES: SeaweedDiscovery[] = [
  {
    itemId: "moonstone",
    price: 12,
    title: "Moonlit Pocket Stone",
    note: "A silvery stone for Maeve or a special display.",
    story: "Seaweed found it beneath a ledge just as the morning tide turned.",
  },
  {
    itemId: "bioluminescent-shard",
    price: 14,
    title: "Deep-Water Glimmer",
    note: "A glowing shard recovered beyond the reef.",
    story: "It flashed blue inside a narrow rock hollow and lit Seaweed's whole dive bag.",
  },
  {
    itemId: "salvage-porcelain-cup",
    price: 13,
    title: "Blue Harbor Teacup",
    note: "Delicate old porcelain with a painted wave border.",
    story: "Seaweed spotted its blue pattern through a veil of swaying kelp.",
  },
  {
    itemId: "shell-opal-rare",
    price: 15,
    title: "Opal Tide Shell",
    note: "A rare shell that shines pink, blue, and pearl white.",
    story: "A gentle current rolled it right across Seaweed's paws at sunrise.",
  },
];

export function getTodaysDiscovery(date = new Date()): SeaweedDiscovery {
  const dateKey = `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}-${date.getUTCDate()}`;
  let hash = 0;
  for (const char of dateKey) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return SEAWEED_DISCOVERIES[hash % SEAWEED_DISCOVERIES.length];
}

export function getShopDateKey(date = new Date()): string {
  return `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}-${date.getUTCDate()}`;
}
