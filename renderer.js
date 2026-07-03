// renderer.js — Canvas rendering: main view + population grid thumbnails

'use strict';

class Renderer {
    /**
     * @param {HTMLCanvasElement} mainCanvas   — large display canvas
     * @param {HTMLElement}       gridContainer — container for thumbnail canvases
     * @param {number}            displaySize   — main canvas pixel size
     */
    constructor(mainCanvas, gridContainer, displaySize = 480) {
        this.mainCanvas     = mainCanvas;
        this.mainCtx        = mainCanvas.getContext('2d');
        this.gridContainer  = gridContainer;
        this.gridCanvases   = [];
        this.displaySize    = displaySize;

        mainCanvas.width  = displaySize;
        mainCanvas.height = displaySize;
    }

    // ── Grid ──────────────────────────────────────────────────────────────

    /**
     * Build the thumbnail grid.  Call once after init or reset.
     * @param {number} count — number of individuals
     * @param {number} [thumbSize=80]
     */
    setupGrid(count, thumbSize = 80) {
        this.gridContainer.innerHTML = '';
        this.gridCanvases = [];

        for (let i = 0; i < count; i++) {
            const wrapper = document.createElement('div');
            wrapper.className = 'grid-cell';

            const canvas = document.createElement('canvas');
            canvas.width  = thumbSize;
            canvas.height = thumbSize;
            canvas.className = 'grid-canvas';

            const rank = document.createElement('span');
            rank.className = 'grid-rank';
            rank.textContent = `#${i + 1}`;

            const fit = document.createElement('span');
            fit.className = 'grid-fit';
            fit.textContent = '—';

            wrapper.appendChild(canvas);
            wrapper.appendChild(rank);
            wrapper.appendChild(fit);
            this.gridContainer.appendChild(wrapper);

            this.gridCanvases.push({ canvas, rank, fit });
        }
    }

    // ── Render ────────────────────────────────────────────────────────────

    /**
     * Render the best individual on the main canvas.
     * @param {Individual} individual
     * @param {string} [bg]
     */
    renderBest(individual, bg) {
        individual.render(this.mainCtx, this.displaySize, this.displaySize, bg);
    }

    /**
     * Render the full population into the grid thumbnails.
     * @param {Individual[]} population — sorted best-first
     * @param {string} [bg]
     */
    renderGrid(population, bg) {
        population.forEach((ind, i) => {
            if (i >= this.gridCanvases.length) return;
            const { canvas, rank, fit } = this.gridCanvases[i];
            const ctx = canvas.getContext('2d');
            ind.render(ctx, canvas.width, canvas.height, bg);
            rank.textContent = `#${i + 1}`;
            fit.textContent  = (ind.fitness * 100).toFixed(1) + '%';
        });
    }
}
