"use client";

import { useState } from "react";

export default function OsmosisModel() {
    const [inside, setInside] = useState(5);
    const [outside, setOutside] = useState(5);
    const prediction = inside === outside ? "No net water movement is predicted." : inside > outside ? "Net water movement into the cell is predicted." : "Net water movement out of the cell is predicted.";

    return <section className="mt-12 rounded-[2rem] border border-cyan-500/20 bg-[#0b1c2d] p-6 sm:p-8" aria-labelledby="osmosis-model">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-300">Interactive simulation</p>
        <h2 id="osmosis-model" className="mt-3 text-3xl font-semibold text-white">Explore osmosis</h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300">This qualitative model compares relative solute concentrations on either side of an ideal semipermeable membrane. The units are illustrative, not experimental measurements.</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-semibold text-cyan-100">Inside concentration: {inside} relative units
                <input type="range" min="0" max="10" value={inside} onChange={(event) => setInside(Number(event.target.value))} className="mt-3 block w-full accent-cyan-400" />
            </label>
            <label className="text-sm font-semibold text-cyan-100">Outside concentration: {outside} relative units
                <input type="range" min="0" max="10" value={outside} onChange={(event) => setOutside(Number(event.target.value))} className="mt-3 block w-full accent-cyan-400" />
            </label>
        </div>
        <p role="status" className="mt-5 rounded-xl border border-cyan-400/25 bg-slate-950/50 p-4 font-semibold text-cyan-100">{prediction}</p>
        <p className="mt-4 text-sm leading-6 text-slate-300">The model assumes water can cross but the solute cannot, and ignores pressure, temperature, cell walls, and changing concentrations. It does not predict actual masses, rates, or measured results.</p>
    </section>;
}
