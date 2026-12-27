import {
  KITCHEN_RECIPES as BASE_KITCHEN_RECIPES,
} from "./recipes-base";

export type { CookRecipe, CraftRecipe, SandArtRecipe } from "./recipes-base";
export {
  JEWELRY_RECIPES,
  DECOR_RECIPES,
  RAFT_RECIPE,
  SAND_ART_RECIPES,
} from "./recipes-base";

export const SHIP_INSTRUMENT_RECIPES = [
  {
    id: "driftwood-rain-stick",
    name: "Driftwood Rain Stick",
    description: "Fill a hollow piece of driftwood with pebbles and a pearl. Play it in the ship’s Community Music Corner.",
    cost: [
      { itemId: "raw-driftwood-arch", count: 1 },
      { itemId: "raw-pebbles", count: 3 },
      { itemId: "pearl-white", count: 1 },
    ],
  },
  {
    id: "seashell-drum-set",
    name: "Seashell Drum Set",
    description: "Mount scallop shells on a driftwood stand with fabric and copper wire. Play it in the ship’s Community Music Corner.",
    cost: [
      { itemId: "raw-driftwood-arch", count: 2 },
      { itemId: "recycled-fabric", count: 2 },
      { itemId: "shell-scallop", count: 3 },
      { itemId: "copper-wire", count: 1 },
    ],
  },
];

export const COOKIES_AND_MILK_RECIPE_CARD = "advent-cookies-milk-recipe";
export const COOKIES_AND_MILK_DISH = "food-christmas-cookies-and-milk";

export function cookiesAndMilkUnlocked(state: {
  inventory: Record<string, number>;
  notebookDiscovered: Record<string, boolean>;
}) {
  return (state.inventory[COOKIES_AND_MILK_RECIPE_CARD] || 0) > 0 ||
    !!state.notebookDiscovered[COOKIES_AND_MILK_RECIPE_CARD];
}

