"use client";

import { checkedThisShorelineDay } from "@/lib/shoreline-day";
import { useShorelineDay } from "./useShorelineDay";

import CurrentRideExchange from "./CurrentRideExchange";
import { useEffect, useRef, useState, type Ref } from 'react';
import Image from 'next/image';
import OceanObservatory from './OceanObservatory';
import DocksideFishing from './DocksideFishing';
import { RetreatPostcardMail } from "./RetreatPostcards";
import IslandRetreat from './IslandRetreat';
import VillagerCard from './VillagerCard';
import { VILLAGERS } from '@/lib/villagers';
import { getScheduleStatus } from '@/lib/schedule';
import { useGame } from '@/lib/store';
import { ITEMS } from '@/lib/items';
import { pendingShelbySeedPackets } from '@/lib/coveLobsterTrap';
import { WORRY_STONES } from '@/lib/worry-stones';
import { SIGHTINGS, SPECIMENS, type OffshoreAction } from '@/lib/offshore';
import { AQUARIUM_SHELL_MILESTONES, AQUARIUM_SPECIES, aquariumStage, getAquariumSpecies } from '@/lib/aquarium';
const button = 'min-h-12 rounded-xl bg-teal-800 px-4 py-3 font-semibold text-white disabled:bg-slate-200 disabled:text-slate-600 focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500';
const card = 'rounded-2xl bg-white p-4 text-slate-900 shadow space-y-3';
function Art({ name, alt }: { name: string; alt: string }) { return <Image src={`/images/offshore/${name}.jpg`} alt={alt} width={1000} height={560} unoptimized className="w-full rounded-xl object-cover" />; }
const WILDLIFE_PHOTOS = [
  { src: '/images/3F5D1808-167C-49A9-B372-EED25BD3EE8A.png', alt: 'Captured wildlife photo of a humpback whale lifting its tail beside the sailboat.' },
  { src: '/images/9375B623-E646-4C97-A350-C6098E774BE8.png', alt: 'Captured wildlife photo of dolphins riding the sailboat’s bow wake.' },
  { src: '/images/FD2D8CAD-638C-4CCB-A703-65A4BE4943E7.png', alt: 'Captured wildlife photo of a humpback whale breaching beyond the sailboat.' },
] as const;
type EntranceIconName = 'lab' | 'walter' | 'caves' | 'cabinet' | 'dock';
const ENTRANCE_ICONS: Record<EntranceIconName, { x: number; y: number; width: number; height: number }> = {
  lab: { x: 32, y: 45, width: 338, height: 342 }, walter: { x: 287, y: 231, width: 318, height: 351 }, caves: { x: 514, y: 43, width: 344, height: 344 }, cabinet: { x: 771, y: 231, width: 322, height: 353 }, dock: { x: 1007, y: 46, width: 340, height: 343 },
};
function EntranceIcon({ name }: { name: EntranceIconName }) { const frame = ENTRANCE_ICONS[name]; return <span aria-hidden="true" className="pointer-events-none block w-28 max-w-full shrink-0 overflow-hidden rounded-[50%] bg-slate-900 sm:w-32" style={{ aspectRatio: `${frame.width} / ${frame.height}`, backgroundImage: 'url("/images/offshore/entrance-icons.jpeg")', backgroundRepeat: 'no-repeat', backgroundSize: `${1376 / frame.width * 100}% ${768 / frame.height * 100}%`, backgroundPosition: `${frame.x / (1376 - frame.width) * 100}% ${frame.y / (768 - frame.height) * 100}%` }} />; }
const entranceButton = 'flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-amber-200 bg-slate-900 p-3 text-center text-base font-semibold text-amber-50 shadow hover:bg-slate-800 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal-500';
type IslandBoatProps = {
  islandBoatRef?: Ref<HTMLButtonElement>;
  onIslandVoyage?: () => void;
};

export function OffshoreEntry({ kind, onMusicChange, sceneOpen, onSceneClose, ...islandBoat }: { kind: 'lab' | 'dock'; onMusicChange?: (track: string | null) => void; sceneOpen?: boolean; onSceneClose?: () => void } & IslandBoatProps) {
  const { play } = useGame(); const [open, setOpen] = useState(false); const trigger = useRef<HTMLButtonElement>(null);
  if (sceneOpen !== undefined) return sceneOpen ? <section className={kind === "lab" ? "w-full min-w-0 max-w-full overflow-x-hidden p-0" : "mx-auto w-full max-w-[780px] p-0"} aria-label={kind === "lab" ? "Waverly Marine Lab" : "Cove Dock activities"}><OffshorePanel kind={kind} onMusicChange={onMusicChange} onClose={() => onSceneClose?.()} {...islandBoat} /></section> : null;
  return <section className={`${card} m-4`}><h2 className="text-xl font-bold">{kind === 'lab' ? 'Waverly’s Marine Research Ship' : 'Cove Dock'}</h2><p>{kind === 'lab' ? 'Visit Waverly, Walter, and the crystal caves beneath the reef.' : 'Seaweed’s pier counter offers wildlife photography and inshore salvage voyages.'}</p><button ref={trigger} type="button" className={`${entranceButton} w-full sm:w-auto sm:min-w-48`} aria-expanded={open} onClick={() => { if (!open && kind === 'dock') play('dockFootsteps'); setOpen(!open); }}><EntranceIcon name={kind} /><span>{open ? (kind === 'lab' ? 'Close the Marine Lab' : 'Return to Cove') : kind === 'lab' ? 'Visit the Marine Lab' : 'Walk to the Dock'}</span></button>{open && <OffshorePanel kind={kind} onMusicChange={onMusicChange} onClose={() => { setOpen(false); trigger.current?.focus(); }} />}</section>;
}
function AquariumAmbience() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const { state } = useGame();
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = Math.max(0, Math.min(1, state.audio.master * state.audio.ambience * 0.65));
    audio.play().catch(() => {});
    return () => { audio.pause(); audio.currentTime = 0; };
  }, [state.audio.master, state.audio.ambience]);
  return <audio ref={audioRef} src="/audio/Aquarium-ambiance.wav" loop preload="auto" />;
}
const TUMBLING_POUCHES=[
{id:'coastal-polished-pebble-pouch',name:'Coastal Polished Pebble Pouch',price:8},
{id:'colorful-gemstone-pouch',name:'Colorful Gemstone Pouch',price:15},
{id:'rare-shimmering-stone-pouch',name:'Rare Shimmering Stone Pouch',price:25}
] as const;
const TUMBLED_NAMES:Record<string,string>={"coastal-white":"Coastal White Pebble","sea-blue":"Sea Blue Pebble","sunset-pink":"Sunset Pink Pebble","clear-quartz":"Tumbled Clear Quartz","ocean-jasper":"Tumbled Ocean Jasper","amethyst":"Tumbled Amethyst","moonstone":"Tumbled Moonstone","rainbow-fluorite":"Tumbled Rainbow Fluorite"};
const WALTER_STATIONS = [
  { id: 'still', label: 'Copper Still', x: 24, y: 22, width: 26, height: 23 },
  { id: 'crystals', label: 'Crystal Shelf', x: 76, y: 23, width: 38, height: 19 },
  { id: 'worry', label: 'Worry Stones', x: 26, y: 53, width: 39, height: 14 },
  { id: 'barrel', label: 'Tumbling Barrel', x: 75, y: 54, width: 42, height: 22 },
  { id: 'pouches', label: 'Stone Pouches', x: 24, y: 76, width: 37, height: 19 },
  { id: 'gear', label: 'Dive Gear', x: 70, y: 77, width: 45, height: 23 },
] as const;
type WalterStation = typeof WALTER_STATIONS[number]['id'];

