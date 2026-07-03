// chart.js — Real-time SVG fitness history chart

'use strict';

class FitnessChart {
    /**
     * @param {HTMLElement} container — sized element to draw into
     * @param {number} [maxPoints=300] — how many history points to show
     */
    constructor(container, maxPoints = 300) {
        this.container = container;
        this.maxPoints = maxPoints;
        this._svg      = null;
        this._bestLine = null;
        this._avgLine  = null;
        this._bestArea = null;
        this._grid     = null;
        this._init();
    }

    _init() {
        this.container.innerHTML = '';
        const ns  = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('width',  '100%');
        svg.setAttribute('height', '100%');
        svg.style.display = 'block';
        svg.style.overflow = 'visible';

        // ── Defs ──────────────────────────────────────────────────────────
        const defs = document.createElementNS(ns, 'defs');

        const bestGrad = this._makeLinearGrad(ns, 'bestAreaGrad',
            [{ o: '0%', c: '#8b5cf6', a: 0.35 },
             { o: '100%', c: '#8b5cf6', a: 0.0 }]);
        defs.appendChild(bestGrad);
        svg.appendChild(defs);

        // ── Grid lines ────────────────────────────────────────────────────
        this._grid = document.createElementNS(ns, 'g');
        this._grid.setAttribute('stroke', 'rgba(255,255,255,0.04)');
        this._grid.setAttribute('stroke-width', '1');
        for (let p = 0.25; p < 1; p += 0.25) {
            const line = document.createElementNS(ns, 'line');
            line.setAttribute('x1', '0%');
            line.setAttribute('x2', '100%');
            line.setAttribute('y1', `${(1 - p) * 100}%`);
            line.setAttribute('y2', `${(1 - p) * 100}%`);
            this._grid.appendChild(line);
        }
        svg.appendChild(this._grid);

        // ── Best fitness area (filled) ────────────────────────────────────
        this._bestArea = document.createElementNS(ns, 'path');
        this._bestArea.setAttribute('fill', 'url(#bestAreaGrad)');
        svg.appendChild(this._bestArea);

        // ── Average fitness line ──────────────────────────────────────────
        this._avgLine = document.createElementNS(ns, 'polyline');
        this._avgLine.setAttribute('fill', 'none');
        this._avgLine.setAttribute('stroke', '#06b6d4');
        this._avgLine.setAttribute('stroke-width', '1.5');
        this._avgLine.setAttribute('stroke-linejoin', 'round');
        this._avgLine.setAttribute('opacity', '0.55');
        svg.appendChild(this._avgLine);

        // ── Best fitness line ─────────────────────────────────────────────
        this._bestLine = document.createElementNS(ns, 'polyline');
        this._bestLine.setAttribute('fill', 'none');
        this._bestLine.setAttribute('stroke', '#8b5cf6');
        this._bestLine.setAttribute('stroke-width', '2');
        this._bestLine.setAttribute('stroke-linejoin', 'round');
        svg.appendChild(this._bestLine);

        this.container.appendChild(svg);
        this._svg = svg;
    }

    /**
     * Refresh the chart with the latest history data.
     * @param {Array<{gen:number, best:number, avg:number}>} history
     */
    update(history) {
        if (history.length < 2) return;

        const data = history.slice(-this.maxPoints);
        const W    = this.container.clientWidth  || 400;
        const H    = this.container.clientHeight || 80;
        const n    = data.length;
        const xS   = W / (n - 1);
        const yS   = H;

        const pts = (key) => data.map((d, i) =>
            `${(i * xS).toFixed(1)},${((1 - d[key]) * yS).toFixed(1)}`).join(' ');

        const bestPts = pts('best');
        const avgPts  = pts('avg');

        this._bestLine.setAttribute('points', bestPts);
        this._avgLine.setAttribute('points', avgPts);

        // Area path: top = best fitness curve, close along bottom
        const firstX = 0;
        const lastX  = ((n - 1) * xS).toFixed(1);
        this._bestArea.setAttribute('d',
            `M${firstX},${H} L${bestPts.replace(/,/g, ' L').replace(/ /g, ',')} L${lastX},${H} Z`
                .replace(/L(\d+\.\d+),(\d+\.\d+)/g, (_, x, y) => `L${x},${y}`)
        );
        // Simpler area path
        const areaD = `M${firstX},${H} ` +
            data.map((d, i) => `L${(i * xS).toFixed(1)},${((1 - d.best) * yS).toFixed(1)}`).join(' ') +
            ` L${lastX},${H} Z`;
        this._bestArea.setAttribute('d', areaD);
    }

    // ── Private helpers ───────────────────────────────────────────────────

    _makeLinearGrad(ns, id, stops) {
        const grad = document.createElementNS(ns, 'linearGradient');
        grad.setAttribute('id', id);
        grad.setAttribute('x1', '0'); grad.setAttribute('y1', '0');
        grad.setAttribute('x2', '0'); grad.setAttribute('y2', '1');
        for (const { o, c, a } of stops) {
            const stop = document.createElementNS(ns, 'stop');
            stop.setAttribute('offset', o);
            stop.setAttribute('stop-color', c);
            stop.setAttribute('stop-opacity', a);
            grad.appendChild(stop);
        }
        return grad;
    }
}