export const KITCHEN_RECIPES = [
  ...BASE_KITCHEN_RECIPES,
  {
    id: "christmas-cookies-and-milk",
    name: "Christmas Cookies & Milk",
    description: "Freshly baked Christmas cookies with a glass of chilled coconut milk. In Shoreline, sweet island cane replaces sugar and coconut cream supplies the butter and milk.",
    cost: [
      { itemId: "flour", count: 2 },
      { itemId: "sweet-island-cane", count: 1 },
      { itemId: "coconut-cream", count: 2 },
      { itemId: "eggs", count: 1 },
    ],
    outputItemId: COOKIES_AND_MILK_DISH,
    station: "Baking Oven",
    season: "Year-round" as const,
  },
  {
    id: "winter-spice-drink", name: "Winter Spice Drink",
    description: "A creamy winter drink scented with cinnamon, ginger, and vanilla.",
    cost: [{ itemId: "eggs", count: 1 }, { itemId: "vanilla", count: 1 }, { itemId: "coconut-cream", count: 1 }, { itemId: "sweet-island-cane", count: 1 }, { itemId: "cinnamon", count: 1 }, { itemId: "ginger-spice", count: 1 }],
    outputItemId: "food-winter-spice-drink", station: "Prep Counter & Teapot", season: "Year-round" as const,
  },
  {
    id: "fluffy-snowball-cookies", name: "Fluffy Snowball Cookies",
    description: "Round, snowy-white cookies with a soft marshmallow center.",
    cost: [{ itemId: "eggs", count: 1 }, { itemId: "flour", count: 1 }, { itemId: "vanilla", count: 1 }, { itemId: "sweet-island-cane", count: 2 }, { itemId: "food-campfire-marshmallow", count: 2 }],
    outputItemId: "food-fluffy-snowball-cookies", station: "Baking Oven", season: "Year-round" as const,
  },
  { id: "pinecone-bird-feeder", name: "Pinecone Bird Feeder", description: "Prepare a reusable feeder for Robin's sanctuary with a pinecone, coconut cream and birdseed.", cost: [{ itemId: "pinecone", count: 1 }, { itemId: "coconut-cream", count: 1 }, { itemId: "birdseed", count: 1 }], outputItemId: "food-pinecone-bird-feeder", sceneImage: "/images/pinecone-bird-feeder-recipe.png", station: "Nature & Wildlife", season: "Year-round" as const },
  { id: "sweet-nectar", name: "Sweet Nectar", description: "A sweet wildlife nectar made with fresh water and sweet island cane.", cost: [{ itemId: "fresh-water-serving", count: 1 }, { itemId: "sweet-island-cane", count: 1 }], outputItemId: "food-sweet-nectar", sceneImage: "/images/sweet-nectar-recipe.png", station: "Nature & Wildlife", season: "Year-round" as const },
  { id: "coconut-ice-cream", name: "Coconut Ice Cream", description: "Creamy tropical coconut ice cream.", cost: [{ itemId: "coconut-cream", count: 2 }, { itemId: "kitchen-crushed-ice", count: 1 }], outputItemId: "food-coconut-ice-cream", station: "Ice Cream", season: "Year-round" as const },
  { id: "strawberry-ice-cream", name: "Strawberry Ice Cream", description: "Sweet strawberry ice cream.", cost: [{ itemId: "strawberry", count: 1 }, { itemId: "coconut-cream", count: 1 }, { itemId: "kitchen-crushed-ice", count: 1 }], outputItemId: "food-strawberry-ice-cream", station: "Ice Cream", season: "Year-round" as const },
  { id: "pineapple-ice-cream", name: "Pineapple Ice Cream", description: "Sunny pineapple ice cream.", cost: [{ itemId: "pineapple", count: 1 }, { itemId: "coconut-cream", count: 1 }, { itemId: "kitchen-crushed-ice", count: 1 }], outputItemId: "food-pineapple-ice-cream", station: "Ice Cream", season: "Year-round" as const },
  { id: "chocolate-seashell-ice-cream", name: "Chocolate Seashell Ice Cream", description: "Rich chocolate seashell ice cream.", cost: [{ itemId: "chocolate-seashells", count: 1 }, { itemId: "coconut-cream", count: 1 }, { itemId: "kitchen-crushed-ice", count: 1 }], outputItemId: "food-chocolate-seashell-ice-cream", station: "Ice Cream", season: "Year-round" as const },
  { id: "garden-vegetable-salad", name: "Garden Vegetable Salad", description: "A fresh seaside salad served in a shell-decorated bowl.", cost: [{ itemId: "carrot", count: 1 }, { itemId: "cucumber", count: 1 }, { itemId: "tomato", count: 1 }], outputItemId: "food-garden-vegetable-salad", station: "Salad Bowls", season: "Year-round" as const },
  { id: "spring-herb-salad", name: "Spring Herb Salad", description: "A fresh seaside salad served in a shell-decorated bowl.", cost: [{ itemId: "sea-peas", count: 1 }, { itemId: "coastal-beach-mint", count: 1 }, { itemId: "sea-parsley", count: 1 }], outputItemId: "food-spring-herb-salad", station: "Salad Bowls", season: "Year-round" as const },
  { id: "rainbow-vegetable-salad", name: "Rainbow Vegetable Salad", description: "A fresh seaside salad served in a shell-decorated bowl.", cost: [{ itemId: "carrot", count: 1 }, { itemId: "broccoli", count: 1 }, { itemId: "tomato", count: 1 }], outputItemId: "food-rainbow-vegetable-salad", station: "Salad Bowls", season: "Year-round" as const },
  { id: "tropical-fruit-salad", name: "Tropical Fruit Salad", description: "A fresh seaside salad served in a shell-decorated bowl.", cost: [{ itemId: "pineapple", count: 1 }, { itemId: "mango", count: 1 }, { itemId: "coconut", count: 1 }], outputItemId: "food-tropical-fruit-salad", station: "Salad Bowls", season: "Year-round" as const },
  { id: "coastal-berry-salad", name: "Coastal Berry Salad", description: "A fresh seaside salad served in a shell-decorated bowl.", cost: [{ itemId: "strawberry", count: 1 }, { itemId: "blueberry", count: 1 }, { itemId: "coastal-brambleberry", count: 1 }], outputItemId: "food-coastal-berry-salad", station: "Salad Bowls", season: "Year-round" as const },
  { id: "spring-fruit-medley", name: "Spring Fruit Medley", description: "A fresh seaside salad served in a shell-decorated bowl.", cost: [{ itemId: "strawberry", count: 1 }, { itemId: "raspberry", count: 1 }, { itemId: "wild-beach-plum", count: 1 }], outputItemId: "food-spring-fruit-medley", station: "Salad Bowls", season: "Year-round" as const },
  { id: "seashell-chocolate-cocoa", name: "Seashell Chocolate Cocoa", description: "Silky coastal cocoa with chocolate seashells and vanilla.", cost: [{ itemId: "chocolate-seashells", count: 1 }, { itemId: "coconut-cream", count: 1 }, { itemId: "vanilla", count: 1 }], outputItemId: "food-seashell-chocolate-cocoa", station: "Hot Chocolate Mug", season: "Year-round" as const },
  { id: "toasted-marshmallow-hot-chocolate", name: "Toasted Marshmallow Hot Chocolate", description: "Rich cocoa topped with a golden campfire marshmallow.", cost: [{ itemId: "cocoa-powder", count: 1 }, { itemId: "coconut-cream", count: 1 }, { itemId: "food-campfire-marshmallow", count: 1 }], outputItemId: "food-toasted-marshmallow-hot-chocolate", station: "Hot Chocolate Mug", season: "Year-round" as const },
  { id: "iced-berry-drink", name: "Iced Berry Drink", description: "Fresh berries shaken with crushed ice.", cost: [{ itemId: "strawberry", count: 1 }, { itemId: "blueberry", count: 1 }, { itemId: "kitchen-crushed-ice", count: 1 }], outputItemId: "food-iced-berry-drink", station: "Chilled Drinks", season: "Year-round" as const },
  { id: "frozen-pineapple-drink", name: "Frozen Pineapple Drink", description: "Sweet pineapple blended into an icy island refreshment.", cost: [{ itemId: "pineapple", count: 1 }, { itemId: "coconut-cream", count: 1 }, { itemId: "kitchen-crushed-ice", count: 1 }], outputItemId: "food-frozen-pineapple-drink", station: "Chilled Drinks", season: "Year-round" as const },
  { id: "frosted-coconut-drink", name: "Frosted Coconut Drink", description: "Creamy coconut chilled with crushed ice.", cost: [{ itemId: "coconut-cream", count: 2 }, { itemId: "kitchen-crushed-ice", count: 1 }], outputItemId: "food-frosted-coconut-drink", station: "Chilled Drinks", season: "Year-round" as const },
  { id: "iced-mint-tea", name: "Iced Mint Tea", description: "Cooling mint tea served over crushed ice.", cost: [{ itemId: "coastal-beach-mint", count: 2 }, { itemId: "pure-water", count: 1 }, { itemId: "kitchen-crushed-ice", count: 1 }], outputItemId: "food-iced-mint-tea", station: "Chilled Drinks", season: "Year-round" as const },
  {
    id: "cadence-warm-rose-milk",
    name: "Cadence's Warm Rose Milk",
    description: "A gentle baby-sized bottle of coconut cream warmed with soft sea-rose petals until it turns blush pink.",
    cost: [{ itemId: "coconut-cream", count: 1 }, { itemId: "sea-rose-petal", count: 1 }],
    outputItemId: "food-cadence-warm-rose-milk",
    station: "Prep Counter & Teapot",
    season: "Year-round" as const,
  },
  {
    id: "cadence-sea-pea-puree",
    name: "Steamed Sea Pea Purée",
    description: "Fresh sea peas gently steamed and mashed smooth for Cadence with a splash of pure spring water.",
    cost: [{ itemId: "sea-peas", count: 2 }, { itemId: "pure-water", count: 1 }],
    outputItemId: "food-cadence-sea-pea-puree",
    station: "Hearth Stockpot",
    season: "Year-round" as const,
  },
  {
    id: "cadence-sun-berry-mash",
    name: "Sun-Berry Fruit Mash",
    description: "Wild beach plum and ripe coastal berries crushed into a glossy, naturally sweet fruit mash for Cadence.",
    cost: [{ itemId: "wild-beach-plum", count: 1 }, { itemId: "coastal-brambleberry", count: 2 }],
    outputItemId: "food-cadence-sun-berry-mash",
    station: "Prep Counter",
    season: "Year-round" as const,
  },
  {
    id: "cadence-teething-kelp-cookies",
    name: "Teething Kelp Cookies",
    description: "Tender little coastal cookies baked from flour, seaweed, and coconut cream, pulled early so they stay soft for tiny teeth.",
    cost: [{ itemId: "flour", count: 1 }, { itemId: "seaweed-fronds", count: 1 }, { itemId: "coconut-cream", count: 1 }],
    outputItemId: "food-cadence-teething-kelp-cookie",
    station: "Baking Oven",
    season: "Year-round" as const,
  },
  { id: "golden-island-pumpkin-pie", name: "Golden Island Pumpkin Pie", description: "A celebratory island pie unlocked by discovering all five colored pumpkins.", cost: [{ itemId: "golden-island-pumpkin", count: 1 }, { itemId: "pumpkin-spice", count: 1 }, { itemId: "flour", count: 1 }, { itemId: "sweet-island-cane", count: 1 }, { itemId: "eggs", count: 1 }], outputItemId: "food-golden-island-pumpkin-pie", sceneImage: "/images/Recipe-pumpkin-pie.PNG", station: "Baking Oven", season: "Year-round" as const },
  { id: "pumpkin-seeds", name: "Roasted Pumpkin Seeds", description: "Crunchy roasted pumpkin seeds with a touch of Shoreline sea salt.", cost: [{ itemId: "golden-island-pumpkin", count: 1 }, { itemId: "soothing-sea-salt", count: 1 }], outputItemId: "food-pumpkin-seeds", station: "Warm Drying Rack", season: "Year-round" as const },
  { id: "dried-fruit-medley", name: "Dried Fruit Medley", description: "A sweet medley of dried strawberries, raspberries, and bananas.", cost: [{ itemId: "strawberry", count: 1 }, { itemId: "raspberry", count: 1 }, { itemId: "banana", count: 1 }], outputItemId: "food-dried-fruit-medley", station: "Warm Drying Rack", season: "Year-round" as const },
  { id: "rainbow-vegetable-soup", name: "Rainbow Vegetable Soup", description: "A freshly prepared Shoreline kitchen favorite.", cost: [{ itemId: "carrot", count: 1 }, { itemId: "tomato", count: 1 }, { itemId: "broccoli", count: 1 }, { itemId: "potato", count: 1 }, { itemId: "cucumber", count: 1 }], outputItemId: "food-rainbow-vegetable-soup", station: "Soup Pot", season: "Year-round" as const },
  { id: "jelly-donut", name: "Jelly Donut", description: "A freshly prepared Shoreline kitchen favorite.", cost: [{ itemId: "flour", count: 2 }, { itemId: "sweet-island-cane", count: 1 }, { itemId: "eggs", count: 1 }, { itemId: "coconut-cream", count: 1 }, { itemId: "food-beach-plum-jelly", count: 1 }], outputItemId: "food-jelly-donut", station: "Baking Oven", season: "Year-round" as const },
  { id: "cinnamon-rolls", name: "Cinnamon Rolls", description: "A freshly prepared Shoreline kitchen favorite.", cost: [{ itemId: "flour", count: 2 }, { itemId: "sweet-island-cane", count: 1 }, { itemId: "cinnamon", count: 1 }, { itemId: "eggs", count: 1 }, { itemId: "coconut-cream", count: 1 }], outputItemId: "food-cinnamon-rolls", station: "Baking Oven", season: "Year-round" as const },
  { id: "coconut-cream-fruit-cup", name: "Coconut Cream Fruit Cup", description: "A freshly prepared Shoreline kitchen favorite.", cost: [{ itemId: "coconut-cream", count: 1 }, { itemId: "mango", count: 1 }, { itemId: "strawberry", count: 1 }, { itemId: "blueberry", count: 1 }, { itemId: "banana", count: 1 }], outputItemId: "food-coconut-cream-fruit-cup", station: "Salad Bowls", season: "Year-round" as const },
  { id: "pumpkin-spice-coffee", name: "Pumpkin Spice Coffee", description: "A freshly prepared Shoreline kitchen favorite.", cost: [{ itemId: "coffee-beans", count: 1 }, { itemId: "pumpkin-spice", count: 1 }, { itemId: "coconut-cream", count: 1 }, { itemId: "sweet-island-cane", count: 1 }], outputItemId: "food-pumpkin-spice-coffee", station: "Coffee Pot", season: "Year-round" as const },
  { id: "coconut-drops", name: "Coconut Drops", description: "A freshly prepared Shoreline kitchen favorite.", cost: [{ itemId: "coconut", count: 1 }, { itemId: "chocolate-seashells", count: 1 }], outputItemId: "food-coconut-drops", station: "Cool Pantry", season: "Year-round" as const },
  // Orange harvest and breakfast recipes
  { id: "classic-vanilla-ice-cream", name: "Classic Vanilla Ice Cream", description: "Sea-rose milk churned with vanilla.", cost: [{ itemId: "food-sea-rose-milk", count: 1 }, { itemId: "vanilla", count: 1 }], outputItemId: "food-classic-vanilla-ice-cream", outputCount: 2, sceneImage: "/images/Recipe-classic-vanilla-ice-cream.PNG", station: "Ice Cream", season: "Year-round" as const },
  { id: "orange-float", name: "Orange Float", description: "Fresh oranges with vanilla ice cream and sweet sugar berries.", cost: [{ itemId: "orange", count: 1 }, { itemId: "food-classic-vanilla-ice-cream", count: 1 }, { itemId: "dried-sugar-berries", count: 1 }], outputItemId: "food-orange-float", outputCount: 1, sceneImage: "/images/Recipe-orange-float.PNG", station: "Chilled Drinks", season: "Year-round" as const },
  { id: "fresh-orange-juice", name: "Fresh Orange Juice", description: "Freshly squeezed orange juice.", cost: [{ itemId: "orange", count: 1 }], outputItemId: "food-fresh-orange-juice", outputCount: 1, sceneImage: "/images/Recipe-fresh-orange-juice.PNG", station: "Chilled Drinks", season: "Year-round" as const },
  { id: "dried-orange-slices", name: "Dried Orange Slices", description: "Orange slices dried with sweet island cane.", cost: [{ itemId: "orange", count: 1 }, { itemId: "sweet-island-cane", count: 1 }], outputItemId: "food-dried-orange-slices", outputCount: 1, sceneImage: "/images/Recipe-dried-orange-slices.PNG", station: "Warm Drying Rack", season: "Year-round" as const },
  { id: "luminous-orange-jello", name: "Luminous Orange Jello", description: "Glowing orange jello made with Elly's luminous sea goo; chill for 15 minutes.", cost: [{ itemId: "orange", count: 1 }, { itemId: "sweet-island-cane", count: 1 }, { itemId: "luminous-sea-goo", count: 1 }], outputItemId: "food-luminous-orange-jello", outputCount: 1, sceneImage: "/images/Recipe-Luminous-orange-jello.PNG", station: "Cool Pantry", season: "Year-round" as const },
  { id: "orange-muffins", name: "Orange Muffins", description: "Golden orange muffins fresh from the oven.", cost: [{ itemId: "orange", count: 1 }, { itemId: "eggs", count: 1 }, { itemId: "flour", count: 1 }, { itemId: "sweet-island-cane", count: 1 }], outputItemId: "food-orange-muffins", outputCount: 1, sceneImage: "/images/Recipe-orange-muffins.PNG", station: "Baking Oven", season: "Year-round" as const },
  { id: "creamy-berry-oatmeal", name: "Creamy Berry Oatmeal", description: "Warm sea oats with berries and coconut cream.", cost: [{ itemId: "dried-sea-oats", count: 1 }, { itemId: "strawberry", count: 1 }, { itemId: "blueberry", count: 1 }, { itemId: "coconut-cream", count: 1 }], outputItemId: "food-creamy-berry-oatmeal", outputCount: 1, sceneImage: "/images/Recipe-creamy-berry-oatmeal.PNG", station: "Hearth Stove", season: "Year-round" as const },
  { id: "breakfast-bowl", name: "Breakfast Bowl", description: "Eggs and potatoes seasoned with sea salt; sea parsley is an optional garnish.", cost: [{ itemId: "eggs", count: 1 }, { itemId: "potato", count: 1 }, { itemId: "soothing-sea-salt", count: 1 }], outputItemId: "food-breakfast-bowl", outputCount: 1, sceneImage: "/images/Recipe-breakfast-bowl.PNG", station: "Hearth Stove", season: "Year-round" as const },
];
