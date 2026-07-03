# 🧬 Genetic Algorithm Art

A browser-based generative art engine powered by a **Genetic Algorithm**. Watch evolution create abstract paintings in real-time — no server, no API keys, no installs required.

> Just open `index.html` in Chrome or Edge and hit **▶ Play**.

![Genetic Algorithm Art](https://img.shields.io/badge/Vanilla_JS-No_Dependencies-8b5cf6?style=flat-square) ![No API Key](https://img.shields.io/badge/API_Key-Not_Required-06b6d4?style=flat-square) ![Browser](https://img.shields.io/badge/Runs_In-Browser-10b981?style=flat-square)

---

## 🎬 How It Works

It mimics **natural selection**, but instead of animals evolving, *paintings* evolve.

```
Random Population → Evaluate Fitness → Select Best → Breed + Mutate → Repeat
```

1. **Population** — 24 paintings, each made of 32 colored geometric shapes
2. **Fitness** — Each painting scored on color harmony, balance, coverage & vibrancy
3. **Selection** — Fitter paintings more likely chosen as parents (tournament selection)
4. **Crossover** — Two parents swap shape genes to produce a child painting
5. **Mutation** — Random tweaks to position, color, size, rotation add variety
6. **Elitism** — Top 2 paintings always survive unchanged
7. **Repeat** — Runs thousands of generations, visibly improving over time

---

## 🖥️ Features

| Feature | Description |
|---|---|
| 🎨 **Aesthetic Mode** | Evolves toward beautiful abstract art using color harmony & composition metrics |
| 🖼️ **Target Mode** | Upload any image — algorithm recreates it using only geometric shapes |
| 📈 **Live Fitness Chart** | SVG chart showing best & average fitness climbing in real-time |
| 👥 **Population Grid** | All 24 individuals shown as live thumbnails — hover to zoom |
| 🎛️ **Mutation Slider** | High = wild exploration, Low = fine refinement |
| ⚡ **Speed Slider** | 1× to 20× — up to 20 generations per animation frame |
| 💾 **Export PNG** | Save your best evolved artwork at any time |

---

## 🚀 Getting Started

### Option 1 — Just open it
```
Double-click index.html in Chrome or Edge
```

### Option 2 — Local server (optional)
```bash
# Python
python -m http.server 8080

# Node.js
npx serve .
```
Then open `http://localhost:8080`

---

## 📁 Project Structure

```
genetic-art/
├── index.html      # App shell — layout and HTML structure
├── style.css       # Dark premium design system
├── genome.js       # Shape + Individual classes — genome encoding & rendering
├── fitness.js      # AestheticFitness + TargetFitness evaluators
├── genetics.js     # GeneticAlgorithm engine — selection, crossover, mutation
├── renderer.js     # Main canvas + population thumbnail grid
├── chart.js        # Real-time SVG fitness history chart
└── app.js          # App controller — animation loop & UI events
```

---

## 🧠 Concepts Demonstrated

| Concept | Implementation |
|---|---|
| Genetic Algorithm | `genetics.js` |
| Genome Encoding | Each painting = array of 32 shape genes |
| Fitness Function | Aesthetic metrics or pixel-by-pixel image comparison |
| Tournament Selection | Pick 5 random → keep fittest |
| Uniform Crossover | Each shape gene from parent 1 or 2 at random |
| Gaussian Mutation | Box-Muller transform for smooth gene perturbation |
| Elitism | Top 2 individuals always survive |
| Emergent Complexity | Simple rules → surprisingly beautiful results |

---

## 🛠️ Tech Stack

- **Vanilla JavaScript** (ES6+) — zero dependencies, zero frameworks
- **HTML5 Canvas API** — shape rendering
- **OffscreenCanvas** — fast target-image pixel comparison
- **SVG** — hand-built real-time fitness chart
- **CSS Variables** — dark premium design system
- **Google Fonts** — Outfit + JetBrains Mono

---

## 🌐 Browser Compatibility

Requires a modern browser with `OffscreenCanvas` support:
- ✅ Chrome 69+
- ✅ Edge 79+
- ✅ Firefox 105+
- ❌ Safari (OffscreenCanvas not fully supported)

---

## 📜 License

MIT — free to use, modify, and share.
