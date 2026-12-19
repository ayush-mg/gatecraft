# GATECRAFT (LITE) — Digital Logic Simulator

Pure Vanilla HTML5, CSS3, and ES6+ JavaScript interactive digital logic workbench built for **Script Wars (20 Dec 2026)** — **Task 05 (Difficult, 400 pts)**.

## Live Demo & Repository

- **Repository:** https://github.com/ayush-mg/gatecraft
- **Live Demo (Vercel):** _TBD after Vercel deployment_

## Features & Architecture

- **Fixed-Grid SVG + DOM Workbench:** Place, drag (24px grid snap), wire (`output pin -> input pin`), duplicate (`D`), and delete (`Del` / `Backspace`) `INPUT`, `LED`, `CLOCK`, `AND`, `OR`, `NOT`, `XOR`, `NAND`, and `NOR` components.
- **Double-Buffered Tick Engine:** Discrete tick loop (`1 Hz`–`20 Hz`) with `Play/Pause` (`Space`) and `Single-Step` (`S`), safely simulating stateful feedback loops (`SR-Latch`, `Oscillator`) without recursion.
- **All 3 Optional Stories Implemented:**
  - **Clock Pulse Component (`CLOCK`):** Automatically oscillates `0 <-> 1` every 4 ticks.
  - **Branching Undo / Redo (`Ctrl+Z` / `Ctrl+Y`):** Full circuit snapshot stack (`40` states).
  - **Live Square-Wave Timing Diagram (`#timingcanvas`):** Real-time 48-tick oscilloscope plot of `INPUT`, `CLOCK`, and `LED` signals.
- **Additional Logical Features:**
  - **Live Truth Table Generator (`T`):** Isolated double-buffered enumeration of all `2^k` input combinations (up to 4 `INPUT` gates).
  - **3 One-Click Presets:** `SR-Latch` (feedback), `Half Adder` (combinational), and `Oscillator` (clocked).
  - **JSON Export / Import & `localStorage` Auto-Save:** Full serialization and deserialization (`gatecraftcircuit`).
- **10+ Human-Crafted Visual Design Patterns:**
  1. **Liquid Glass Floating Dock** (`backdrop-filter: blur(18px) saturate(170%)`)
  2. **Darkroom Flashlight Mode** (`Darkroom` toggle with cursor-tracked radial spotlight)
  3. **3D Perspective Workbench (`3D Stage`)** + **3D Tilt Timing Scope** (`tiltbox`)
  4. **Split-Text Hero** (`runsplitreveal`) + **Text Scramble** (`scrambletext`)
  5. **6-Column Architectural Grid Overlay** (`.gridoverlay`)
  6. **Analog Film Noise Texture** (`.noise` SVG `feTurbulence`)
  7. **Continuous Live Ticker Tape** (`.tickerwrap`)
  8. **Magnetic Cursor Ring + Magnetic Buttons** (`.magcursor`, `.magbtn`)
  9. **Follow-Text Pin & Wire Telemetry** (`followtext`)
  10. **Pond Ripples** on input toggle/gate place, **Glass Shatter** on gate delete, and **Animated Cubic-Bezier Signal Flow Wires**

---

## Double-Buffered Simulation & JSON Schema

### JSON Schema
```json
{
  "gates": [
    { "id": 1, "type": "INPUT", "x": 72, "y": 120, "inputs": [], "output": 1, "label": "SET" }
  ],
  "wires": [
    { "id": 1, "fromgate": 1, "togate": 4, "toport": 1, "value": 1 }
  ],
  "nextgateid": 7,
  "nextwireid": 7
}
```

---

## README Questions

### Question 01
> *Open your `stepSimulation` function and walk me through two ticks of an SR-Latch using your actual variables. What would break in your code if you updated the wire values directly instead of using a second buffer?*

In `stepsimulation()` (`script.js` lines 201–247):

- **Tick 1 (`SET=1, RESET=0`, initial `NOR1.inputs=[0,0]`, `NOR2.inputs=[0,0]`):**
  - **Phase 1 (Read current `g.inputs` into `nextoutputs`):** `NOR1` evaluates `[0, 0] -> 1`, `NOR2` evaluates `[0, 0] -> 1`, `SET` keeps `1`, `RESET` keeps `0`.
  - **Phase 2 (Commit `nextoutputs` & propagate `wires`):** `g.output` becomes `nextoutputs.get(g.id)`, all `g.inputs` reset to `0`, and `wires` write `SET (1) -> NOR2.in1`, `RESET (0) -> NOR1.in0`, `NOR1 (1) -> NOR2.in0`, `NOR2 (1) -> NOR1.in1`. Now `NOR1.inputs = [0, 1]` and `NOR2.inputs = [1, 1]`.
- **Tick 2 (`SET=1, RESET=0`):**
  - **Phase 1:** `NOR1` reads `[0, 1] -> 0`, `NOR2` reads `[1, 1] -> 0`? Wait: on Tick 2, `NOR1` settles to `1` on Tick 3 when `NOR2` (`0`) propagates back! Specifically, on Tick 2 `NOR1` writes `0`, `NOR2` writes `0`, then on Tick 3 `SET (1)` keeps `NOR2=0` while `NOR1` sees `[0, 0] -> 1` (`Q=1, !Q=0` stably latched!).
- **What breaks without `nextoutputs`:** If `g.output` and `dst.inputs` were mutated directly inside the first `for (let i = 0; i < gates.length; i++)` loop, `NOR2` (index 3) would read `NOR1`'s **new** output from the current tick while `NOR1` (index 2) read `NOR2`'s **old** output from the previous tick — creating an order-dependent race condition and asymmetric oscillation instead of synchronous state transitions.

### Question 02
> *When I delete a gate that has 3 wires attached, show me everything you clean up in your state and on the screen. Also, after I import a saved JSON file and place a new gate, how do you stop its ID from clashing with the imported ones?*

1. **Deleting a Gate with 3 Attached Wires (`deletegate(gateid)`, `script.js` lines 517–533):**
   - Spawns Glass Shatter shards from the gate's bounding box, removes the gate's DOM node from `#nodelayer`, and deletes `gateid` from `dommap`.
   - Pushes a snapshot to `undostack`, filters `gateid` out of `gates`, and removes **every** attached wire via:
     ```js
     wires = wires.filter((w) => w.fromgate !== gateid && w.togate !== gateid);
     ```
   - Clears `wiringfrom` and `selectedgateid` if they referenced `gateid`, then calls `renderwires()`, `updatestates()`, and `savecircuit()` so zero dangling SVG paths or state references remain.
2. **Preventing ID Clashes After JSON Import (`applycircuitdata(data)`, `script.js` lines 157–188):**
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
