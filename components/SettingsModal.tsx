"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { useGame } from "@/lib/store";

function Slider({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  hint?: string;
}) {
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-semibold text-amber-900">{label}</span>
        <span className="text-xs text-amber-600">{Math.round(value * 100)}%</span>
      </div>
      <input
        aria-label={label}
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        onInput={(e) => onChange(parseFloat((e.target as HTMLInputElement).value))}
        className="w-full accent-teal-600"
        style={{
          touchAction: "pan-x",
          WebkitAppearance: "none",
          appearance: "none",
          height: 28,
          background: "transparent",
        }}
      />
      {hint && <p className="text-[11px] text-amber-600/80 mt-0.5">{hint}</p>}
    </div>
  );
}

function Tutorial() {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-amber-950">
      <h3 className="text-base font-bold">Start Here</h3>
      <ol className="list-decimal space-y-2 pl-5">
        <li>Open <strong>Beach</strong>. Activate a button named “Collect” followed by an item’s name to pick up that find.</li>
        <li>Open <strong>Bucket</strong>, then choose <strong>Open beach bucket</strong> to see your finds and check how full your bucket is.</li>
        <li>Keep beachcombing until the bucket fills. Visit <strong>Workshop</strong> to see what you need to repair the rowboat. Repairing it opens the <strong>Cove</strong>.</li>
        <li>Try <strong>Bottles</strong> for quests or visit a character on the Beach. You can return to this guide anytime.</li>
      </ol>
      <details className="rounded-xl border border-amber-300 px-3">
        <summary className="cursor-pointer py-3 font-bold">VoiceOver and keyboard controls</summary>
        <ul className="mb-3 list-disc space-y-2 pl-5">
          <li>On iPhone or iPad with VoiceOver, swipe right or left to move between named scene buttons. Double-tap to activate the button you hear. On Mac, use VoiceOver navigation and press VO-Space to activate.</li>
          <li>With a keyboard, use Tab and Shift+Tab to move between controls. Press Enter or Space to activate a button. Listen for names such as “Search the rocky tide pool.”</li>
          <li>Listen for status messages after a collection or when you try a locked area. Use an activity’s Back or Close button to return. Escape takes you back to Settings from this guide.</li>
        </ul>
      </details>
      <details className="rounded-xl border border-amber-300 px-3">
        <summary className="cursor-pointer py-3 font-bold">What items do</summary>
        <dl className="mb-3 space-y-2">
          <div><dt className="font-bold">Sand Dollars</dt><dd>Buy supplies at Seaweed and Salt. Check its Sell and Trade counter to earn more.</dd></div>
          <div><dt className="font-bold">Shells, Sea Glass, and Driftwood</dt><dd>Keep beach finds for crafting. Check the materials listed on individual Workshop recipes.</dd></div>
          <div><dt className="font-bold">Fabric Scraps</dt><dd>Check the Sewing Studio for projects such as pillows and plushies. Each project lists the materials it accepts.</dd></div>
          <div><dt className="font-bold">Shipwreck Artifacts</dt><dd>Take salvage to Kaiana’s restoration activity in the Cottage. Restored pieces can be offered to Barnaby.</dd></div>
        </dl>
        <details className="mb-3 rounded-lg bg-amber-100 px-3">
          <summary className="cursor-pointer py-3 font-semibold">Where to use special keys</summary>
          <dl className="space-y-2 pb-3">
            <div><dt className="font-bold">Golden Shell Key</dt><dd>Opens locked journals in the Lighthouse Library.</dd></div>
            <div><dt className="font-bold">Silver Snowflake Key</dt><dd>Opens winter treasure chests on the Beach.</dd></div>
            <div><dt className="font-bold">Antique Museum Key</dt><dd>Opens Barnaby’s Museum.</dd></div>
          </dl>
        </details>
      </details>
      <details className="rounded-xl border border-amber-300 px-3">
        <summary className="cursor-pointer py-3 font-bold">Craft, cook, and sew</summary>
        <p className="mb-3">Visit the Workshop for crafting, the Kitchen for the Cookbook, and the Sewing Studio for sewing projects. Open a recipe or project to see which ingredients or materials you still need.</p>
      </details>
      <details className="rounded-xl border border-amber-300 px-3">
        <summary className="cursor-pointer py-3 font-bold">Characters and discoveries</summary>
        <p className="mb-3">Activate a named character button to see their available activities, gifts, or trades. Open the Explorer’s Notebook from the header to revisit discoveries and check the Keys section.</p>
      </details>
      <details className="rounded-xl border border-amber-300 px-3">
        <summary className="cursor-pointer py-3 font-bold">Tides, night, and daily visits</summary>
        <p className="mb-3">Come back after dark for night-only beach finds. Check the tide forecast before looking for areas exposed at low tide. Daily activities such as the Cove’s wildlife check are worth revisiting. Seasonal activities and rewards appear at certain times of the year.</p>
      </details>
    </div>
  );
}

