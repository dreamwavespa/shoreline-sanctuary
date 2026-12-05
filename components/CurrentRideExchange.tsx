"use client";

import { useState } from "react";
import { CURRENT_RIDE_KEEPSAKE, CURRENT_RIDE_REWARDS } from "@/lib/current-ride-exchange";
import { useGame } from "@/lib/store";

export default function CurrentRideExchange() {
  const { state, tradeCurrentRideKeepsake } = useGame();
  const [message, setMessage] = useState("");
  const available = Math.max(0, (state.inventory[CURRENT_RIDE_KEEPSAKE] || 0) - 1);

  return (
    <section aria-label="Current Ride Exchange" className="space-y-2 rounded-xl bg-teal-50 p-3 text-left text-teal-950 ring-1 ring-teal-200">
      <h4 className="font-bold">Current Ride Exchange</h4>
      <p>Trade one spare keepsake for a reward of your choice. Your first keepsake is reserved for display in the Hut.</p>
      <p>Available to trade: {available}.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {CURRENT_RIDE_REWARDS.map(reward => (
          <button key={reward.id} type="button" aria-disabled={!available}
            className="min-h-11 rounded-lg bg-teal-800 px-3 py-2 font-semibold text-white aria-disabled:bg-slate-200 aria-disabled:text-slate-700"
            onClick={() => {
              if (tradeCurrentRideKeepsake(reward.id)) setMessage(reward.label + " received for one keepsake.");
            }}>Trade for {reward.label}</button>
        ))}
      </div>
      <p role="status" aria-atomic="true">{message}</p>
    </section>
  );
}