function OffshorePanel({ kind, onClose, onMusicChange, islandBoatRef, onIslandVoyage }: { kind: 'lab' | 'dock'; onClose: () => void; onMusicChange?: (track: string | null) => void } & IslandBoatProps) {
  const { state, lastToast, markVillagerEncounter, offshoreAction, buyFromSeaweed, play, giftVillager, admitBabyFish, releaseAquariumFish, careForAquariumFish, openShelbyRescueSeedPacket } = useGame(); const [message, setMessage] = useState({ text: '', revision: 0 }); const [area, setArea] = useState('lab'); const [chamber, setChamber] = useState(1); const [uv, setUv] = useState(false); const [photoPreview, setPhotoPreview] = useState<number | null>(null);
  const aquariumCareDay = useShorelineDay();
  const [labSpot, setLabSpot] = useState<string | null>(null);
  const [seedPacketMessage, setSeedPacketMessage] = useState("");
  const seedPackets = pendingShelbySeedPackets(state.coveLobsterTrap);
  const [boatArea, setBoatArea] = useState<'gifts' | 'trade' | 'cargo' | 'trap' | null>(null);
  const boatAreaHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (boatArea) boatAreaHeading.current?.focus(); }, [boatArea]);
  const [dockSpot, setDockSpot] = useState<string | null>(null);
  const dockSpotTrigger = useRef<HTMLButtonElement | null>(null);
  const luxuryBoat = useRef<HTMLButtonElement>(null);
  const [atRetreat, setAtRetreat] = useState(false);
  useEffect(() => {
    if (kind === 'dock' && !atRetreat) onMusicChange?.(null);
  }, [kind, atRetreat, onMusicChange]);
  const closeDockSpot = () => {
    setBoatArea(null);
    setDockSpot(null);
    window.requestAnimationFrame(() => dockSpotTrigger.current?.focus());
  };
  useEffect(() => { if (dockSpot) heading.current?.focus(); }, [dockSpot]);
  const [dockNight, setDockNight] = useState(false);
  useEffect(() => { if (kind !== 'dock') return; const update = () => { const hour = new Date().getHours(); setDockNight(hour >= 19 || hour < 6); }; update(); const interval = window.setInterval(update, 60000); return () => window.clearInterval(interval); }, [kind]);
  const labSpotTrigger = useRef<HTMLButtonElement | null>(null);
  const labDialog = useRef<HTMLDivElement>(null);
  const closeLabSpot = () => { setLabSpot(null); setWalterStation(null); setStoneSound(null); window.setTimeout(() => labSpotTrigger.current?.focus(), 0); };
  useEffect(() => { if (kind === 'lab' && labSpot) labDialog.current?.focus(); }, [kind, labSpot]);
  const [walterStation, setWalterStation] = useState<WalterStation | null>(null);
  const walterStations = useRef<Partial<Record<WalterStation, HTMLButtonElement | null>>>({});
  const walterHeading = useRef<HTMLHeadingElement>(null);
  const returnToWalterRaft = () => {
    setWalterStation(null);
    setStoneSound(null);
    if (walterStation) window.requestAnimationFrame(() => walterStations.current[walterStation]?.focus());
  };
  useEffect(() => {
    if (walterStation) walterHeading.current?.focus();
  }, [walterStation]);
  const [stoneSound,setStoneSound]=useState<string|null>(null);
  const [tumblingNow,setTumblingNow]=useState(()=>Date.now());
  useEffect(()=>{if(!state.offshore.tumblingBatch)return;const timer=setInterval(()=>setTumblingNow(Date.now()),1000);return ()=>clearInterval(timer);},[state.offshore.tumblingBatch?.readyAt]);
  const stoneAudio=useRef<HTMLAudioElement>(null);
  useEffect(()=>{if(stoneAudio.current){stoneAudio.current.volume=Math.max(0,Math.min(1,state.audio.master));}},[state.audio.master,stoneSound]);
  const playStoneSound=(src:string)=>{setStoneSound(src);setTimeout(()=>stoneAudio.current?.play().catch(()=>{}),0);};
  const showWalterScene = labSpot === 'walter' && state.offshore.labAccess && walterStation === null;
  const musicTrack = labSpot === 'observatory' ? 'sunlitShallows' : area === 'caves' ? (chamber === 2 ? 'deepSeaEchoes' : 'crystalCavern') : area === 'cabinet' ? 'specimenCabinet' : 'marineLab';
  useEffect(() => { if (kind === 'lab') onMusicChange?.(musicTrack); }, [kind, musicTrack, onMusicChange]); useEffect(() => () => { onMusicChange?.(null); }, [onMusicChange]);
  const heading = useRef<HTMLHeadingElement>(null); useEffect(() => { heading.current?.focus(); }, []);
  const announce = (text: string) => setMessage(s => ({ text, revision: s.revision + 1 })); const act = (action: OffshoreAction) => announce(offshoreAction(action)); const o = state.offshore; const count = (id: string) => state.inventory[id] || 0; const buy = (id: string) => announce(buyFromSeaweed(id) ? `${ITEMS[id].name} purchased.` : 'You need more Sand Dollars.');
  const takePhoto = () => { if (!o.voyage || o.voyage.kind !== 'sail') return; const step = o.voyage.step; setPhotoPreview(step); act({ type: 'photo' }); };
  const openLabSpot = (spot: string, trigger: HTMLButtonElement) => {
    labSpotTrigger.current = trigger;
    if (spot === 'caves' || spot === 'walter' || spot === 'cabinet') {
      setArea(spot);
      if (spot === 'walter') play('offshorewalter');
    } else setArea('lab');
    setLabSpot(spot);
  };
  if (atRetreat) return <IslandRetreat night={dockNight} onMusicChange={onMusicChange} onReturn={() => {
    setAtRetreat(false);
    setDockSpot(null);
    window.requestAnimationFrame(() => luxuryBoat.current?.focus());
  }} />;
  return <div className={kind === "lab" ? "w-full min-w-0 max-w-full overflow-x-hidden space-y-2" : "w-full min-w-0 space-y-0"}>
    {kind === 'dock' && <div className="relative mx-auto w-full max-w-[680px] overflow-hidden rounded-xl" aria-label="Interactive Cove Dock">
      <Image src={dockNight ? "/images/Cove/Dock-background-night.PNG" : "/images/Cove/Dock-background-day.PNG"} alt="Cove Dock marina with Shelby's boat, luxury retreat boat, salvage raft, white sailboat, Seaweed's pier counter, photo album and return path." width={1024} height={1536} unoptimized className="block h-auto w-full" />
      {([
        {spot:"shelby",label:"Shelby's Boat",x:28,y:32,w:45,h:15},
        {spot:"luxury",label:"Luxury Retreat Boat, sail to the Island Retreat",x:72,y:30,w:48,h:16},
        {spot:"raft",label:"Salvage Raft, choose a salvage voyage",x:28,y:45,w:45,h:13},
        {spot:"sail",label:"White Sailboat, choose a wildlife voyage",x:77,y:45,w:44,h:15},
        {spot:"counter",label:"Seaweed's Pier Counter, postcards, voyage tickets and equipment",x:27,y:69,w:48,h:25},
        {spot:"album",label:"Photo Album, view wildlife photographs",x:73,y:73,w:43,h:22},
        {spot:"fishing",label:"Dockside Fishing",x:86,y:62,w:22,h:13},
        {spot:"return",label:"Return to Cove",x:50,y:94,w:55,h:9}
      ] as const).map(({spot,label,x,y,w,h}) => <button key={spot} ref={spot === "luxury" ? luxuryBoat : undefined} type="button" aria-label={label} title={label} onClick={(event) => { if (spot === 'return') onClose(); else { dockSpotTrigger.current = event.currentTarget; if (spot === 'shelby' && getScheduleStatus('shelby').available) markVillagerEncounter('shelby'); setDockSpot(spot); } }} className="absolute rounded-xl border-2 border-transparent bg-transparent focus-visible:border-white focus-visible:bg-teal-900/40 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-amber-300" style={{left:`${x}%`,top:`${y}%`,width:`${w}%`,height:`${h}%`,transform:"translate(-50%, -50%)"}} />)}
      {onIslandVoyage && (
        <button
          ref={islandBoatRef}
          type="button"
          aria-label={o.voyage ? "Offshore Island rowboat. Finish your current voyage first." : "Offshore Island rowboat, sail to Offshore Island"}
          aria-disabled={!!o.voyage}
          onClick={() => { if (!o.voyage) onIslandVoyage(); }}
          className="absolute left-[68%] top-[57%] z-10 flex min-h-11 w-[26%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-300"
        >
          <Image src="/images/Cove/offshore-island-rowboat.webp" alt="" width={480} height={160}
            unoptimized className={`h-auto w-full ${dockNight ? "brightness-75" : ""}`} />
          <span aria-hidden="true" className="-mt-1 rounded-md bg-amber-100 px-1.5 text-[clamp(0.55rem,2vw,0.875rem)] font-bold leading-tight text-amber-950 shadow">
            Offshore Island
          </span>
        </button>
      )}
    </div>}
    {kind === 'lab' && <div className="relative mx-auto w-full min-w-0 max-w-[680px] overflow-hidden" aria-label="Waverly's illustrated marine laboratory" inert={labSpot === 'walter'}>
      <Image src="/images/Reef/Research-lab-background..PNG" alt="Cozy underwater marine lab with research desk, central nursery aquarium, field guide, rare shell shelves, specimen cabinet and crystal cave entrance." width={1024} height={1536} unoptimized className="block h-auto w-full" />
      <div aria-hidden="true" className="pointer-events-none absolute" style={{left:"43%",top:"18%",width:"24%",height:"21%"}}><Image src="/images/Reef/Waverly-portrait.PNG" alt="" width={600} height={850} unoptimized className="h-full w-full object-contain object-bottom drop-shadow-lg" /></div>
      {([
        {label:"Visit Waverly at her research desk and give gifts",spot:"waverly",x:55,y:27,w:49,h:20},
        {label:"Waverly's nursery aquarium",spot:"aquarium",x:52,y:49,w:65,h:20},
        {label:"Open reef fish field guide",spot:"guide",x:17,y:30,w:33,h:21},
        {label:"View rare shell collection",spot:"shells",x:87,y:39,w:25,h:21},
        {label:"Explore crystal caves",spot:"caves",x:51,y:73,w:36,h:15},
        {label:"Open specimen cabinet",spot:"cabinet",x:86,y:72,w:26,h:22},
        {label:"Visit Walter's raft",spot:"walter",x:16,y:70,w:31,h:21}
      ] as const).map(({label,spot,x,y,w,h}) => <button key={spot} type="button" aria-label={label} title={label} onClick={(event) => openLabSpot(spot, event.currentTarget)} className="absolute rounded-xl border-2 border-transparent bg-transparent focus-visible:border-white focus-visible:bg-cyan-900/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200" style={{left:`${x}%`,top:`${y}%`,width:`${w}%`,height:`${h}%`,transform:"translate(-50%, -50%)"}} />)}
    </div>}
    {kind === "lab" && AQUARIUM_SPECIES.every(species => state.discoveredAquariumFish.includes(species.id)) && !labSpot && <button type="button" className={`${button} mx-3`} onClick={(event) => openLabSpot('observatory', event.currentTarget)}>Visit Waverly's Ocean Observatory — Collection Complete</button>}
    {kind === "lab" && !labSpot && <button type="button" className={`${button} mx-3`} onClick={onClose}>Return to Reef</button>}
    {(kind === 'lab' ? !!labSpot : !!dockSpot) && <div ref={kind === 'lab' ? labDialog : undefined} role="dialog" aria-modal={true} aria-label={kind === 'lab' ? ({waverly:"Waverly's Research Desk",aquarium:"Nursery Aquarium",guide:"Reef Fish Field Guide",shells:"Rare Shell Collection",caves:"Crystal Caves",cabinet:"Specimen Cabinet",walter:"Walter's Raft",observatory:"Ocean Observatory"}[labSpot || ''] || 'Marine Lab Activity') : ({sail:'White Sailboat',raft:'Salvage Raft',counter:"Seaweed's Pier Counter",album:'Wildlife Photo Album',shelby:"Shelby's Boat",luxury:'Luxury Retreat Boat',fishing:'Dockside Fishing'}[dockSpot || ''] || 'Cove Dock Activity')} tabIndex={-1} onKeyDown={(e) => { if (e.key === 'Escape') { if (labSpot === 'walter' && walterStation) returnToWalterRaft(); else if (kind === 'lab') closeLabSpot(); else closeDockSpot(); } }} className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/85 p-3 sm:p-8"><div className={`mx-auto rounded-2xl bg-teal-50 text-slate-900 shadow-2xl ${showWalterScene ? "max-w-[416px] space-y-2 p-2 sm:p-3" : "max-w-[780px] space-y-4 p-4"}`}>{kind === 'dock' && <button type="button" className={button} onClick={closeDockSpot}>Close and return to Cove Dock</button>}{kind === 'lab' && <button type="button" className={button} onClick={closeLabSpot}>{showWalterScene ? 'Back to Marine Lab' : 'Close activity and return to Marine Lab'}</button>}
    <h3 ref={heading} tabIndex={-1} className="text-xl font-bold focus:outline-none">{kind === 'dock' ? ({sail:'White Sailboat',raft:'Inshore Salvage Raft',counter:'Seaweed’s Pier Counter',album:'Maeve’s Wildlife Album',shelby:'Shelby’s Boat',luxury:'Luxury Retreat Boat',fishing:'Dockside Fishing'}[dockSpot || ''] || 'Cove Dock') : labSpot === 'walter' ? "Walter’s Raft" : 'Marine Lab & The Benthic Pocket'}</h3>{!showWalterScene && <><p>Wallet: {state.sandDollars} Sand Dollars</p><p role="status" aria-live="polite" aria-atomic="true" className="rounded-xl bg-teal-50 p-3"><span key={message.revision}>{dockSpot === 'shelby' ? lastToast || '' : message.text || 'Choose an activity. There are no timed controls.'}</span></p></>}
    {kind === 'dock' ? <>
      {dockSpot === 'counter' && <RetreatPostcardMail />}
      {dockSpot === 'fishing' && <DocksideFishing night={dockNight} />}
      {dockSpot === 'luxury' && <section className={card}><h4 className="font-bold">Island Retreat Voyage</h4><p>The luxury boat offers free passage to the Island Retreat.</p><button type="button" className={button} onClick={() => { play("dockFootsteps", 0.4); setAtRetreat(true); }}>Sail to the Island Retreat</button></section>}
      {dockSpot === 'shelby' && <section className="mx-auto w-full max-w-xl space-y-3">
  <CurrentRideExchange />
  <p className="text-sm text-teal-950">Tap the cabin door, counter, crates, or trap rack.</p>
  <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-teal-950">
    <Image src="/images/Cove/shelby-deck-portrait.webp" alt="Shelby’s trading boat deck, with a cabin, merchant counter, shipping crates, and a trap rack." fill unoptimized
      className={`object-cover ${dockNight ? 'brightness-75' : ''}`} />
    {([
      { id: 'gifts', label: 'Shelby’s Cabin', left: '14%', top: '12%', width: '25%', height: '37%' },
      { id: 'trade', label: 'Trade Counter', left: '49%', top: '22%', width: '50%', height: '30%' },
      { id: 'cargo', label: 'Shipping & Cargo', left: '0%', top: '50%', width: '46%', height: '34%' },
      { id: 'trap', label: 'Lobster Trap', left: '48%', top: '53%', width: '51%', height: '30%' },
    ] as const).map(({ id, label, left, top, width, height }) => <button key={id} type="button"
      aria-label={label} aria-expanded={boatArea === id} aria-controls="shelby-boat-activity"
      className="absolute touch-manipulation rounded-xl bg-transparent hover:bg-white/10 focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-amber-300"
      style={{ left, top, width, height }}
      onClick={(event) => {
        if (boatArea === id) { setBoatArea(null); event.currentTarget.focus(); }
        else setBoatArea(id);
      }} />)}
  </div>
  <div id="shelby-boat-activity">
    {boatArea && <>
      <h4 ref={boatAreaHeading} tabIndex={-1} className="mb-2 font-bold">
        {{ gifts: 'Shelby’s Cabin', trade: 'Trade Counter', cargo: 'Shipping & Cargo', trap: 'Lobster Trap' }[boatArea]}
      </h4>
      {boatArea === 'trap' ? <>
        <p>{state.shelbyBoatTrapInstalled ? 'Shelby’s Lobster Trap is secured aboard.' : 'Give Shelby a crafted Lobster Trap to equip her boat.'}</p>
        {!state.shelbyBoatTrapInstalled && (getScheduleStatus('shelby').available
          ? <button type="button" className={button} disabled={!count('lobster-trap')} onClick={() => giftVillager('shelby', 'lobster-trap')}>
              Give Shelby a Lobster Trap ({count('lobster-trap')} available)
            </button>
          : <p>{getScheduleStatus('shelby').awayLabel}</p>)}
        {(seedPackets > 0 || seedPacketMessage) && <div className="space-y-2 rounded-xl bg-emerald-50 p-3 text-emerald-950">
          <p>Shelby’s Mystery Seed Packets waiting at the trap rack: {seedPackets}</p>
          <button type="button" className={`${button} aria-disabled:opacity-60`} aria-disabled={seedPackets === 0} onClick={() => {
            const result = openShelbyRescueSeedPacket();
            if (result) setSeedPacketMessage(result);
          }}>Open Shelby’s Mystery Seed Packet</button>
          <p role="status" aria-atomic="true">{seedPacketMessage}</p>
        </div>}
      </> : <VillagerCard key={boatArea} villager={VILLAGERS.shelby} schedule={getScheduleStatus('shelby')} section={boatArea} initiallyExpanded />}
    </>}
  </div>
</section>}
      {(dockSpot === 'sail' || dockSpot === 'raft' || (o.voyage && dockSpot !== 'counter' && dockSpot !== 'album' && dockSpot !== 'luxury')) && (photoPreview !== null ? <section className={card} aria-labelledby="captured-photo-heading"><h4 id="captured-photo-heading" className="text-lg font-bold">Photo Captured</h4><Image src={WILDLIFE_PHOTOS[photoPreview].src} alt={WILDLIFE_PHOTOS[photoPreview].alt} width={1200} height={800} unoptimized className="w-full rounded-xl object-contain" /><p>{SIGHTINGS[photoPreview]}</p><button type="button" className={button} autoFocus onClick={() => setPhotoPreview(null)}>{photoPreview < 2 ? 'Continue Wildlife Watch' : 'Return to Dock'}</button></section> : o.voyage ? <section className={card}><h4 className="text-lg font-bold">{o.voyage.kind === 'sail' ? 'White Sailboat · Wildlife Watch' : 'Inshore Raft · Flotsam Sweep'}</h4><p>Stop {o.voyage.step + 1} of 3</p><p>{o.voyage.kind === 'sail' ? SIGHTINGS[o.voyage.step] : ['A weathered plank floats beside you.', 'A sealed frosted bottle bobs in the current.', 'A small bottle holds an unfamiliar liquid for Waverly to test.'][o.voyage.step]}</p><button type="button" className={button} onClick={() => o.voyage?.kind === 'sail' ? takePhoto() : act({ type: 'salvage' })}>{o.voyage.kind === 'sail' ? 'Take Wildlife Photo · Earn 2 Sand Dollars' : 'Collect Salvage · Earn 1 Sand Dollar'}</button><button type="button" className={button} onClick={() => act({ type: 'return' })}>End Voyage and Return to Dock</button></section> : <div className="grid gap-4 md:grid-cols-2">{dockSpot === 'sail' && <section className={card}><h4 className="font-bold">White Sailboat</h4><p>Three peaceful whale and dolphin sightings. Each photo earns 2 Sand Dollars and joins Maeve’s album.</p><button type="button" className={button} onClick={() => act({ type: 'sail' })}>Board · 3 Sand Dollars</button><button type="button" className={button} onClick={() => act({ type: 'sail', materials: true })}>Trade 3 Scallop Shells for Passage ({count('shell-scallop')} owned)</button></section>}{dockSpot === 'raft' && <section className={card}><h4 className="font-bold">Inshore Salvage Raft</h4><p>A hired raft for collecting flotsam. Your personal sandbar raft remains available for its existing activities.</p><button type="button" className={button} onClick={() => act({ type: 'raft' })}>Board · 2 Sand Dollars</button><button type="button" className={button} onClick={() => act({ type: 'raft', materials: true })}>Trade 3 Driftwood for Passage ({count('raw-driftwood-arch')} owned)</button></section>}</div>)}
      {dockSpot === 'album' && <section className={card}><h4 className="font-bold">Maeve’s Wildlife Album · {o.photos.length}/3</h4>{SIGHTINGS.map((s,i) => <p key={s}>{o.photos.includes(`wildlife-${i}`) ? 'Photographed: ' : 'Not yet photographed: '}{s}</p>)}<p>Photograph all three sightings for Waverly’s free research clearance. Access her ship through the Reef.</p>{WILDLIFE_PHOTOS.map((photo,i) => o.photos.includes(`wildlife-${i}`) ? <Image key={photo.src} src={photo.src} alt={photo.alt} width={1200} height={800} unoptimized className="w-full rounded-xl object-contain" /> : null)}</section>}
    </> : !o.labAccess ? <section className={card}><Art name="waverly" alt="Waverly in her wooden ship laboratory, examining a specimen beside a brass-trimmed cabinet." /><p>“Welcome! Bring a full wildlife album and your diving gear, or book Seaweed’s permanent research charter for 20 Sand Dollars.”</p><p>Wildlife album: {o.photos.length}/3. Basic diving gear: {state.hasDivingGear ? 'ready' : 'needed'}.</p><button type="button" className={button} onClick={() => act({ type: 'charter' })}>{o.photos.length >= 3 ? 'Request Free Readiness Clearance' : 'Book Research Charter · 20 Sand Dollars'}</button></section> : <>
      {area === 'lab' && <>{labSpot !== 'observatory' && <AquariumAmbience />}{labSpot === 'observatory' && <OceanObservatory discovered={state.discoveredAquariumFish} onClose={closeLabSpot} />}{labSpot === 'waverly' && <section id="waverly-research" className={card}><Art name="waverly" alt="Dr. Waverly studies a crystal in her cozy marine laboratory." /><h4 className="font-bold">Dr. Waverly · Marine Biologist</h4><p>“Ancient water inside a crystal! Imagine the currents it remembers.” Waverly studies wildlife, unusual liquids, and minerals from the reef.</p><div className="space-y-2 rounded-xl bg-cyan-50 p-3">
  <h5 className="font-bold">The White Octopus</h5>
  <p>{o.frostDiscovery === 'met' ? 'Research record complete. You can visit Frost at the restored reef’s Rock Shelters after dark.'
    : o.frostDiscovery === 'clue' ? 'Tell Waverly about the glowing sea glass.'
    : o.frostDiscovery === 'reported' ? 'Return to the Rock Shelters after dark to meet the white octopus.'
    : o.frostDiscovery === 'rumor' ? 'Search the restored reef’s Rock Shelters at night for signs of the white octopus.'
    : 'Waverly has heard a rumor about a rare nighttime visitor.'}</p>
  {(!o.frostDiscovery || o.frostDiscovery === 'clue') && <button type="button" className={button} onClick={() => act({ type: 'talk-about-frost' })}>{o.frostDiscovery === 'clue' ? 'Report the glowing sea glass' : 'Ask about the white octopus'}</button>}
</div><p>Mystery samples: {count('mystery-liquid')}. Completed tests: {o.tests}.</p><section className="mt-3 space-y-2" aria-labelledby="waverly-gifts-heading">
  <h5 id="waverly-gifts-heading" className="font-bold">Give Waverly a Gift</h5>
  {VILLAGERS.waverly.gift.lovedGiftIds.map(itemId => {
    const have = count(itemId);
    const { name } = ITEMS[itemId];
    return <button key={itemId} type="button" className={`${button} aria-disabled:opacity-60`} aria-disabled={have < 1} onClick={() => {
      if (have > 0 && giftVillager('waverly', itemId)) announce(`Waverly smiles and thanks you for the ${name}.`);
    }}>Give Waverly {name} ({have} available)</button>;
  })}
</section><button type="button" className={button} disabled={!count('mystery-liquid')} onClick={() => act({type:'test'})}>Test Mystery Liquid · Earn 3 Sand Dollars</button><p>Find samples during the dock’s raft voyages. Existing sealed bottle messages still open in your bucket.</p></section>}{labSpot === 'aquarium' && <section className={card} aria-labelledby="aquarium-heading"><h4 id="aquarium-heading" className="font-bold">🐠 Waverly’s Nursery Aquarium</h4><div className="relative overflow-hidden rounded-xl"><Image src="/images/Waverly’s-aquarium.JPG" alt="Waverly’s nursery aquarium with coral, plants, rock shelters, and open swimming space for rescued baby reef fish." width={1200} height={800} unoptimized className="w-full object-cover" /><div aria-hidden="true" className="pointer-events-none absolute inset-0">{state.aquariumResidents.map((resident, index) => { const species = getAquariumSpecies(resident.speciesId); const stage = aquariumStage(resident); if (!species) return null; const positions = [{left:"18%",top:"42%"},{left:"42%",top:"55%"},{left:"67%",top:"38%"},{left:"78%",top:"63%"},{left:"30%",top:"70%"}]; const pos=positions[index%positions.length]; return <Image key={resident.id} src={species.imageSrc} alt="" width={180} height={180} unoptimized aria-hidden="true" className="absolute h-auto w-[18%] max-w-28 object-contain drop-shadow-md animate-bob" style={{...pos,transform:`translate(-50%, -50%) scale(${0.72 + Math.min(1, stage.progress/100)*0.38})`}} />; })}</div></div><p>The aquarium is reserved for baby fish discovered in the restored reef. Waverly raises them here until they are mature enough to return to the ocean.</p>{state.pendingBabyFishId && (()=>{const species=getAquariumSpecies(state.pendingBabyFishId);return species ? <div className="rounded-xl bg-amber-50 p-3 ring-1 ring-amber-200"><p className="font-semibold">New arrival: {species.babyName}</p><p>Waverly has prepared the {species.habitat} habitat for this baby.</p><button type="button" className={button} onClick={()=>{if(admitBabyFish()) announce(`${species.babyName} is now safe in the nursery aquarium.`)}}>Bring Baby Fish to Waverly</button></div>:null})()}<div className="space-y-3" aria-label="Current aquarium residents">{state.aquariumResidents.length===0 && <p>No baby fish are being raised right now. Search the restored reef to find a suitable juvenile.</p>}{state.aquariumResidents.map(resident=>{const species=getAquariumSpecies(resident.speciesId);const stage=aquariumStage(resident);if(!species)return null;return <div key={resident.id} className="rounded-xl bg-cyan-50 p-3 ring-1 ring-cyan-200"><p className="font-semibold">{species.emoji} {species.name}</p><p>Growth stage: {stage.label}. Day {stage.age} of {species.daysToMature}. Habitat: {species.habitat}.</p><div role="progressbar" aria-label={`${species.name} growth`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={stage.progress} className="mt-2 h-2 overflow-hidden rounded-full bg-cyan-100"><div className="h-full bg-teal-600" style={{width:`${stage.progress}%`}} /></div><button type="button" className={`${button} mt-2`} disabled={!aquariumCareDay || checkedThisShorelineDay(state.aquariumCareDates[resident.id], aquariumCareDay)} onClick={()=>{const note=careForAquariumFish(resident.id); if(note) announce(`Waverly’s care note for ${species.name}: ${note}`)}}>{checkedThisShorelineDay(state.aquariumCareDates[resident.id], aquariumCareDay) ? "Care Check Complete Today" : "Feed & Observe Today"}</button>{stage.mature ? <><p className="mt-2">{species.adultNote}</p><button type="button" className={button} onClick={()=>{if(releaseAquariumFish(resident.id)) announce(`${species.name} is mature and has been released back into the restored reef.`)}}>Release to the Reef</button></>:<p className="mt-2 text-sm">Waverly will keep caring for this baby. Your daily care check resets at 6 a.m.</p>}</div>})}</div><p>Released species: {state.releasedAquariumFish.length}. The aquarium ambience plays while you visit Waverly’s lab.</p></section>}{labSpot === 'guide' && <section className={card} aria-labelledby="field-guide-heading"><h4 id="field-guide-heading" className="font-bold">📘 Waverly’s Reef Fish Field Guide</h4><p>{state.discoveredAquariumFish.length} of {AQUARIUM_SPECIES.length} species discovered. Undiscovered species remain listed so you can see what is still missing and which habitat to search.</p><div className="space-y-3">{AQUARIUM_SPECIES.map(species=>{const discovered=state.discoveredAquariumFish.includes(species.id);const raised=state.raisedAquariumFish.includes(species.id);const released=state.releasedAquariumFish.includes(species.id);return <article key={species.id} className={`rounded-xl p-3 ring-1 ${discovered ? "bg-cyan-50 ring-cyan-200" : "bg-slate-50 ring-slate-200"}`}><div className="flex items-center gap-3">{discovered ? <Image src={species.imageSrc} alt="" width={72} height={72} unoptimized className="h-16 w-16 object-contain" /> : <div aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-200 text-2xl">?</div>}<div><p className="font-semibold">{species.name} — {released ? "Released" : raised ? "Raised" : discovered ? "Discovered" : "Not Yet Found"}</p><p className="text-sm">Habitat: {species.habitat === "coral" ? "Coral & anemones" : species.habitat === "seagrass" ? "Seagrass" : species.habitat === "rocks" ? "Rock shelters" : "Open reef"} · Rarity: {species.rarity}</p></div></div>{discovered ? <p className="mt-2 text-sm">{raised ? species.careNote : "Waverly has identified this species. Bring a suitable baby to the nursery to unlock its care observations."}</p> : <p className="mt-2 text-sm">Search the {species.habitat === "coral" ? "coral and anemones" : species.habitat === "seagrass" ? "seagrass" : species.habitat === "rocks" ? "rock shelters" : "open reef"} to look for this species.</p>}</article>})}</div></section>}{labSpot === 'shells' && <section className={card} aria-labelledby="rare-shell-shelf-heading"><h4 id="rare-shell-shelf-heading" className="font-bold">🐚 Waverly’s Rare Shell Shelf</h4><p>Protected first-copy research rewards. These display specimens cannot be used in crafting; future duplicate shells from special activities can become normal crafting materials.</p><p>Unique species released: {new Set(state.releasedAquariumFish).size} of {AQUARIUM_SPECIES.length}.</p><div className="space-y-3">{AQUARIUM_SHELL_MILESTONES.map(shell=>{const displayed=state.rareShellDisplays.includes(shell.id);return <article key={shell.id} className={`rounded-xl p-3 ring-1 ${displayed ? "bg-amber-50 ring-amber-300" : "bg-slate-50 ring-slate-200"}`}><p className="font-semibold">{displayed ? "🐚 " : "○ "}{shell.name} — {displayed ? "Displayed" : `Release ${shell.releases} species`}</p><p className="text-sm">{shell.description}</p>{displayed && <p className="mt-1 text-xs font-semibold text-amber-900">Protected research specimen</p>}</article>})}</div></section>}</>}
      {labSpot === 'walter' && <>
        {walterStation ? (
          <div className="space-y-3">
            <button type="button" className={button} onClick={returnToWalterRaft}>Return to Walter’s Raft</button>
            <h4 ref={walterHeading} tabIndex={-1} className="text-lg font-bold">
              {WALTER_STATIONS.find(station => station.id === walterStation)?.label}
            </h4>
          </div>
        ) : (
          <section aria-label="Walter’s workshop scene">
            <div className="relative overflow-hidden rounded-xl">
              <Image src="/images/offshore/walter-raft.webp" alt="Walter’s workshop on a wooden raft beneath a blue and cream striped awning." width={900} height={1350} unoptimized className="block h-auto w-full" />
              {WALTER_STATIONS.map(({ id, label, x, y, width, height }) => (
                <button
                  key={id}
                  ref={node => { walterStations.current[id] = node; }}
                  type="button"
                  aria-label={label}
                  onClick={() => {
                    announce('');
                    setWalterStation(id);
                  }}
                  className="absolute min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 rounded-xl bg-transparent touch-manipulation focus-visible:bg-white/15 focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-300 [@media(hover:hover)]:hover:bg-white/15"
                  style={{ left: `${x}%`, top: `${y}%`, width: `${width}%`, height: `${height}%` }}
                />
              ))}
            </div>
          </section>
        )}
        {walterStation === 'still' && <section className={card} aria-label="Distill seawater">
          <p>Sea Water: {count('sea-water')}</p>
          <button type="button" className={button} disabled={!count('sea-water')} onClick={() => act({ type: 'distill' })}>Distill 1 Sea Water → 1 Pure Water + 1 Sea Salt</button>
        </section>}
        {walterStation === 'crystals' && <section className={card} aria-label="Polish and carve crystals">
          <p>Rough Enhydro: {count('rough-enhydro')} · Fluorite: {count('glowing-fluorite')}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={button} disabled={!count('rough-enhydro')} onClick={() => act({ type: 'polish', item: 'rough-enhydro' })}>Polish 1 Rough Enhydro</button>
            {['walrus', 'dolphin'].map(animal => <button type="button" key={animal} className={button} disabled={!count('glowing-fluorite')} onClick={() => act({ type: 'carve', item: `crystal-${animal}` })}>Carve Crystal {animal} · 1 Fluorite</button>)}
          </div>
        </section>}
        <audio ref={stoneAudio} key={stoneSound || 'none'} src={stoneSound || undefined} preload="none" />
      </>}
      {labSpot === 'walter' && walterStation === 'worry' && <section className={card} aria-labelledby="worry-heading"><h4 id="worry-heading" className="text-lg font-bold">Walter's Worry Stone Collection</h4>
      <p>Bring Smooth Stones to identify, carve and polish. No daily limit. Smooth Stones: {count('raw-stone')}. Artisan Polish uses: {count('moonlit-artisan-polish')}.</p>
      <button className={button} type="button" disabled={!count('raw-stone')} onClick={()=>act({type:'worry-identify'})}>Identify one Smooth Stone</button>
      <p>Discovered {(o.worryDiscovered||[]).length} of 8 varieties. Finished {(o.worryCompleted||[]).length} of 8.</p>
      <div className="grid gap-3 sm:grid-cols-2">{WORRY_STONES.map(stone=><article key={stone.id} className="rounded-xl border border-teal-200 p-3 space-y-2">
       {(o.worryDiscovered||[]).includes(stone.id)?<Image src={`/images/WorryStones/Worry-Stone-${stone.file}.png`} alt={`Polished ${stone.name} worry stone`} width={112} height={112} unoptimized className="h-24 w-24 object-contain"/>:<p aria-label="Undiscovered stone">Mystery stone</p>}
       <h5 className="font-semibold">{(o.worryDiscovered||[]).includes(stone.id)?stone.name:'Undiscovered variety'}</h5>
       <p>{(o.worryDiscovered||[]).includes(stone.id)?stone.effect:'Walter has not identified this variety yet.'}</p>
       <p>Identified: {count('identified-stone-'+stone.id)} · Carved: {count('carved-stone-'+stone.id)} · Finished: {count('worry-stone-'+stone.id)}</p>
       <button className={button} type="button" disabled={!count('identified-stone-'+stone.id)} onClick={()=>{act({type:'worry-carve',stone:stone.id});playStoneSound('/audio/Walter-Stone-Carving-Short.mp3');}}>Carve {stone.name}</button>
       <button className={button} type="button" disabled={!count('carved-stone-'+stone.id)||!count('moonlit-artisan-polish')} onClick={()=>act({type:'worry-finish',stone:stone.id})}>Polish {stone.name}</button>
       {'audio' in stone && <button className={button} type="button" disabled={!count('worry-stone-'+stone.id)} onClick={()=>playStoneSound(stone.audio)}>Listen to {stone.name}</button>}
      </article>)}</div>
      </section>}
      {labSpot === 'walter' && walterStation === 'barrel' && <section className={card} aria-labelledby="tumbler-heading">
      <h4 id="tumbler-heading" className="text-lg font-bold">Walter's Stone Tumbling Barrel</h4>
      {(o.worryCompleted||[]).length<8 ? <p>Locked reward: finish all eight worry stone varieties to unlock the barrel. Progress: {(o.worryCompleted||[]).length} of 8.</p> : <>
      <p>Load six ordinary Pebbles and tumble them for 20 minutes. Collect a pouch to keep or sell to Seaweed. Pebbles available: {count('raw-pebbles')}.</p>
      <Image src={o.tumblingBatch && tumblingNow>=o.tumblingBatch.readyAt ? '/images/WorryStones/Tumbling-Barrel-Open.png' : '/images/WorryStones/Tumbling-Barrel-Closed.png'} width={300} height={220} unoptimized alt={o.tumblingBatch && tumblingNow>=o.tumblingBatch.readyAt ? 'Open tumbling barrel filled with polished stones, ready to collect' : 'Closed wooden tumbling barrel with brass bands'} className="mx-auto h-48 w-auto object-contain"/>
      {o.tumblingBatch ? <>
        <p role="timer" aria-live="off">{tumblingNow>=o.tumblingBatch.readyAt?'Your polished stone pouch is ready!':`Tumbling time remaining: ${Math.floor(Math.max(0,o.tumblingBatch.readyAt-tumblingNow)/60000)} minutes, ${Math.floor(Math.max(0,o.tumblingBatch.readyAt-tumblingNow)%60000/1000)} seconds`}</p>
        <button className={button} type="button" disabled={tumblingNow<o.tumblingBatch.readyAt} onClick={()=>act({type:'tumble-collect'})}>Collect Polished Stone Pouch</button>
        <button className={button} type="button" onClick={()=>playStoneSound('/audio/Walter-tumbling-stone.mp3')}>Listen to Tumbling Barrel</button>
      </> : <button className={button} type="button" disabled={count('raw-pebbles')<6} onClick={()=>{act({type:'tumble-start'});playStoneSound('/audio/Walter-tumbling-stone.mp3');}}>Start Tumbling · 6 Pebbles</button>}
      {o.lastTumblingReward && TUMBLING_POUCHES.some(p=>p.id===o.lastTumblingReward) && <div className="rounded-xl border border-teal-300 bg-teal-50 p-3" aria-label="Most recent tumbling reward">
       <h5 className="font-semibold">Your latest tumbling reward</h5>
       <Image src={ITEMS[o.lastTumblingReward]?.icon||''} alt="" width={120} height={120} unoptimized className="h-28 w-28 object-contain"/>
       <p>{ITEMS[o.lastTumblingReward]?.name}. {TUMBLING_POUCHES.find(p=>p.id===o.lastTumblingReward)?.price} Sand Dollars if sold to Seaweed.</p>
      </div>}
      </>}
      </section>}
      {labSpot === 'walter' && walterStation === 'pouches' && <section className={card} aria-labelledby="stone-pouches-heading">
      <h5 id="stone-pouches-heading" className="font-semibold">Your Sealed Stone Pouches</h5>
      <p>Open a pouch to keep its individual stones, or leave it sealed to sell to Seaweed. Opening consumes the pouch.</p>
      {TUMBLING_POUCHES.map(pouch=><div key={pouch.id} className="rounded-lg border p-2">
        <p>{pouch.name}: {count(pouch.id)} sealed. Seaweed price: {pouch.price} Sand Dollars.</p>
        <button className={button} type="button" disabled={!count(pouch.id)} onClick={()=>act({type:'tumble-open',pouchId:pouch.id})}>Open {pouch.name}</button>
      </div>)}
      {o.lastOpenedPouch && <div className="rounded-xl border p-3"><h5 className="font-semibold">Last opened pouch</h5><p>{ITEMS[o.lastOpenedPouch.pouchId]?.name} contained {o.lastOpenedPouch.contents.length} stones:</p><ul className="grid grid-cols-2 gap-2">{Object.entries(o.lastOpenedPouch.contents.reduce((acc, id)=>({...acc,[id]:(acc[id]||0)+1}),{} as Record<string,number>)).map(([id,qty])=><li key={id} className="flex flex-col items-center rounded-lg border p-2"><Image src={ITEMS['tumbled-stone-'+id]?.icon||''} alt="" width={80} height={80} unoptimized className="h-20 w-20 object-contain"/><span>{TUMBLED_NAMES[id]||id} × {qty}</span></li>)}</ul></div>}
      <h5 className="font-semibold">Tumbled Stone Discoveries</h5>
      <p>{(o.tumbledStoneDiscovered||[]).length} of 8 stone varieties discovered.</p>
      <ul className="grid grid-cols-2 gap-2">{Object.entries(TUMBLED_NAMES).map(([id,name])=><li key={id} className="rounded-lg border p-2">{(o.tumbledStoneDiscovered||[]).includes(id)?<><Image src={ITEMS['tumbled-stone-'+id]?.icon||''} alt="" width={96} height={96} unoptimized className="h-20 w-20 object-contain"/><p>{name} — {count('tumbled-stone-'+id)} in inventory</p></>:<p>Undiscovered stone</p>}</li>)}</ul>
      <p>Possible results: Coastal Polished Pebble Pouch (65%, 8 Sand Dollars), Colorful Gemstone Pouch (25%, 15 Sand Dollars), Rare Shimmering Stone Pouch (10%, 25 Sand Dollars).</p>
      </section>}
      {area === 'caves' && labSpot === 'caves' && <section className={card}><h4 className="font-bold">The Benthic Pocket</h4>{state.blueprints.includes('map-underwater-crystal-cave') || count('map-underwater-crystal-cave') ? <p>Your treasure-chest cave map matches Waverly’s survey: the passage lies directly beneath the ship.</p> : <p>Waverly shares her survey of the caves beneath the ship. The treasure-chest cave map describes this same place.</p>}<label className="block">Choose a chamber<select className="block w-full rounded-lg border p-3" value={chamber} onChange={e => setChamber(Number(e.target.value))}><option value={1}>1 · The Luminous Arch</option><option value={2}>2 · The Siphon Trench</option><option value={3}>3 · The Abyssal Hearth</option></select></label><Art name={['arch','trench','hearth'][chamber-1]} alt={['Sunlight streams into an underwater cavern with pale mineral veins.','Cyan anemones glow along dark stone arches in the Siphon Trench.','Purple and blue crystals illuminate the deep Abyssal Hearth.'][chamber-1]} /><p>{['Basic diving gear required. Find Calcite and Rough Enhydro.','Weighted Belt & Deep Fins required. Find Sand-Included Quartz.','Fins, reserve tank, and UV torch required. Find Glowing Fluorite and the Tidal Heart.'][chamber-1]}</p><label className="flex items-center gap-3"><input type="checkbox" checked={uv} disabled={!count('uv-dive-torch')} onChange={e => setUv(e.target.checked)} />Switch on ultraviolet light {count('uv-dive-torch') ? '' : '(purchase torch first)'}</label>{uv && <p>The ultraviolet beam reveals vivid mineral fluorescence.</p>}<button type="button" className={button} onClick={() => act({type:'dive',chamber,uv})}>Explore Chamber and Collect a Specimen</button></section>}
      {area === 'cabinet' && labSpot === 'cabinet' && <section className={card}><Art name="cabinet" alt="A brass-trimmed specimen cabinet filled with colorful minerals in the research cabin." /><h4 className="font-bold">Waverly’s Specimen Cabinet · {o.cabinet.length}/5</h4>{SPECIMENS.map(id => <div key={id} className="flex flex-wrap items-center justify-between gap-2 border-b py-2"><p>{ITEMS[id].name} · {o.cabinet.includes(id) ? 'Displayed' : `${count(id)} in inventory`}</p><button type="button" className={button} disabled={o.cabinet.includes(id) || !count(id)} onClick={() => act({type:'display',item:id})}>{id === 'tidal-heart' ? 'Gift Tidal Heart' : `Display ${ITEMS[id].name}`}</button></div>)}{o.cabinet.includes('tidal-heart') && <><Art name="heart" alt="The clear Tidal Heart crystal holds ancient water beneath a shaft of light." /><p>The final shelf is open. Waverly traces the trapped water to a northern current.</p><button type="button" className={button} onClick={() => act({type:'expedition'})}>View Northern Expedition Farewell</button></>}{o.expedition && <p>Maeve’s horn bids farewell as Seaweed delivers woolens. The ship heads toward ice and aurora skies. The winter adventure is still to come; Shoreline remains open to explore.</p>}</section>}
    </>}
    {((kind === "dock" && dockSpot === 'counter') || (labSpot === "walter" && walterStation === "gear")) && <section className={card}><h4 className="font-bold">Seaweed’s Deep Dive Gear</h4><p>Permanent equipment, also available at Seaweed &amp; Salt.</p>{[['uv-dive-torch',25],['deep-fins',45],['reserve-tank',75]].map(([id,price]) => <button type="button" key={id} className={`${button} m-1`} disabled={!!count(String(id)) || state.sandDollars < Number(price)} onClick={() => buy(String(id))}>{ITEMS[id].name} · {count(String(id)) ? 'Owned' : `${price} Sand Dollars`}</button>)}</section>}
  </div></div>}
  </div>;
}
