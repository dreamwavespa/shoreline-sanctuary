"use client";
import { useState } from "react";
import Image from "next/image";
import { useGame } from "@/lib/store";
import { ITEMS } from "@/lib/items";
import { CHRISTMAS_STOCKING_ART, christmasStockingStatus, stockingPatternsUnlocked } from "@/lib/christmas-stocking";
import { VILLAGERS } from "@/lib/villagers";

const PROJECTS = [
  ["seashell-pillow","Seashell Pillow",2,3,0,0,0],
  ["moon-pillow","Moon Pillow",2,2,0,0,0],
  ["luxury-feather-pillow","Luxury Feather Pillow",2,2,3,0,0],
  ["patchwork-beach-blanket","Patchwork Beach Blanket",4,0,0,0,0],
  ["cozy-fluffy-baby-blanket","Cozy Fluffy Baby Blanket",2,2,0,0,0],
  ["turtle-plushie","Turtle Plushie",2,3,0,0,0],
  ["octopus-plushie","Octopus Plushie",2,4,0,0,0],
  ["moon-jelly-plushie","Moon Jelly Plushie",2,2,0,2,0],
  ["fluffy-snowball-cat-toy","Fluffy Snowball Cat Toy",0,2,0,0,0],
  ["catnip-moon","Catnip Moon",1,0,0,0,1],
  ["crinkly-starfish","Crinkly Starfish",2,0,0,0,0],
] as const;
const NEW_PROJECTS = [
  ["snowy-scarf","Snowy's Snowflake Scarf",2,2,0,0,0],
  ["sky-blue-curtains","Sky Blue Curtains",3,0,0,0,0],
  ["pink-flower-curtains","Pink Flower Curtains",3,0,0,1,0],
  ["seafoam-flower-curtains","Seafoam Flower Curtains",3,0,0,1,0],
  ["lavender-blossom-curtains","Lavender Blossom Curtains",3,0,0,1,0],
  ["snowflake-white-curtains","Snowflake White Curtains",3,0,0,1,0],
  ["ivory-cream-curtains","Ivory Cream Curtains",3,0,0,0,0],
  ["seaside-knit-hat","Seaside Knit Hat",2,3,0,1,0],
  ["seaside-mittens","Seaside Mittens",2,2,0,1,0],
  ["cozy-christmas-sweater","Cozy Christmas Sweater",4,4,0,2,0],
  ["fluffy-christmas-stocking","Fluffy Christmas Stocking",2,2,0,0,0],
  ["hot-cocoa-plushy","Hot Cocoa Plushy",0,4,0,0,0],
  ["fluffy-snowflake-stocking","Fluffy Snowflake Stocking",2,2,0,0,0],
  ["pumpkin-spice-latte-plush","Pumpkin Spice Latte Plush",2,3,0,1,0],
  ["fluffy-snowman-plush","Fluffy Snowman Plush",2,4,0,1,0],
  ["rainbow-and-cloud-plush","Rainbow and Cloud Plush",2,3,0,2,0],
  ["plush-flower-pillow","Plush Flower Pillow",2,3,0,1,0],
] as const;
const ALL_PROJECTS = [...PROJECTS,...NEW_PROJECTS] as const;
const SEASONAL_PROJECTS: Record<string,"winter"|"autumn"|"year-round"> = {"seaside-knit-hat":"winter","seaside-mittens":"winter","cozy-christmas-sweater":"winter","fluffy-snowflake-stocking":"winter","pumpkin-spice-latte-plush":"autumn","fluffy-snowman-plush":"winter","rainbow-and-cloud-plush":"year-round","plush-flower-pillow":"year-round"};
const PROJECT_ART: Record<string,string> = {"hot-cocoa-plushy":ITEMS["sewing-hot-cocoa-plushy"].icon,"fluffy-christmas-stocking":CHRISTMAS_STOCKING_ART,"snowy-scarf":"Snowy-scarf.PNG","lavender-blossom-curtains":"/images/Hut/Lavender-blossom-open.png","snowflake-white-curtains":"/images/Hut/Snowflake-white-open.png","ivory-cream-curtains":"/images/Hut/Ivory-cream-open.png","sky-blue-curtains":"/images/Hut/Sky_Blue_Curtains.png","pink-flower-curtains":"/images/Hut/Pink_Flower_Curtains.png","seafoam-flower-curtains":"/images/Hut/Seafoam_Flower_Curtains.png","seaside-knit-hat":"Seaside-Knit-Hat.png","seaside-mittens":"Seaside-mittens.PNG","cozy-christmas-sweater":"Cozy-Christmas-sweater.PNG","fluffy-snowflake-stocking":"/images/Christmas/Gifts/Fluffy-Snowflake-Stocking.png","pumpkin-spice-latte-plush":"Pumpkin-Spice-Latte-Plush.png","fluffy-snowman-plush":"Fluffy-Snowman-Plush.png","rainbow-and-cloud-plush":"Rainbow-and-Cloud-Plush.png","plush-flower-pillow":"Plush-Flower-Pillow.png"};
const THREADS = ["Pearl White","Ocean Blue","Seafoam Green","Rose Pink","Lavender","Golden Sand"];
const EMBROIDERY_BASES = [["seashell-pillow","Seashell Pillow"],["moon-pillow","Moon Pillow"],["patchwork-beach-blanket","Patchwork Beach Blanket"],["cozy-fluffy-baby-blanket","Cozy Fluffy Baby Blanket"]] as const;
const EMBROIDERY_PATTERNS = [["seashell","Seashell"],["starfish","Starfish"],["flower","Flower"],["moon","Moon"]] as const;
const IMAGE_ROOT = "/images/Sewing/";
function playFile(file: string) { try { const audio = new Audio("/audio/" + file); audio.volume = 0.7; void audio.play().catch(() => {}); } catch {} }
export default function CoastalSewingStudio() {
  const {state,craft,collectItem,hasEnough,giftVillager,markVillagerEncounter} = useGame();
  const [giftChoice,setGiftChoice] = useState("pearl-pink");
  const [needleSearchDate,setNeedleSearchDate] = useState(() => {try{return localStorage.getItem("shoreline-lacey-pin-search-date") || "";}catch{return "";}});
  const [needleSearchCount,setNeedleSearchCount] = useState(() => {try{return Number(localStorage.getItem("shoreline-lacey-pin-search-count") || "0");}catch{return 0;}});
  const [pinChoice,setPinChoice] = useState("urchin");
  const [embroideryBase,setEmbroideryBase] = useState<string>("seashell-pillow");
  const [embroideryPattern,setEmbroideryPattern] = useState<string>("seashell");
  const [embroideryThread,setEmbroideryThread] = useState(THREADS[0]);
  const [needleReward,setNeedleReward] = useState(() => {try{return localStorage.getItem("shoreline-lacey-pin-search-last-reward") || "";}catch{return "";}});
  const [dailyRewardAnnouncement,setDailyRewardAnnouncement] = useState("");
  const [pinRewardAnnouncement,setPinRewardAnnouncement] = useState("");
  const lacey = VILLAGERS.lacey;
  const giftCount = state.villagerGiftCounts.lacey || 0;
  const friendshipMilestones = [[3,"Sea-Urchin Pincushion"],[5,"Clam-Shell Satchel"],[8,"Turret-Shell Thimble"],[12,"Embroidery Hoop"]] as const;
  const [message,setMessage] = useState("Welcome to Lacey's Coastal Sewing Studio! All projects are available as soon as you have the materials.");
  const [thread,setThread] = useState(THREADS[0]);
  const [selected,setSelected] = useState<string>(PROJECTS[0][0]);
  const [lastClaim,setLastClaim] = useState(() => { try { return localStorage.getItem("shoreline-sewing-pin-daily") || ""; } catch { return ""; } });
  const allMade = PROJECTS.every(([id]) => state.crafted.includes("sewing-"+id));
  const thimble = !!state.inventory["magic-sewing-thimble"] || state.notebookRewardsClaimed.includes("coastal-sewing-materials");
  const pinUnlocked = !!state.inventory["seashell-pin-cushion"] || state.crafted.includes("sewing-pin-cushion-reward");
  const today = new Date().toLocaleDateString("en-CA");
  const stockingUnlocked = (state.inventory["advent-snowflake-stocking"] || 0) > 0;
  const december = christmasStockingStatus(state.crafted).december;
  const availableProjects = ALL_PROJECTS.filter(([projectId]) =>
    (projectId !== "fluffy-snowflake-stocking" || stockingUnlocked) &&
    (projectId !== "hot-cocoa-plushy" || stockingPatternsUnlocked(state.crafted))
  );
  const project = availableProjects.find(p => p[0] === selected) || PROJECTS[0];
  const [id,name,fabric,cotton,feathers,ribbons,catnip] = project;
  const month = new Date().getMonth();
  const season = SEASONAL_PROJECTS[id] || "year-round";
  const christmasProject = id === "fluffy-christmas-stocking";
  const seasonAvailable = christmasProject ? december : season === "year-round" || (season === "winter" ? [11,0,1].includes(month) : [8,9,10].includes(month));
  const cocoaProject = id === "hot-cocoa-plushy";
  const windblownScraps = state.inventory["wind-fabric-scrap"] || 0;
  const recycledFabric = state.inventory["recycled-fabric"] || 0;
  const cocoaScrapsUsed = Math.min(windblownScraps, 3);
  const cocoaFabricCost = [
    { itemId: "wind-fabric-scrap", count: cocoaScrapsUsed },
    { itemId: "recycled-fabric", count: 3 - cocoaScrapsUsed },
  ].filter(({ count }) => count > 0);
  const otherCost = [
    ...(fabric ? [{itemId:"recycled-fabric",count:fabric}] : []),
    {itemId:"hemp-thread",count:cocoaProject ? 2 : 1},
    ...(cotton ? [{itemId:"cotton-balls",count:cotton}] : []),
    ...(feathers ? [{itemId:"bird-feather",count:feathers}] : []),
    ...(ribbons ? [{itemId:"ribbon",count:ribbons}] : []),
    ...(catnip ? [{itemId:"catnip",count:catnip}] : []),
    ...(id === "crinkly-starfish" ? [{itemId:"trash-plastic",count:1}] : []),
    ...(id === "fluffy-snowflake-stocking" ? [{itemId:"advent-snowflake-pearls",count:1}] : [])
  ];
  const cost = cocoaProject ? [...cocoaFabricCost, ...otherCost] : otherCost;
  const recycle = () => {
    if (!craft("sewing-recycle-towel",[{itemId:"washed-beach-towel",count:1}])) {setMessage("You need one washed-ashore beach towel.");return;}
    collectItem("recycled-fabric",{silent:true});collectItem("recycled-fabric",{silent:true});
    playFile("sewing-fabric-rip.mp3");setMessage("Towel recycled into two pieces of fabric.");
  };
  const sew = () => {
    if (id === "fluffy-snowflake-stocking" && !stockingUnlocked) {setMessage("Unlock the Fluffy Snowflake Stocking with the December 21 Advent gift first.");return;}
    if (christmasProject && !december) {setMessage("The Fluffy Christmas Stocking sewing project opens December 1.");return;}
    if (!seasonAvailable) {setMessage(name+" is a "+season+" seasonal project. Please return during its season.");return;}
    if (!hasEnough(cost)) {setMessage("You need more materials to sew this project.");return;}
    if (!craft(id.endsWith("-curtains") ? id : "sewing-"+id,cost)) {setMessage("Unable to complete the sewing project.");return;}
    playFile("sewing-machine.mp3");
    setMessage(christmasProject
      ? "Fluffy Christmas Stocking sewn. Hang it in your Hut before Christmas Day."
      : name+" completed and added to your inventory. Thread selected: "+thread+".");
  };
  const claimPin = () => {
    if (!allMade || pinUnlocked) return;
    if (craft("sewing-pin-cushion-reward", [])) {collectItem("seashell-pin-cushion",{silent:true});playFile("sewing-reward.mp3");setMessage("You completed all 11 projects! The Seashell Pin Cushion is now yours. Collect one sewing supply each day.");}
  };
  const makeFabric = () => {
    if (!craft("sewing-scraps-to-fabric",[{itemId:"wind-fabric-scrap",count:3}])) {setMessage("You need three fabric scraps.");return;}
    collectItem("recycled-fabric",{silent:true});playFile("sewing-fabric-rip.mp3");setMessage("Three fabric scraps combined into one usable piece of recycled fabric.");
  };
  const needleStages = ["lacey-needle-beach-clue","lacey-needle-shipwreck-clue","lacey-needle-found"];
  const needleStep = needleStages.filter(stage => state.crafted.includes(stage)).length;
  const searchNeedle = () => {
    if (needleStep >= 3) return;
    const stage = needleStages[needleStep];
    if (!craft(stage,[])) return;
    const lines = ["You find a silver thread tangled in a washed-up shell. The next clue points toward the Shipwreck.", "An old sewing basket among the shipwreck treasures holds a note: look inside Lacey’s pincushions.", "A tiny metallic chime rings out! You found Lacey’s lost embroidery needle. Return to the Bottles page to complete the quest."];
    setMessage(lines[needleStep]);playFile("sewing-reward.mp3");
  };
  const dailyNeedleSearch = () => {
    if (!state.questProgress.needleinthetides || needleSearchDate === today) return;
    const count = needleSearchCount + 1;
    const rare = Math.random();
    const reward = count % 7 === 0 ? "lacey-seashell-pattern" : rare < 0.06 ? "lacey-pearl-needle" : rare < 0.22 ? "lacey-embroidery-thread" : ["wind-fabric-scrap","hemp-thread","cotton-balls","ribbon"][Math.floor(Math.random()*4)];
    collectItem(reward,{silent:true});
    try {localStorage.setItem("shoreline-lacey-pin-search-date",today);localStorage.setItem("shoreline-lacey-pin-search-count",String(count));localStorage.setItem("shoreline-lacey-pin-search-last-reward",reward);}catch{}
    setNeedleReward(reward);
    setDailyRewardAnnouncement("Needle search reward: 1 "+(ITEMS[reward]?.name || reward)+". Added to inventory.");
    setNeedleSearchDate(today);setNeedleSearchCount(count);
    playFile("sewing-reward.mp3");
    const pinName = pinChoice === "urchin" ? "Sea-Urchin" : pinChoice === "clam" ? "Clam-Shell" : "Starfish";
    setMessage("A delicate metallic chime rings from the "+pinName+" Pin Cushion! You found "+(ITEMS[reward]?.name || reward)+". Added to inventory. Search again tomorrow.");
  };
  const needleUnlocked = !!state.questProgress.needleinthetides && (state.inventory["lacey-special-embroidery-needle"] || 0) > 0;
  const embroideryColorId = (thimble ? embroideryThread : "Pearl White").toLowerCase().replaceAll(" ","-");
  const embroideryItemId = "sewing-embroidered-"+embroideryBase+"-"+embroideryPattern+"-"+embroideryColorId;
  const embroideryCost = [{itemId:"sewing-"+embroideryBase,count:1},{itemId:"hemp-thread",count:1}];
  const embroider = () => {
    if (!needleUnlocked) {setMessage("Complete The Needle in the Tides to unlock embroidery.");return;}
    if (!hasEnough(embroideryCost)) {setMessage("You need one finished original project and one hemp thread.");return;}
    if (!craft(embroideryItemId,embroideryCost)) {setMessage("Unable to finish embroidery.");return;}
    playFile("sewing-machine.mp3");
    const baseName = EMBROIDERY_BASES.find(([key])=>key===embroideryBase)?.[1] || embroideryBase;
    const patternName = EMBROIDERY_PATTERNS.find(([key])=>key===embroideryPattern)?.[1] || embroideryPattern;
    setMessage("Embroidered "+baseName+" completed with "+patternName+" stitching in "+(thimble?embroideryThread:"Pearl White")+". The customized item and its thread color were saved to inventory.");
  };
  const claim = () => {
    if (!pinUnlocked || lastClaim === today) return;
    const pool = ["wind-fabric-scrap","cotton-balls","hemp-thread","catnip","bird-feather"];
    const item = pool[Math.floor(Math.random()*pool.length)];
    collectItem(item,{silent:true});try{localStorage.setItem("shoreline-sewing-pin-daily",today);}catch{}
    setLastClaim(today);playFile("sewing-reward.mp3");
    const rewardText = "Seashell Pin Cushion reward: 1 "+(ITEMS[item]?.name || item)+". Added to inventory.";
    setPinRewardAnnouncement(rewardText);
    setMessage(rewardText);
  };
  return <section className="space-y-5 rounded-2xl bg-amber-50 p-3 text-teal-950" aria-label="Coastal Sewing Studio">
    <div className="relative h-64 overflow-hidden rounded-xl bg-sky-100 sm:h-96"><Image src={IMAGE_ROOT+"Sewing-corner-background.PNG"} alt="Coastal sewing room overlooking the sea" fill unoptimized className="object-cover" sizes="100vw" /></div>
    <div className="flex items-center gap-3 rounded-xl bg-white p-3"><div className="relative h-32 w-28 shrink-0"><Image src={IMAGE_ROOT+"Lacey.PNG"} alt="Lacey, mermaid seamstress holding an embroidery hoop" fill unoptimized className="object-contain" sizes="112px" /></div><div><h3 className="font-serif text-xl font-bold">Lacey's Sewing Studio</h3><p>Welcome! Choose any project and sew when you have enough supplies. Friendship and embroidery upgrades will arrive separately.</p></div></div>
    <section className="rounded-xl bg-white p-3 space-y-2" aria-label="Lacey friendship">
      <h3 className="font-bold">Lacey's Friendship</h3>
      <p>{giftCount} gifts given. Her favorite gifts are pink pearls, moonlit sea glass, frozen pineapple drinks, and rain lily blossoms.</p>
      <label htmlFor="lacey-gift" className="block font-medium">Choose a gift for Lacey</label>
      <select id="lacey-gift" className="w-full rounded border p-2" value={giftChoice} onChange={e=>setGiftChoice(e.target.value)}>
        {lacey.gift.lovedGiftIds.map(itemId=><option key={itemId} value={itemId}>{ITEMS[itemId]?.name || itemId} (have {state.inventory[itemId] || 0})</option>)}
      </select>
      <button type="button" disabled={!(state.inventory[giftChoice] > 0)} onClick={()=>{if(giftVillager("lacey",giftChoice)){markVillagerEncounter("lacey");setMessage("Lacey loves your gift! Your friendship has grown. Check your inventory for any milestone rewards.");}}} className="rounded-lg bg-teal-800 px-4 py-2 text-white disabled:opacity-50">Give Lacey a gift</button>
      <ul className="list-disc pl-5">{friendshipMilestones.map(([count,reward])=><li key={count}>{count} gifts: {reward} — {giftCount >= count ? "earned" : "not yet earned"}</li>)}</ul>
      <p className="text-sm">Friendship keepsakes prepare you for a future embroidery expansion. They do not restrict the original sewing projects.</p>
    </section>
    <p role="status" aria-live="polite" className="rounded-lg bg-white p-3">{message}</p>
    <section className="rounded-xl bg-white p-3 space-y-2" aria-label="The Needle in the Tides quest">
      <h3 className="font-bold">The Needle in the Tides</h3>
      <p>Read Lacey's bottle message on the Bottles page, then follow three clues to recover her missing embroidery needle.</p>
      <p>Clues discovered: {needleStep} of 3. {state.questProgress.needleinthetides ? "Quest completed." : needleStep===3 ? "Needle found! Return to the Bottles page to claim your reward." : "A clue is waiting."}</p>
      <button type="button" disabled={needleStep>=3 || !!state.questProgress.needleinthetides} onClick={searchNeedle} className="rounded-lg bg-teal-800 px-4 py-2 text-white disabled:opacity-50">{needleStep===0 ? "Search for a clue on the beach" : needleStep===1 ? "Search the shipwreck sewing basket" : "Search Lacey's pin cushions"}</button>
      <p className="text-sm">The special needle will enable decorative embroidery in a future studio expansion; it does not change the original project artwork.</p>
    </section>
    <section className="rounded-xl bg-white p-3 space-y-2" aria-label="Lacey's Lost Needle Search">
      <h3 className="font-bold">Lacey's Lost Needle Search</h3>
      <p>{state.questProgress.needleinthetides ? "Help Lacey find misplaced needles and sewing treasures. Choose one pin cushion to search each day. Every search gives a supply; rare embroidery discoveries are possible." : "Complete The Needle in the Tides bottle quest to unlock this optional daily search."}</p>
      {state.questProgress.needleinthetides && <>
        <fieldset className="space-y-2"><legend className="font-medium">Choose a pin cushion</legend>
          {([["urchin","Sea-Urchin Pin Cushion"],["clam","Clam-Shell Pin Cushion"],["starfish","Starfish Pin Cushion"]] as const).map(([value,label])=><label key={value} className="flex items-center gap-2"><input type="radio" name="lacey-search-pin" checked={pinChoice===value} onChange={()=>setPinChoice(value)} />{label}</label>)}
        </fieldset>
        <p>Searches completed: {needleSearchCount}. {needleSearchDate===today ? "Today's search is complete. Come back tomorrow." : "One search available today."}</p>
        <button type="button" disabled={needleSearchDate===today} onClick={dailyNeedleSearch} className="rounded-lg bg-teal-800 px-4 py-2 text-white disabled:opacity-50">{needleSearchDate===today ? "Today's search completed" : "Search selected pin cushion"}</button>
        <p role="status" aria-live="polite" aria-atomic="true" className="text-sm">{dailyRewardAnnouncement || (needleSearchDate===today && needleReward ? "Last needle search reward: 1 "+(ITEMS[needleReward]?.name || needleReward)+"." : "")}</p>
        <p className="text-sm">Every seventh search discovers a special seashell embroidery pattern. Rare thread and pearl-tipped needles may appear sooner. The pattern is a collectible for future embroidery customization.</p>
      </>}
    </section>
    <div className="rounded-xl bg-white p-3"><h3 className="font-bold">Recycle beach towels</h3><p>One washed-ashore towel makes two pieces of recycled fabric. Towels available: {state.inventory["washed-beach-towel"] || 0}.</p><button type="button" disabled={!state.inventory["washed-beach-towel"]} onClick={recycle} className="mt-2 rounded-lg bg-teal-800 px-4 py-2 text-white disabled:opacity-50">Cut towel into two fabric pieces</button></div>
    <div className="rounded-xl bg-white p-3"><h3 className="font-bold">Combine fabric scraps</h3><p>Three windblown fabric scraps make one piece of recycled fabric. Scraps available: {state.inventory["wind-fabric-scrap"] || 0}.</p><button type="button" disabled={(state.inventory["wind-fabric-scrap"] || 0) < 3} onClick={makeFabric} className="mt-2 rounded-lg bg-teal-800 px-4 py-2 text-white disabled:opacity-50">Combine three fabric scraps</button></div>
    <div className="rounded-xl bg-white p-3"><h3 className="font-bold">Magic Thimble</h3><div className="relative h-24 w-24"><Image src={IMAGE_ROOT+"magic-thimble.png"} alt="Pearl-decorated Magic Thimble" fill unoptimized className="object-contain" sizes="96px" /></div><p>{thimble ? "Choose a thread color. Finished project artwork stays unchanged for now." : "Complete the Coastal Sewing Materials page and collect your Magic Thimble from the Explorer\'s Notebook. The original project artwork stays unchanged."}</p><label htmlFor="sewing-thread" className="block font-medium">Thread color</label><select id="sewing-thread" value={thread} onChange={e=>setThread(e.target.value)} disabled={!thimble} className="w-full rounded border p-2">{THREADS.map(t=><option key={t}>{t}</option>)}</select></div>
    <div className="rounded-xl bg-white p-3"><h3 className="font-bold">Sewing projects</h3>{!stockingUnlocked&&<p className="text-sm">Fluffy Snowflake Stocking pattern: unlock with the December 21 Advent gift. Once unlocked, sew more stockings during winter.</p>}<label htmlFor="sewing-project" className="block">Choose a project</label><select id="sewing-project" value={selected} onChange={e=>setSelected(e.target.value)} className="w-full rounded border p-2">{availableProjects.map(([p,n])=><option value={p} key={p}>{n}{SEASONAL_PROJECTS[p] && SEASONAL_PROJECTS[p]!=="year-round" ? " ("+SEASONAL_PROJECTS[p]+")" : ""}</option>)}</select>
    <div className="relative mx-auto my-3 h-48 max-w-xs"><Image src={(PROJECT_ART[id]?.startsWith("/") ? PROJECT_ART[id] : IMAGE_ROOT+(PROJECT_ART[id]||id+".png"))} alt={ITEMS["sewing-"+id]?.artDescription || name+" finished project artwork"} fill unoptimized className="object-contain" sizes="320px" /></div>
    <p>{christmasProject ? "Available December 1–31. Hang your stocking in the Hut before December 25." : season === "year-round" ? "Available year-round." : seasonAvailable ? "Seasonal project: available now ("+season+")." : "Seasonal project: available in "+season+"."}</p>
    {cocoaProject && <p>Fabric: {windblownScraps + recycledFabric} available, 3 needed ({windblownScraps} windblown scraps, {recycledFabric} recycled fabric). You can mix both types. The studio uses windblown scraps first.</p>}
    <p>Materials: {otherCost.map(c=>c.count+" "+(ITEMS[c.itemId]?.name || c.itemId)+" (have "+(state.inventory[c.itemId] || 0)+")").join(", ")}.</p>
    <p>{state.crafted.includes("sewing-"+id) ? "Completed at least once." : "Not yet completed."}</p>
    <button type="button" onClick={sew} disabled={!seasonAvailable || !hasEnough(cost)} className="mt-2 rounded-lg bg-teal-800 px-4 py-2 text-white disabled:opacity-50">Sew {name}</button></div>
    <section className="rounded-xl bg-white p-3 space-y-3" aria-label="Lacey's Embroidery Station">
      <h3 className="font-bold">Lacey's Embroidery Station</h3>
      <p>{needleUnlocked ? "Your special embroidery needle unlocks optional decorations for finished projects." : "Complete The Needle in the Tides and collect Lacey's Special Embroidery Needle to unlock this station."}</p>
      <label htmlFor="embroidery-base" className="block font-medium">Choose a finished project</label>
      <select id="embroidery-base" disabled={!needleUnlocked} value={embroideryBase} onChange={e=>setEmbroideryBase(e.target.value)} className="w-full rounded border p-2">{EMBROIDERY_BASES.map(([value,label])=><option value={value} key={value}>{label} (have {state.inventory["sewing-"+value] || 0})</option>)}</select>
      <div className="relative mx-auto h-56 max-w-xs" role="img" aria-label={(EMBROIDERY_BASES.find(([value])=>value===embroideryBase)?.[1] || embroideryBase)+" with "+(EMBROIDERY_PATTERNS.find(([value])=>value===embroideryPattern)?.[1] || embroideryPattern)+" embroidered decoration"}><Image src={IMAGE_ROOT+embroideryBase+".png"} alt="" fill unoptimized className="object-contain" sizes="320px" /><div className="pointer-events-none absolute inset-0 flex items-center justify-center"><div className="relative h-20 w-20 sm:h-24 sm:w-24"><Image src={IMAGE_ROOT+"embroidery-"+embroideryPattern+".png"} alt="" fill unoptimized className="object-contain drop-shadow-sm" sizes="96px" /></div></div></div>
      <label htmlFor="embroidery-pattern" className="block font-medium">Choose embroidery pattern</label>
      <select id="embroidery-pattern" disabled={!needleUnlocked} value={embroideryPattern} onChange={e=>setEmbroideryPattern(e.target.value)} className="w-full rounded border p-2">{EMBROIDERY_PATTERNS.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select>
      <label htmlFor="embroidery-thread" className="block font-medium">Choose embroidery thread color</label>
      <select id="embroidery-thread" disabled={!needleUnlocked || !thimble} value={embroideryThread} onChange={e=>setEmbroideryThread(e.target.value)} className="w-full rounded border p-2">{THREADS.map(value=><option key={value}>{value}</option>)}</select>
      <p aria-live="polite">Preview: {EMBROIDERY_BASES.find(([value])=>value===embroideryBase)?.[1]} with {EMBROIDERY_PATTERNS.find(([value])=>value===embroideryPattern)?.[1]} embroidery in {thimble?embroideryThread:"Pearl White"}. The selected decoration is shown over the original project artwork. Thread color is described but does not recolor the overlay yet.</p>
      <p>Materials: 1 finished original {EMBROIDERY_BASES.find(([value])=>value===embroideryBase)?.[1]} and 1 Hemp Thread. The original item is used to make the embroidered version. Your special needle is reusable.</p>
      <button type="button" disabled={!needleUnlocked || !hasEnough(embroideryCost)} onClick={embroider} className="rounded-lg bg-teal-800 px-4 py-2 text-white disabled:opacity-50">Embroider selected project</button>
      <p className="text-sm">Your new embroidered item is stored separately in inventory. The selected motif is visible in the preview. Thread color variations and saved customized artwork are planned for a later update.</p>
    </section>
    <div className="rounded-xl bg-white p-3"><h3 className="font-bold">Seashell Pin Cushion</h3><div className="relative h-24 w-24"><Image src={IMAGE_ROOT+"seashell-pin-cushion.png"} alt="Seashell Pin Cushion with sewing pins" fill unoptimized className="object-contain" sizes="96px" /></div><p>Projects completed: {PROJECTS.filter(([p])=>state.crafted.includes("sewing-"+p)).length} of {PROJECTS.length}. Finish each project once to earn the Seashell Pin Cushion, then collect one free sewing supply daily.</p>{allMade && !pinUnlocked && <button type="button" onClick={claimPin} className="mt-2 rounded-lg bg-teal-800 px-4 py-2 text-white">Collect Seashell Pin Cushion reward</button>}{pinUnlocked && <p>Seashell Pin Cushion unlocked and added to inventory.</p>}<button type="button" disabled={!pinUnlocked || lastClaim===today} onClick={claim} className="mt-2 rounded-lg bg-teal-800 px-4 py-2 text-white disabled:opacity-50">{!pinUnlocked ? "Earn the Seashell Pin Cushion first" : lastClaim===today ? "Today's supply collected" : "Collect today's sewing supply"}</button><p role="status" aria-live="polite" aria-atomic="true" className="mt-2 text-sm">{pinRewardAnnouncement}</p></div>
  </section>;
}
