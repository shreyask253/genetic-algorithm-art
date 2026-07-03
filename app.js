// app.js — Application controller: wires everything together

'use strict';

// ─── Constants ───────────────────────────────────────────────────────────────

const DISPLAY_SIZE   = 480;  // px — main canvas
const EVAL_SIZE      = 150;  // px — target-mode comparison canvas
const POPULATION     = 24;
const DEFAULT_SPEED  = 5;    // generations per animation frame
const DEFAULT_RATE   = 0.05;

// ─── State ───────────────────────────────────────────────────────────────────

let ga, fitness, renderer, chart;
let isRunning  = false;
let animHandle = null;
let speed      = DEFAULT_SPEED;
let currentMode = 'aesthetic'; // 'aesthetic' | 'target'
let bgColor     = '#0a0a1a';
let frameCount  = 0;

// ─── DOM refs ─────────────────────────────────────────────────────────────────

const $ = id => document.getElementById(id);

const mainCanvas       = $('main-canvas');
const gridContainer    = $('population-grid');
const genCounter       = $('gen-counter');
const bestDisplay      = $('fitness-display');
const avgDisplay       = $('avg-fitness-display');
const fitnessBarFill   = $('fitness-bar-fill');
const statusText       = $('status-text');
const chartContainer   = $('chart-container');
const playBtn          = $('play-btn');
const resetBtn         = $('reset-btn');
const exportBtn        = $('export-btn');
const mutationSlider   = $('mutation-slider');
const mutationValue    = $('mutation-value');
const speedSlider      = $('speed-slider');
const speedValue       = $('speed-value');
const modeAesthetic    = $('mode-aesthetic');
const modeTarget       = $('mode-target');
const targetUpload     = $('target-upload');
const targetPreview    = $('target-preview');
const modeLabel        = $('mode-label');

// ─── Initialisation ───────────────────────────────────────────────────────────

function init() {
    // Stop any running loop
    stop();
    frameCount = 0;

    ga = new GeneticAlgorithm({
        populationSize: POPULATION,
        mutationRate:   parseFloat(mutationSlider.value),
        eliteCount:     2,
        tournamentK:    5,
    });
    ga.initialize();

    renderer = new Renderer(mainCanvas, gridContainer, DISPLAY_SIZE);
    renderer.setupGrid(POPULATION);

    chart = new FitnessChart(chartContainer, 350);

    if (currentMode === 'aesthetic') {
        fitness = new AestheticFitness();
        bgColor = '#0a0a1a';
    }
    // Target mode: fitness is set by loadTargetImage()

    ga.evaluate(fitness);
    renderer.renderBest(ga.getBest(), bgColor);
    renderer.renderGrid(ga.population, bgColor);
    updateStats();
    setStatus('Ready — click ▶ Play to evolve');
}

// ─── Animation loop ───────────────────────────────────────────────────────────

function loop() {
    if (!isRunning) return;

    // Run `speed` generations per frame
    for (let i = 0; i < speed; i++) {
        ga.evolve();
        ga.evaluate(fitness);
    }

    renderer.renderBest(ga.getBest(), bgColor);

    // Update grid every 3 frames to save GPU bandwidth
    frameCount++;
    if (frameCount % 3 === 0) {
        renderer.renderGrid(ga.population, bgColor);
    }

    chart.update(ga.fitnessHistory);
    updateStats();

    animHandle = requestAnimationFrame(loop);
}

function play() {
    if (isRunning) return;
    isRunning = true;
    playBtn.textContent = '⏸ Pause';
    playBtn.classList.add('active');
    setStatus('Evolving…');
    animHandle = requestAnimationFrame(loop);
}

function stop() {
    isRunning = false;
    if (animHandle) { cancelAnimationFrame(animHandle); animHandle = null; }
    playBtn.textContent = '▶ Play';
    playBtn.classList.remove('active');
}

// ─── UI helpers ───────────────────────────────────────────────────────────────

function updateStats() {
    genCounter.textContent  = ga.generation.toLocaleString();
    bestDisplay.textContent = (ga.bestFitness * 100).toFixed(1) + '%';
    avgDisplay.textContent  = (ga.avgFitness  * 100).toFixed(1) + '%';
    fitnessBarFill.style.width = (ga.bestFitness * 100).toFixed(2) + '%';
}

function setStatus(msg) { statusText.textContent = msg; }

// ─── Target image loading ─────────────────────────────────────────────────────

function loadTargetImage(file) {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
        // Draw into evaluation-size offscreen canvas
        const off = new OffscreenCanvas(EVAL_SIZE, EVAL_SIZE);
        const ctx = off.getContext('2d');
        ctx.drawImage(img, 0, 0, EVAL_SIZE, EVAL_SIZE);
        const imageData = ctx.getImageData(0, 0, EVAL_SIZE, EVAL_SIZE);

        fitness  = new TargetFitness(imageData.data, EVAL_SIZE, EVAL_SIZE);
        bgColor  = '#000000';

        // Show preview thumbnail
        targetPreview.src = url;
        targetPreview.style.display = 'block';

        currentMode = 'target';
        modeTarget.classList.add('active');
        modeAesthetic.classList.remove('active');
        modeLabel.textContent = '🖼️ Target Mode';

        init();
        URL.revokeObjectURL(url);
    };
    img.src = url;
}

// ─── Event listeners ──────────────────────────────────────────────────────────

playBtn.addEventListener('click', () => {
    if (isRunning) {
        stop();
        setStatus('Paused');
    } else {
        play();
    }
});

resetBtn.addEventListener('click', () => {
    stop();
    init();
});

exportBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = `genetic-art-gen${ga.generation}.png`;
    link.href     = mainCanvas.toDataURL('image/png');
    link.click();
});

mutationSlider.addEventListener('input', () => {
    const v = parseFloat(mutationSlider.value);
    mutationValue.textContent = (v * 100).toFixed(0) + '%';
    if (ga) ga.mutationRate = v;
});

speedSlider.addEventListener('input', () => {
    speed = parseInt(speedSlider.value, 10);
    speedValue.textContent = speed + 'x';
});

modeAesthetic.addEventListener('click', () => {
    if (currentMode === 'aesthetic') return;
    currentMode = 'aesthetic';
    fitness     = new AestheticFitness();
    bgColor     = '#0a0a1a';
    modeAesthetic.classList.add('active');
    modeTarget.classList.remove('active');
    modeLabel.textContent   = '🎨 Aesthetic Mode';
    targetPreview.style.display = 'none';
    stop();
    init();
});

modeTarget.addEventListener('click', () => {
    targetUpload.click();
});

targetUpload.addEventListener('change', e => {
    const file = e.target.files[0];
    if (file) loadTargetImage(file);
    targetUpload.value = ''; // allow same file re-selection
});

// ─── Boot ─────────────────────────────────────────────────────────────────────

window.addEventListener('load', () => {
    init();
});
