# GATECRAFT (LITE) — Digital Logic Simulator

Pure Vanilla HTML5, CSS3, and ES6+ JavaScript interactive digital logic workbench built for **Script Wars (20 Dec 2026)** — **Task 05 (Difficult, 400 pts)**.

## Live Demo & Repository

- **Repository:** https://github.com/ayush-mg/gatecraft
- **Live Demo (Vercel):** https://gatecraft-seven.vercel.app/

## Screenshots

### 1. Zoomed Intro, IEEE Logic Symbols & Blank Canvas

![GateCraft Zoomed Intro](screenshot-intro.png)

### 2. SR-Latch Feedback Loop & Live Square-Wave Timing Diagram

![GateCraft SR-Latch and Timing Diagram](screenshot-srlatch.png)

### 3. Half Adder & Live Truth Table Generator

![GateCraft Half Adder and Truth Table](screenshot-truthtable.png)

## Features & Architecture

- **Fixed-Grid SVG + DOM Workbench:** Place, drag (24px grid snap), drag-wire or click-wire (`output pin -> input pin` with live rubber-band preview), duplicate (`D`), and select+delete (`Del` / `Backspace`) `INPUT`, `LED`, `CLOCK`, `AND`, `OR`, `NOT`, `XOR`, `NAND`, and `NOR` components or individual wires, cleanly removing all attached wires on gate deletion.
- **Double-Buffered Tick Engine:** Discrete tick loop (`1 Hz`–`20 Hz`) with `Play/Pause` (`Space`) and `Single-Step` (`S`), safely simulating stateful feedback loops (`SR-Latch`, `Oscillator`) without recursion.
- **All 3 Optional Stories Implemented:**
  - **Clock Pulse Component (`CLOCK`):** Automatically oscillates `0 <-> 1` every 4 ticks.
  - **Branching Undo / Redo (`Ctrl+Z` / `Ctrl+Y`):** Full circuit snapshot stack (`40` states).
  - **Live Square-Wave Timing Diagram (`#timingcanvas`):** Real-time 48-tick oscilloscope plot of `INPUT`, `CLOCK`, and `LED` signals.
- **Additional Logical Features:**
  - **Live Truth Table Generator (`T`):** Isolated double-buffered enumeration of all `2^k` input combinations (up to 4 `INPUT` gates).
  - **3 One-Click Presets:** `SR-Latch` (feedback), `Half Adder` (combinational), and `Oscillator` (clocked).
  - **JSON Export / Import & `localStorage` Auto-Save:** Full serialization and deserialization (`gatecraftcircuit`).
- **Visual Design Patterns (100% Distinct from Previous Challenges):**
  - **Warm Vellum & Copper Technical Notebook:** `#ece7da` / `#f7f4ec` drafting paper with deep graphite ink (`#1b1916`) and copper-vermilion (`#c84423`) for `HIGH (1)` — zero neon or dark AI glow.
  - **Real IEEE/ANSI SVG Logic Gate Symbols (`gatesymbolsvg`):** Crisp vector gate symbols (`AND`, `OR`, `NOT`, `XOR`, `NAND`, `NOR`, `CLOCK`, `INPUT`, `LED`) inside both palette buttons and placed nodes.
  - **Particle Scatter (`#scattercanvas`, `spawnscatter`):** Warm graphite/copper micro-particles burst outward on input toggles, gate placements, and deletions.
  - **Blueprint Reveal (`#unveilveil`):** Bold ink-and-copper veil sweep across the board on load, preset switch, import, or clear.
  - **Zoomed Intro (`#zoomintro` / `#zoomframe`):** Bold `GATECRAFT` intro frame that zooms into the circuit workbench as you scroll.
  - **Jelly Scroll (`#jellytarget`) & Page Road (`#roadfill`):** Scroll-velocity `skewY` spring distortion paired with a top progress rail.
  - **Flavor Spin (`#flavorspin`), Photo Tunnel (`.tunnelrings`), & Letter Portal (`#letterportal`):** Rotating preset dial, concentric depth rings, and staggered 3D character portal transitions.

