import { QUESTS } from "./quests";

export const SEASHELL_PEN = "seashell-pen";
export const BOTTLE_PAPER = "bottle-writing-paper";
export const EMPTY_BOTTLE = "empty-glass-bottle";
export const BOTTLE_NOTE_LIMIT = 500;
export const BOTTLE_REPLY_DELAY = 5 * 60 * 1000;

export const BOTTLE_TOPICS = {
  "moonstone": {
    kind: "wish", recipient: "Waverly", label: "Wish for a milky moonstone pebble",
    prompt: "If you find a spare milky moonstone pebble, may I have one?",
    reply: "I tucked a little moonstone pebble inside. Look for its blue shimmer the next time you walk the beach after dark.",
    repeatReply: "Try the tide line after dark. A milky pebble with a blue shimmer is easy to miss among the pale shells.",
    gift: "milky-moonstone-pebbles",
  },
  "reef-shell": {
    kind: "wish", recipient: "Libby", label: "Wish for a reef shell",
    prompt: "Would you share a little treasure from the reef?",
    reply: "I found this abalone shell near the reef. Turn it slowly and watch how the colors change.",
    repeatReply: "Look around the rocky edges of the reef for shells. An abalone shell can flash green or pink when you turn it.",
    gift: "shell-abalone",
  },
  "mint-tea": {
    kind: "wish", recipient: "Maeve", label: "Wish for lighthouse mint tea",
    prompt: "Could you spare a cup of your lighthouse mint tea?",
    reply: "Here’s a cup from the kettle. I bruise the mint leaves a little first so the whole kitchen smells like the garden.",
    repeatReply: "My mint likes a sheltered spot near the lighthouse steps. Crush a leaf gently between your fingers and you’ll know whether it’s ready to pick.",
    gift: "food-mint-tea",
  },
  "sea-lavender": {
    kind: "wish", recipient: "Elly", label: "Wish for a sprig of sea lavender",
    prompt: "Could you send me a sprig of sea lavender from your garden?",
    reply: "I wrapped a sprig in paper for the trip. Even when it dries, those little purple flowers keep their color.",
    repeatReply: "Try the Coconut Grove for sea lavender. The little purple clusters are easiest to spot when you slow down and look between the taller plants.",
    gift: "sea-lavender",
  },
  "rowboat": {
    kind: "discovery", recipient: "Libby", label: "I repaired the rowboat",
    prompt: "The rowboat is repaired! I can finally visit the Cove.",
    reply: "Come by when the tide is low. The rocks have little pools of their own, each with something different inside.",
  },
  "hermit-shell": {
    kind: "discovery", recipient: "Libby", label: "I found a hermit crab’s perfect shell",
    prompt: "I helped a hermit crab in the Cove find a shell that fit just right.",
    reply: "I saw a little crab out walking in its new shell. It stopped to try squeezing under a rock, then popped out the other side!",
  },
  "spyglass": {
    kind: "discovery", recipient: "Barnaby", label: "I restored the captain’s spyglass",
    prompt: "I restored the captain’s spyglass at Kaiana’s workbench.",
    reply: "Try looking for the lighthouse through the lens. I wonder how often the captain looked for that same light on the way home.",
  },
  "robin-birdhouse": {
    kind: "discovery", recipient: "Robin", label: "I put up Robin’s birdhouse",
    prompt: "Your birdhouse is up! I wonder who will visit it first.",
    reply: "I stopped by for a look. The roof makes a fine perch. If you hear a quick little song from the woodland trail, that might be me trying it out.",
  },
  "shooting-stars": {
    kind: "discovery", recipient: "Celeste", label: "I saw shooting stars from the lighthouse",
    prompt: "I saw shooting stars through the lighthouse telescope. Did you see them too?",
    reply: "I caught the last one from the beach. It was gone by the time Orion looked up, so I’m glad someone else saw it too.",
  },
} as const;

export type BottleTopicId = keyof typeof BOTTLE_TOPICS;

export interface BottleLetter {
  topicId: BottleTopicId;
  note: string;
  arrivesAt: number;
  reply: string;
  gift?: string;
  opened: boolean;
}

interface BottleProgress {
  rowboatRepaired: boolean;
  bottleHermitShellMatched: boolean;
  bottleSpyglassRestored: boolean;
  robinBirdhousePlaced: boolean;
  lookoutSightings: string[];
}

export function bottlePenQuestStarted(state: { originalBottleOpened: boolean; questProgress: Record<string, boolean> }) {
  return state.originalBottleOpened || QUESTS.some(quest => state.questProgress[quest.id]);
}

export function availableBottleTopics(state: BottleProgress): BottleTopicId[] {
  const topics: BottleTopicId[] = ["moonstone", "reef-shell", "mint-tea", "sea-lavender"];
  if (state.rowboatRepaired) topics.push("rowboat");
  if (state.bottleHermitShellMatched) topics.push("hermit-shell");
  if (state.bottleSpyglassRestored) topics.push("spyglass");
  if (state.robinBirdhousePlaced) topics.push("robin-birdhouse");
  if (state.lookoutSightings.includes("lookout-shooting-stars")) topics.push("shooting-stars");
  return topics;
}