export default function SettingsModal({ onClose }: { onClose: () => void }) {
  const { state, setAudioSetting, resetProgress } = useGame();
  const { audio } = state;
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const tutorialTitleRef = useRef<HTMLHeadingElement>(null);
  const tutorialButtonRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);

  useLayoutEffect(() => {
    dialogRef.current?.scrollTo(0, 0);
    if (showTutorial) tutorialTitleRef.current?.focus();
    else tutorialButtonRef.current?.focus();
  }, [showTutorial]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="shoreline-settings-title"
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-2xl bg-[#fbf3e3] p-5 shadow-2xl backdrop:bg-black/40 sm:inset-y-0 sm:m-auto sm:max-w-lg sm:rounded-2xl"
      style={{ paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom))", touchAction: "pan-y" }}
      onCancel={(event) => {
        event.preventDefault();
        if (showTutorial) setShowTutorial(false);
        else onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 id="shoreline-settings-title" ref={tutorialTitleRef} tabIndex={-1} className="text-lg font-bold text-amber-900">
          {showTutorial ? "How to Play" : "Settings"}
        </h2>
        <button type="button" aria-label="Close settings" onClick={onClose} className="min-h-11 min-w-11 text-2xl text-amber-800">
          &times;
        </button>
      </div>

      {showTutorial ? (
        <>
          <button type="button" onClick={() => setShowTutorial(false)} className="mb-3 min-h-11 rounded-lg border border-amber-400 px-3 font-semibold text-amber-900">
            Back to Settings
          </button>
          <Tutorial />
        </>
      ) : (
        <>
          <button ref={tutorialButtonRef} type="button" onClick={() => setShowTutorial(true)} className="mb-5 min-h-11 w-full rounded-xl bg-teal-700 px-3 py-2 font-semibold text-white">
            How to Play
          </button>
          <h3 className="mb-3 text-sm font-semibold text-amber-900">Sound Settings</h3>
          <Slider
            label="Master Volume"
            value={audio.master}
            onChange={(v) => setAudioSetting("master", v)}
            hint="Sets the overall volume ceiling for music, ambience, and effects."
          />
          <Slider
            label="Ambience"
            value={audio.ambience}
            onChange={(v) => setAudioSetting("ambience", v)}
            hint="Natural wave wash & wind — keep this up and mute music for a pure beach simulator."
          />
          <Slider
            label="Music"
            value={audio.music}
            onChange={(v) => setAudioSetting("music", v)}
            hint="The adaptive instrumental score, synced to E Major across every zone."
          />

          <button
            type="button"
            onClick={() => setAudioSetting("musicMuted", !audio.musicMuted)}
            className={`w-full mt-2 py-3 rounded-xl font-semibold transition active:scale-[0.98] ${
              audio.musicMuted ? "bg-amber-200 text-amber-800" : "bg-teal-600 text-white"
            }`}
          >
            {audio.musicMuted ? "Music Muted — Tap to Unmute" : "Mute Music"}
          </button>
          <p className="text-[11px] text-amber-600/80 mt-2 mb-5">
            Muting fades the score out gently and leaves tactile collection sounds (glass clinks, shell clicks) untouched.
          </p>

          <div className="border-t border-amber-200 pt-4">
            <h3 className="text-sm font-semibold text-amber-900 mb-2">Progress</h3>
            <p className="text-[11px] text-amber-600/80 mb-3">
              Your game autosaves to this device after every action — nothing to do there. If you ever want a
              clean slate, you can wipe your save below.
            </p>
            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="w-full py-3 rounded-xl font-semibold text-red-700 bg-red-50 ring-1 ring-red-200 active:scale-[0.98]"
              >
                Reset Progress &amp; Start Over
              </button>
            ) : (
              <div className="rounded-xl bg-red-50 ring-1 ring-red-200 p-3">
                <p className="text-xs text-red-700 mb-2 font-semibold">
                  This permanently erases your inventory, quests, and crafted items. Are you sure?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="flex-1 py-2 rounded-lg font-semibold text-amber-800 bg-amber-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetProgress();
                      setConfirmingReset(false);
                      onClose();
                    }}
                    className="flex-1 py-2 rounded-lg font-semibold text-white bg-red-600"
                  >
                    Yes, Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