---

## JSON Schema

```json
{
  "gates": [
    { "id": 1, "type": "INPUT", "x": 72, "y": 120, "inputs": [], "output": 1, "label": "SET" }
  ],
  "wires": [
    { "id": 1, "type": "wire", "fromgate": 1, "togate": 4, "toport": 1, "value": 1 }
  ],
  "nextgateid": 7,
  "nextwireid": 7
}
```

---

## README Questions

### Question 01
> *Open your `stepSimulation` function and walk me through two ticks of an SR-Latch using your actual variables. What would break in your code if you updated the wire values directly instead of using a second buffer?*

In `stepsimulation()` (`script.js` lines 259–305):

- **Tick 1 (`SET=1, RESET=0`, initial `NOR1.inputs=[0,0]`, `NOR2.inputs=[0,0]`):**
  - **Phase 1 (Read current `g.inputs` into `nextoutputs`):** `NOR1` evaluates `[0, 0] -> 1`, `NOR2` evaluates `[0, 0] -> 1`, `SET` keeps `1`, `RESET` keeps `0`.
  - **Phase 2 (Commit `nextoutputs` & propagate `wires`):** `g.output` becomes `nextoutputs.get(g.id)`, all `g.inputs` reset to `0`, and `wires` write `RESET (0) -> NOR1.in0`, `SET (1) -> NOR2.in1`, `NOR1 (1) -> NOR2.in0`, `NOR2 (1) -> NOR1.in1`. Now `NOR1.inputs = [0, 1]` and `NOR2.inputs = [1, 1]`.
- **Tick 2 (`SET=1, RESET=0`):**
  - **Phase 1:** `NOR1` reads `[0, 1] -> 0`, `NOR2` reads `[1, 1] -> 0`; on the subsequent tick `SET (1)` keeps `NOR2 = 0` while `NOR1` sees `[0, 0] -> 1`, latching `Q = 1, !Q = 0` stably.
- **What breaks without `nextoutputs`:** If `g.output` and `dst.inputs` were mutated directly inside the first `for (let i = 0; i < gates.length; i++)` loop, `NOR2` (index 3) would read `NOR1`'s **new** output from the current tick while `NOR1` (index 2) read `NOR2`'s **old** output from the previous tick — creating an order-dependent race condition and asymmetric oscillation instead of synchronous state transitions.

### Question 02
> *When I delete a gate that has 3 wires attached, show me everything you clean up in your state and on the screen. Also, after I import a saved JSON file and place a new gate, how do you stop its ID from clashing with the imported ones?*

1. **Deleting a Gate with 3 Attached Wires (`deletegate(gateid)`, `script.js` lines 572–589):**
   - Removes the gate's DOM node from `#nodelayer` and deletes `gateid` from `dommap`.
   - Pushes a snapshot to `undostack`, filters `gateid` out of `gates`, and removes **every** attached wire via:
     ```js
     wires = wires.filter((w) => w.fromgate !== gateid && w.togate !== gateid);
     ```
   - Clears `wiringfrom` and `selectedgateid` if they referenced `gateid`, then calls `renderwires()`, `updatestates()`, and `savecircuit()` so zero dangling SVG paths or state references remain.
2. **Preventing ID Clashes After JSON Import (`applycircuitdata(data)`, `script.js` lines 215–246):**
   - After loading `gates` and `wires` from JSON, `applycircuitdata` scans every imported gate ID (`maxg`) and wire ID (`maxw`) and sets:
     ```js
     nextgateid = Math.max(Number(data.nextgateid || 1), maxg + 1);
     nextwireid = Math.max(Number(data.nextwireid || 1), maxw + 1);
     ```
   - Any newly placed gate receives `nextgateid++` (`>= maxg + 1`), guaranteeing zero ID collisions.

---

## Run Locally

Open `index.html` directly in a browser, or serve the folder statically:

```bash
python -m http.server 4177
```
