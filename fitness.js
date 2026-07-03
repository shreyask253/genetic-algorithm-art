// fitness.js — Fitness evaluation strategies

'use strict';

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Convert sRGB (0–255) to perceptual hue (0–360°) */
function rgbToHue(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    if (max === min) return 0;
    const d = max - min;
    let h;
    switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
    }
    return h * 360;
}

/** Saturation (HSL) for sRGB (0–255) */
function rgbToSaturation(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l   = (max + min) / 2;
    if (max === min) return 0;
    const d = max - min;
    return l > 0.5 ? d / (2 - max - min) : d / (max + min);
}

/** Circular angular distance between two hues (0–180°) */
function hueDist(h1, h2) {
    const d = Math.abs(h1 - h2);
    return Math.min(d, 360 - d);
}

// ─── Aesthetic Fitness ───────────────────────────────────────────────────────

/**
 * Score an individual based purely on visual aesthetics:
 *   30% color harmony  |  25% balance  |  20% coverage
 *   15% vibrancy       |  10% variety
 */
class AestheticFitness {
    evaluate(individual) {
        const s = individual.shapes;
        const score =
            this._colorHarmony(s) * 0.30 +
            this._visualBalance(s) * 0.25 +
            this._coverage(s)      * 0.20 +
            this._vibrancy(s)      * 0.15 +
            this._variety(s)       * 0.10;
        return Math.min(1, Math.max(0, score));
    }

    _colorHarmony(shapes) {
        const hues = shapes.map(s => rgbToHue(s.r, s.g, s.b));
        let total = 0, pairs = 0;
        for (let i = 0; i < hues.length; i++) {
            for (let j = i + 1; j < hues.length; j++) {
                const d = hueDist(hues[i], hues[j]);
                // Score based on classic colour relationship distances
                if      (d < 25)               total += 0.75; // analogous
                else if (d > 155 && d < 205)   total += 1.00; // complementary
                else if (d > 100 && d < 140)   total += 0.90; // triadic leg
                else if (d > 220 && d < 260)   total += 0.90; // triadic leg
                else if (d > 130 && d < 160)   total += 0.80; // split-complementary
                else if (d > 200 && d < 230)   total += 0.80;
                else                           total += 0.10;
                pairs++;
            }
        }
        return pairs ? total / pairs : 0;
    }

    _visualBalance(shapes) {
        let totalW = 0, cx = 0, cy = 0;
        for (const s of shapes) {
            const w = s.size * s.a;
            cx     += s.x * w;
            cy     += s.y * w;
            totalW += w;
        }
        if (!totalW) return 0;
        cx /= totalW; cy /= totalW;
        // Euclidean dist from center (0.5, 0.5), max possible ≈ 0.707
        const dist = Math.hypot(cx - 0.5, cy - 0.5);
        return Math.max(0, 1 - dist * 2.4);
    }

    _coverage(shapes) {
        // Estimate fractional coverage via sum of projected areas
        let cov = 0;
        for (const s of shapes) {
            cov += Math.PI * s.size * s.size * s.a;
        }
        cov = Math.min(1, cov * 2.5); // normalise
        // Bell-curve penalty: optimal ≈ 0.45
        return Math.max(0, 1 - Math.abs(cov - 0.45) * 2.2);
    }

    _vibrancy(shapes) {
        let total = 0;
        for (const s of shapes) total += rgbToSaturation(s.r, s.g, s.b);
        return total / shapes.length;
    }

    _variety(shapes) {
        const sizes = shapes.map(s => s.size);
        const mean  = sizes.reduce((a, b) => a + b, 0) / sizes.length;
        const std   = Math.sqrt(sizes.reduce((a, b) => a + (b - mean) ** 2, 0) / sizes.length);
        return Math.min(1, std * 8);
    }
}

// ─── Target Fitness ──────────────────────────────────────────────────────────

/**
 * Score by pixel-level similarity to a target image.
 * Uses a downscaled offscreen canvas (150×150) for speed.
 */
class TargetFitness {
    /**
     * @param {Uint8ClampedArray} targetPixels — from a 150×150 ImageData
     * @param {number} evalW — evaluation canvas width (150)
     * @param {number} evalH — evaluation canvas height (150)
     */
    constructor(targetPixels, evalW, evalH) {
        this.targetPixels = targetPixels;
        this.evalW = evalW;
        this.evalH = evalH;
        this._offscreen = new OffscreenCanvas(evalW, evalH);
        this._ctx       = this._offscreen.getContext('2d', { willReadFrequently: true });
    }

    evaluate(individual) {
        individual.render(this._ctx, this.evalW, this.evalH, '#000000');
        const pixels = this._ctx.getImageData(0, 0, this.evalW, this.evalH).data;
        const target = this.targetPixels;
        let diff = 0;
        // Compare R, G, B channels only (skip alpha for target)
        for (let i = 0; i < pixels.length; i += 4) {
            diff += Math.abs(pixels[i]   - target[i])   / 255;
            diff += Math.abs(pixels[i+1] - target[i+1]) / 255;
            diff += Math.abs(pixels[i+2] - target[i+2]) / 255;
        }
        const numChannels = (pixels.length / 4) * 3;
        return Math.max(0, 1 - diff / numChannels);
    }
}
