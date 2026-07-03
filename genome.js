// genome.js — Shape genome: encoding, mutation, and rendering

'use strict';

const NUM_SHAPES = 32;
const SHAPE_TYPES = ['circle', 'ellipse', 'triangle', 'polygon'];

// ─── Utility ────────────────────────────────────────────────────────────────

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

/** Box-Muller Gaussian random number (mean=0, std=1) */
function gaussRand() {
    const u = 1 - Math.random();
    const v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function randInt(lo, hi) { return Math.floor(Math.random() * (hi - lo + 1)) + lo; }

// ─── Shape ──────────────────────────────────────────────────────────────────

class Shape {
    /**
     * @param {object} d - shape data
     */
    constructor(d) {
        this.type     = d.type;
        this.x        = d.x;        // 0–1 normalized canvas position
        this.y        = d.y;
        this.size     = d.size;     // 0–1 relative to canvas min dimension
        this.sx       = d.sx;       // x-scale for ellipse
        this.sy       = d.sy;       // y-scale for ellipse
        this.rotation = d.rotation; // radians
        this.sides    = d.sides;    // polygon sides: 3–8
        this.r        = d.r;        // 0–255
        this.g        = d.g;
        this.b        = d.b;
        this.a        = d.a;        // 0–1 opacity
    }

    static random() {
        return new Shape({
            type:     SHAPE_TYPES[randInt(0, SHAPE_TYPES.length - 1)],
            x:        Math.random(),
            y:        Math.random(),
            size:     Math.random() * 0.22 + 0.015,
            sx:       Math.random() * 1.6 + 0.4,
            sy:       Math.random() * 1.6 + 0.4,
            rotation: Math.random() * Math.PI * 2,
            sides:    randInt(3, 8),
            r:        randInt(0, 255),
            g:        randInt(0, 255),
            b:        randInt(0, 255),
            a:        Math.random() * 0.8 + 0.08,
        });
    }

    clone() { return new Shape({ ...this }); }

    /**
     * Return a mutated copy of this shape.
     * @param {number} rate - probability of mutating each gene (0–1)
     */
    mutate(rate) {
        // Occasionally do a full random reset for diversity
        if (Math.random() < rate * 0.08) return Shape.random();

        const s = this.clone();
        if (Math.random() < rate) s.x        = clamp(s.x        + gaussRand() * 0.12, 0, 1);
        if (Math.random() < rate) s.y        = clamp(s.y        + gaussRand() * 0.12, 0, 1);
        if (Math.random() < rate) s.size     = clamp(s.size     + gaussRand() * 0.04, 0.005, 0.45);
        if (Math.random() < rate) s.sx       = clamp(s.sx       + gaussRand() * 0.2,  0.2, 3.0);
        if (Math.random() < rate) s.sy       = clamp(s.sy       + gaussRand() * 0.2,  0.2, 3.0);
        if (Math.random() < rate) s.rotation = (s.rotation + gaussRand() * 0.4) % (Math.PI * 2);
        if (Math.random() < rate) s.r        = clamp(s.r        + gaussRand() * 25,   0, 255);
        if (Math.random() < rate) s.g        = clamp(s.g        + gaussRand() * 25,   0, 255);
        if (Math.random() < rate) s.b        = clamp(s.b        + gaussRand() * 25,   0, 255);
        if (Math.random() < rate) s.a        = clamp(s.a        + gaussRand() * 0.08, 0.04, 0.98);
        if (Math.random() < rate * 0.15) s.sides = randInt(3, 8);
        if (Math.random() < rate * 0.08) s.type = SHAPE_TYPES[randInt(0, SHAPE_TYPES.length - 1)];
        return s;
    }

    /**
     * Draw this shape onto a 2D canvas context.
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} w - canvas width
     * @param {number} h - canvas height
     */
    render(ctx, w, h) {
        const px  = this.x    * w;
        const py  = this.y    * h;
        const rad = this.size * Math.min(w, h);

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(this.rotation);
        ctx.fillStyle = `rgba(${this.r|0},${this.g|0},${this.b|0},${this.a.toFixed(3)})`;
        ctx.beginPath();

        switch (this.type) {
            case 'circle':
                ctx.arc(0, 0, rad, 0, Math.PI * 2);
                break;
            case 'ellipse':
                ctx.ellipse(0, 0, rad * this.sx, rad * this.sy, 0, 0, Math.PI * 2);
                break;
            case 'triangle':
                _drawRegularPolygon(ctx, 3, rad);
                break;
            case 'polygon':
                _drawRegularPolygon(ctx, this.sides, rad);
                break;
        }

        ctx.fill();
        ctx.restore();
    }
}

function _drawRegularPolygon(ctx, sides, radius) {
    ctx.moveTo(radius, 0);
    for (let i = 1; i <= sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    }
    ctx.closePath();
}

// ─── Individual ─────────────────────────────────────────────────────────────

class Individual {
    constructor(shapes) {
        this.shapes  = shapes || Array.from({ length: NUM_SHAPES }, () => Shape.random());
        this.fitness = 0;
    }

    clone() {
        return new Individual(this.shapes.map(s => s.clone()));
    }

    /**
     * Render onto a 2D canvas context.
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} w
     * @param {number} h
     * @param {string} [bg='#0a0a1a']
     */
    render(ctx, w, h, bg = '#0a0a1a') {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        for (const shape of this.shapes) {
            shape.render(ctx, w, h);
        }
    }
}
