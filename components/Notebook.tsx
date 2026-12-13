"use client";

import NewYearKeepsake from "./NewYearKeepsake";

import { BIRD_GUIDE, SWAN_BIRD } from "@/lib/shoreline-field-guides";
import { useEffect, useState } from "react";
import { useGame } from "@/lib/store";
import { ITEMS } from "@/lib/items";
import { MUSEUM_BOTTLE, MUSEUM_KEY } from "@/lib/museum";
import { favoriteGiftDiscoveryKey, MAEVE_GIFT_IDS, VILLAGERS } from "@/lib/villagers";
import { NOTEBOOK_SECTIONS, NotebookSection } from "@/lib/notebook";
import { isStockingRecipe, stockingPatternsUnlocked } from "@/lib/christmas-stocking";
import { KITCHEN_RECIPES } from "@/lib/recipes";

const ANCHOR_EMOJI: Record<string, string> = {
  kaiana: "🧭",
  penelope: "🦢",
  sunny: "⭐",
  melody: "💍",
  marella: "🌙",
  cadence: "🌸",
};

function isDiscovered(
  state: ReturnType<typeof useGame>["state"],
  section: NotebookSection,
  entryId: string,
  kind: string
) {
  if (kind === "item") {
    if (entryId === MUSEUM_KEY && (state.museum.opened || state.foundBottleMessages.includes(MUSEUM_BOTTLE))) return true;
    return !!state.notebookDiscovered[entryId] || (!!section.showUndiscoveredNotes && (state.inventory[entryId] || 0) > 0);
  }
  if (kind === "sighting") return state.lookoutSightings.includes(entryId);
  if (kind === "tidepool") return state.tidePoolDiscoveries.includes(entryId);
  if (kind === "cadence") return !!state.notebookDiscovered[entryId];
  return !!state.notebookDiscovered[entryId] || (state.villagerGiftCounts[entryId] || 0) > 0;
}

