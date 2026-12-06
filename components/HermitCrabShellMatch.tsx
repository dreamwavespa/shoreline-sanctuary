"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useGame } from "@/lib/store";

const shells = {
  blue: { shape: "round", pattern: "striped", detail: "cream with blue stripes" },
  peach: { shape: "round", pattern: "solid", detail: "solid peach" },
  speckled: { shape: "tall spiral", pattern: "speckled", detail: "ivory with rust speckles" },
  teal: { shape: "tall spiral", pattern: "striped", detail: "ivory with teal stripes" },
} as const;

type Choice = { shell: keyof typeof shells; size: "small" | "medium" | "large" };

const rounds: { crab: string; portrait: string; request: string; choices: Choice[]; match: number }[] = [
  {
    crab: "Rescued hermit crab", portrait: "/images/Cove/Hermit_Crab.png",
    request: "Could you find me a small striped shell? I’m ready for something flashy!",
    choices: [{ shell: "peach", size: "small" }, { shell: "blue", size: "medium" }, { shell: "blue", size: "small" }],
    match: 2,
  },
  {
    crab: "Coral hermit crab", portrait: "/images/Cove/HermitMatch/coral.webp",
    request: "I’d love a medium, round shell in a solid color.",
    choices: [{ shell: "peach", size: "medium" }, { shell: "peach", size: "small" }, { shell: "blue", size: "medium" }],
    match: 0,
  },
  {
    crab: "Golden hermit crab", portrait: "/images/Cove/HermitMatch/gold.webp",
    request: "Can you find a large, striped shell with a tall spiral?",
    choices: [{ shell: "blue", size: "large" }, { shell: "teal", size: "large" }, { shell: "speckled", size: "large" }],
    match: 1,
  },
  {
    crab: "Rescued hermit crab", portrait: "/images/Cove/Hermit_Crab.png",
    request: "Could we try a medium, striped shell with a tall spiral this time?",
    choices: [{ shell: "blue", size: "medium" }, { shell: "teal", size: "small" }, { shell: "teal", size: "medium" }],
    match: 2,
  },
  {
    crab: "Coral hermit crab", portrait: "/images/Cove/HermitMatch/coral.webp",
    request: "I’d like a small, speckled shell with a tall spiral. The spots remind me of the Cove rocks!",
    choices: [{ shell: "speckled", size: "small" }, { shell: "teal", size: "small" }, { shell: "speckled", size: "medium" }],
    match: 0,
  },
  {
    crab: "Golden hermit crab", portrait: "/images/Cove/HermitMatch/gold.webp",
    request: "I’m looking for a large, round shell with stripes.",
    choices: [{ shell: "teal", size: "large" }, { shell: "blue", size: "large" }, { shell: "peach", size: "large" }],
    match: 1,
  },
];

const shellSizes = { small: 48, medium: 62, large: 76 };

export default function HermitCrabShellMatch({ onClose }: { onClose: () => void }) {
  const { recordBottleDiscovery } = useGame();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const clueRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const [roundIndex, setRoundIndex] = useState(0);
  const [matched, setMatched] = useState(false);
  const [feedback, setFeedback] = useState({ text: "", version: 0 });
  const round = rounds[roundIndex];
  const lastRound = roundIndex === rounds.length - 1;

  useEffect(() => {
    dialogRef.current?.showModal();
    clueRef.current?.focus();
  }, []);

  useEffect(() => {
    if (matched) nextRef.current?.focus();
    else clueRef.current?.focus();
  }, [matched, roundIndex]);

  function announce(text: string) {
    setFeedback(previous => ({ text, version: previous.version + 1 }));
  }

  function choose(choice: Choice, index: number) {
    if (matched) return;
    if (index === round.match) {
      recordBottleDiscovery("bottleHermitShellMatched");
      announce(lastRound ? "A perfect fit! You found a shell for every request." : "A perfect fit! The crab tucks into its shell, then peeks out and takes a few little steps.");
      setMatched(true);
      return;
    }

    const target = round.choices[round.match];
    if (choice.size !== target.size) {
      announce(`Could we try a ${target.size} shell?`);
    } else if (shells[choice.shell].pattern !== shells[target.shell].pattern) {
      announce(`Could we try a shell with a ${shells[target.shell].pattern} finish?`);
    } else {
      announce(`Could we try a ${shells[target.shell].shape} shell?`);
    }
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="hermit-match-title" onClose={onClose}
      className="max-h-[90dvh] w-[min(92vw,42rem)] overflow-y-auto rounded-2xl bg-amber-50 p-5 text-slate-950 shadow-xl backdrop:bg-slate-950/70">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="hermit-match-title" className="text-xl font-bold">Hermit Crab Shell Match</h2>
        <button type="button" className="min-h-11 rounded border border-teal-800 px-3" onClick={() => dialogRef.current?.close()}>Back to Cove</button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <Image src={round.portrait} alt="" width={100} height={100} unoptimized className="h-24 w-24 rounded-xl object-contain" />
        <div className="flex-1">
          <h3 ref={clueRef} tabIndex={-1} className="font-bold">{round.crab}<span className="sr-only">. Round {roundIndex + 1} of {rounds.length}. {round.request}</span></h3>
          <p aria-hidden="true">{round.request}</p>
          <button type="button" className="min-h-11 underline" onClick={() => announce(round.request)}>Repeat request</button>
        </div>
      </div>
      <ul aria-label="Shell choices" className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {round.choices.map((choice, index) => {
          const shell = shells[choice.shell];
          return (
            <li key={`${choice.size}-${choice.shell}`}>
              <button type="button" disabled={matched} onClick={() => choose(choice, index)}
                className={`flex h-full min-h-12 w-full items-center gap-3 rounded-xl border p-2 text-left focus-visible:outline focus-visible:outline-4 focus-visible:outline-teal-800 sm:flex-col sm:text-center ${matched && index === round.match ? "border-teal-800 bg-teal-100" : "border-amber-800 bg-white"}`}>
                <span aria-hidden="true" className="flex h-[76px] w-[116px] shrink-0 items-center justify-center">
                  <Image src={`/images/Cove/HermitMatch/${choice.shell}.webp`} alt="" width={shellSizes[choice.size]} height={shellSizes[choice.size]} unoptimized className="max-h-full object-contain" />
                </span>
                <span className="capitalize">{choice.size} {shell.shape} shell, {shell.detail}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div role="status" aria-atomic="true" className="mt-3 min-h-6"><span key={feedback.version}>{feedback.text}</span></div>
      {matched && <button ref={nextRef} type="button" className="mt-2 min-h-11 rounded-lg bg-teal-900 px-4 text-white"
        onClick={() => {
          setRoundIndex(lastRound ? 0 : roundIndex + 1);
          setMatched(false);
          announce("");
        }}>{lastRound ? "Play again" : "Meet the next crab"}</button>}
    </dialog>
  );
}
