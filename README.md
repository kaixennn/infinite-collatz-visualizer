# Infinite Collatz Visualizer

A real-time Collatz (3n + 1) sequence visualizer that animates the hailstone path and logs every step for both positive and negative integers.

## Overview
- Enter any integer (positive, negative, or zero).
- The app computes the Collatz sequence using BigInt for huge values.
- A canvas animation draws a zigzag path for each step while a sidebar lists the full sequence.

## How It Works
1. Input is parsed as BigInt so extremely large integers are supported.
2. Each step applies:
   - Even n: n / 2
   - Odd n: 3n + 1
3. Steps are stored with metadata for display (operation text, log10 magnitude, target X/Y).
4. The graph animates step-by-step on a canvas, with color indicating ascent (3n + 1) or descent (n / 2).
5. The sequence stops when:
   - n reaches 1 for positive values, or
   - the step limit is reached (default 1500) to avoid infinite cycles for some negatives.
6. The maximum magnitude and its log10 are tracked for the footer stats.

Notes:
- 0 is treated as a special case and returns a single step.
- Negative inputs can enter cycles (like -1 <-> -2); the limit prevents endless loops.

## Controls
- Submit: type a number and click GROW.
- Pan: click and drag on the canvas.
- Zoom: mouse wheel.
- Follow mode: Ctrl+E (Cmd+E on macOS) toggles camera tracking.
- Hover a node to see the exact operation and value.
- Copy any step from the right-hand list.

## Run Locally
1. Install dependencies:
   `npm install`
2. Start the dev server:
   `npm run dev`

## Project Structure
- `App.tsx`: UI shell and input handling.
- `services/collatz.ts`: sequence generation and math helpers.
- `components/GraphCanvas.tsx`: animated canvas renderer.
- `components/SequenceList.tsx`: step-by-step list and copy actions.

## Configuration
- Step limit is set in `App.tsx` when calling `calculateSequence(input, 1500)`.

## Tech Stack
- React + TypeScript
- Vite
- HTML Canvas