function SectionPage({ section }: { section: NotebookSection }) {
  const { state, claimNotebookReward } = useGame();
  const [rewardAnnouncement, setRewardAnnouncement] = useState("");

  const discoveredCount = section.entries.filter((e) =>
    isDiscovered(state, section, e.id, e.kind)
  ).length;

  const complete = discoveredCount === section.entries.length;
  const rewardClaimed = state.notebookRewardsClaimed.includes(section.id);

  const claimReward = () => {
    const itemId = claimNotebookReward(section.id);
    if (itemId) setRewardAnnouncement(`${ITEMS[itemId].name} was added to your inventory.`);
  };

  return (
    <div className="relative rounded-2xl bg-[#fdf6e8] ring-1 ring-amber-200 shadow-inner p-4 overflow-hidden">
      <div className={`absolute inset-0 pointer-events-none ${section.id === "cadence-playroom" ? "bg-gradient-to-br from-pink-100/60 via-white/20 to-teal-100/60" : "bg-gradient-to-br from-teal-100/40 via-transparent to-amber-100/40"}`} />

      <div className="relative flex items-start justify-between mb-3">
        <div>
          <h3 className="font-serif text-lg font-bold text-amber-900">{section.title}</h3>
          <p className="text-[11px] text-amber-600">{discoveredCount}/{section.entries.length} discovered</p>
        </div>
        <div className="w-14 h-14 rounded-xl bg-white ring-2 ring-amber-300 shadow flex items-center justify-center text-3xl shrink-0" aria-label={section.anchorVillagerId === "cadence" ? "Cadence page" : undefined}>
          {ANCHOR_EMOJI[section.anchorVillagerId] || "📖"}
        </div>
      </div>

      <div className="relative space-y-2">
        {section.entries.map((entry) => {
          const found = isDiscovered(state, section, entry.id, entry.kind);
          const label = entry.kind === "item"
            ? ITEMS[entry.id]?.name || entry.name || entry.id
            : entry.kind === "villager"
              ? VILLAGERS[entry.id]?.name || entry.id
              : entry.name || entry.id;
          const icon = entry.kind === "item"
            ? ITEMS[entry.id]?.isEmoji ? ITEMS[entry.id]?.icon : entry.icon || null
            : entry.kind === "sighting" ? entry.icon || "🔭" : entry.icon || null;

          return (
            <div key={entry.id} className={`flex items-start gap-3 rounded-xl p-2.5 ring-1 ${found ? "bg-white/70 ring-amber-200" : "bg-amber-50/60 ring-amber-100"}`}>
              <div className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-lg ${found ? "bg-white" : "bg-amber-100 text-amber-300"}`} aria-hidden="true">
                {found ? icon || "✦" : "?"}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-semibold ${found ? "text-amber-900" : "text-amber-400"}`}>{label}{!found ? " — Undiscovered" : ""}</p>
                {(found || section.showUndiscoveredNotes) && <p className="text-[11px] italic text-amber-700/80 leading-snug">{entry.note}</p>}
              </div>
            </div>
          );
        })}
      </div>

      {section.id === "wildlife-sightings" &&
        BIRD_GUIDE
          .filter(bird => state.notebookDiscovered[bird.id] && !section.entries.some(entry => entry.id === bird.id))
          .map(bird => (
            <article key={bird.id} className="relative mt-3 rounded-xl bg-white/70 p-3 ring-1 ring-amber-200">
              <h4 className="font-semibold text-amber-900">{bird.id === SWAN_BIRD.id ? "Swan Sighting" : bird.name}</h4>
              <p className="text-sm text-amber-800">{bird.where}. {bird.note}</p>
            </article>
          ))}
      <div className="relative mt-4 flex items-center justify-between">
        {section.completionReward && <p className="text-[11px] text-amber-700/80 italic">Reward: {section.completionReward}</p>}
        {complete && <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold text-white bg-[#1c2f5c] rounded-full px-2.5 py-1 rotate-[-4deg] shadow ring-2 ring-[#1c2f5c]/40">✦ PAGE COMPLETED ✦</span>}
      </div>
      {section.completionRewardItemId && (
        <button type="button" disabled={!complete || rewardClaimed} onClick={claimReward} className="relative mt-3 min-h-11 w-full rounded-xl bg-[#1c2f5c] px-3 py-2 text-sm font-bold text-white disabled:bg-amber-100 disabled:text-amber-500">
          {rewardClaimed ? "Reward Collected" : complete ? "Collect Page Reward" : "Complete Page to Unlock"}
        </button>
      )}
      <p role="status" aria-live="polite" className="relative mt-2 min-h-5 text-xs font-semibold text-emerald-800">{rewardAnnouncement}</p>
    </div>
  );
}

const SHIP_SMOOTHIE_RECIPES = [
  { id: "strawberry-banana", name: "Strawberry Banana Smoothie" },
  { id: "tropical-pineapple", name: "Tropical Pineapple Smoothie" },
  { id: "mixed-berry", name: "Mixed Berry Smoothie" },
  { id: "coastal-berry-mint", name: "Coastal Berry Mint Smoothie" },
] as const;

function RecipeCollectionPage() {
  const { state } = useGame();
  const kitchenRecipes = KITCHEN_RECIPES.filter(recipe => !isStockingRecipe(recipe.outputItemId) || stockingPatternsUnlocked(state.crafted));
  const kitchenCompleted = kitchenRecipes.filter((recipe) => state.notebookDiscovered[`recipe:${recipe.id}`]).length;
  const smoothieCompleted = SHIP_SMOOTHIE_RECIPES.filter((recipe) => state.notebookDiscovered[`smoothie:${recipe.id}`]).length;
  const total = kitchenRecipes.length + SHIP_SMOOTHIE_RECIPES.length;
  const completed = kitchenCompleted + smoothieCompleted;
  return (
    <section aria-labelledby="recipe-collection-heading" className="rounded-2xl bg-[#fdf6e8] p-4 text-amber-950">
      <h3 id="recipe-collection-heading" className="font-serif text-xl font-bold">🍲 Shoreline Recipe Collection</h3>
      <p className="mt-1 text-sm font-semibold" role="status">{completed} of {total} recipes prepared</p>
      <p className="mt-2 text-xs">Recipes stay marked as prepared after cooking them in the Workshop Kitchen or blending them at the Community Ship Smoothie Bar, even if you later use or gift the food.</p>
      <h4 className="mt-4 font-serif font-bold">Cottage Kitchen Recipes — {kitchenCompleted} of {kitchenRecipes.length}</h4>
      <ul className="mt-2 space-y-2">
        {kitchenRecipes.map((recipe) => {
          const prepared = !!state.notebookDiscovered[`recipe:${recipe.id}`];
          return (
            <li key={recipe.id} className="rounded-xl border border-amber-200 bg-white/80 p-3">
              <p className="font-semibold">{prepared ? "✓" : "○"} {recipe.name} — {prepared ? "Prepared" : "Not yet prepared"}</p>
              <p className="text-xs text-amber-800">{recipe.season} · {recipe.station}</p>
              {prepared && <p className="mt-1 text-xs text-amber-700">{recipe.description}</p>}
            </li>
          );
        })}
      </ul>
      <h4 className="mt-5 font-serif font-bold">Community Ship Smoothies — {smoothieCompleted} of {SHIP_SMOOTHIE_RECIPES.length}</h4>
      <ul className="mt-2 space-y-2">
        {SHIP_SMOOTHIE_RECIPES.map((recipe) => {
          const prepared = !!state.notebookDiscovered[`smoothie:${recipe.id}`];
          return (
            <li key={recipe.id} className="rounded-xl border border-amber-200 bg-white/80 p-3">
              <p className="font-semibold">{prepared ? "✓" : "○"} {recipe.name} — {prepared ? "Prepared" : "Not yet prepared"}</p>
              <p className="text-xs text-amber-800">Community Ship · Smoothie Bar</p>
            </li>
          );
        })}
      </ul>
      {completed === total && <p className="mt-4 font-bold text-emerald-800">✦ Recipe collection complete! ✦</p>}
    </section>
  );
}

function CharacterFavoritesPage() {
  const { state } = useGame();
  const characters = [
    ...Object.values(VILLAGERS).map(({ id, name, gift }) => ({ id, name, gifts: gift.lovedGiftIds })),
    { id: "maeve", name: "Maeve", gifts: MAEVE_GIFT_IDS },
  ]
    .map(character => ({ ...character, gifts: character.gifts.filter(id => ITEMS[id]) }))
    .filter(({ gifts }) => gifts.length > 0);
  const total = characters.reduce((sum, entry) => sum + entry.gifts.length, 0);
  const discovered = characters.reduce((sum, { id, gifts }) =>
    sum + gifts.filter(itemId => state.notebookDiscovered[favoriteGiftDiscoveryKey(id, itemId)]).length, 0);
  return (
    <section aria-labelledby="favorite-gifts-heading" className="rounded-2xl bg-[#fdf6e8] p-4 text-amber-950">
      <h3 id="favorite-gifts-heading" className="font-serif text-xl font-bold">Character Favorites</h3>
      <p className="mt-1 text-sm" role="status">{discovered} of {total} favorite gifts discovered</p>
      <p className="mt-2 text-sm">Give characters gifts to discover what they love. The notebook records a favorite when they receive it.</p>
      <ul className="mt-3 space-y-3">
        {characters.map(({ id, name, gifts }) => (
          <li key={id} className="rounded-xl border border-amber-200 bg-white/80 p-3">
            <h4 className="font-semibold">{name}</h4>
            <ul className="mt-1 space-y-1">
              {gifts.map((itemId, index) => {
                const found = !!state.notebookDiscovered[favoriteGiftDiscoveryKey(id, itemId)];
                return <li key={itemId} className="text-sm">{found ? `✓ ${ITEMS[itemId].name} — Discovered` : `○ Favorite gift ${index + 1} — Undiscovered`}</li>;
              })}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Notebook({ onClose }: { onClose: () => void }) {
  const { play, markNotebookSeen } = useGame();
  const [sectionId, setSectionId] = useState(NOTEBOOK_SECTIONS[0].id);

  useEffect(() => {
    play("notebookPage");
    markNotebookSeen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const section = NOTEBOOK_SECTIONS.find((s) => s.id === sectionId) || NOTEBOOK_SECTIONS[0];

  return (
    <div className="absolute inset-0 z-30 bg-black/50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="w-full sm:max-w-md bg-[#3a2a1a] rounded-t-3xl sm:rounded-3xl p-3 shadow-2xl max-h-[88vh] flex flex-col" onClick={(e) => e.stopPropagation()} style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}>
        <div className="flex items-center justify-between px-2 py-1 mb-2">
          <h2 className="font-serif text-white text-base font-bold">📖 Sanctuary Explorer's Notebook</h2>
          <button type="button" onClick={onClose} aria-label="Close notebook" className="text-amber-200 text-2xl leading-none px-2">&times;</button>
        </div>

        <div className="flex gap-1.5 mb-3 px-1 overflow-x-auto">
          <button type="button" onClick={() => { setSectionId("favorites"); play("notebookPage", .45); }} aria-pressed={sectionId === "favorites"} className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${sectionId === "favorites" ? "bg-amber-400 text-amber-950" : "bg-white/10 text-amber-100"}`}>♥ Character Favorites</button>
          <button type="button" onClick={() => { setSectionId("recipes"); play("notebookPage", .45); }} aria-pressed={sectionId === "recipes"} className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${sectionId === "recipes" ? "bg-amber-400 text-amber-950" : "bg-white/10 text-amber-100"}`}>🍲 Recipes</button>
          {NOTEBOOK_SECTIONS.map((s) => (
            <button key={s.id} type="button" onClick={() => { setSectionId(s.id); play("notebookPage", .45); }} aria-pressed={s.id === sectionId} className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${s.id === sectionId ? "bg-amber-400 text-amber-950" : "bg-white/10 text-amber-100"}`}>
              {s.title}
            </button>
          ))}
        </div>

        <div className="overflow-y-auto px-1 pb-1" style={{ touchAction: "pan-y" }}>
          <NewYearKeepsake id="new-year-tide-hourglass" place="notebook" className="my-2" />
          {sectionId === "recipes" ? <RecipeCollectionPage /> : sectionId === "favorites" ? <CharacterFavoritesPage /> : <SectionPage key={section.id} section={section} />}
        </div>
      </div>
    </div>
  );
}
