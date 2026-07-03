// genetics.js — Genetic Algorithm engine

'use strict';

class GeneticAlgorithm {
    /**
     * @param {object} opts
     * @param {number} opts.populationSize
     * @param {number} opts.mutationRate   — per-gene mutation probability (0–1)
     * @param {number} opts.eliteCount     — top N individuals carried unchanged
     * @param {number} opts.tournamentK    — tournament selection pool size
     */
    constructor({ populationSize = 24, mutationRate = 0.05, eliteCount = 2, tournamentK = 5 } = {}) {
        this.populationSize = populationSize;
        this.mutationRate   = mutationRate;
        this.eliteCount     = eliteCount;
        this.tournamentK    = tournamentK;

        this.population     = [];
        this.generation     = 0;
        this.bestFitness    = 0;
        this.avgFitness     = 0;
        this.fitnessHistory = []; // [{gen, best, avg}]
    }

    // ── Lifecycle ──────────────────────────────────────────────────────────

    /** Seed population with random individuals and reset counters. */
    initialize() {
        this.population     = Array.from({ length: this.populationSize }, () => new Individual());
        this.generation     = 0;
        this.bestFitness    = 0;
        this.avgFitness     = 0;
        this.fitnessHistory = [];
    }

    /**
     * Evaluate all individuals and sort population by fitness (desc).
     * @param {AestheticFitness|TargetFitness} fitnessStrategy
     */
    evaluate(fitnessStrategy) {
        for (const ind of this.population) {
            ind.fitness = fitnessStrategy.evaluate(ind);
        }
        // Sort descending — best first
        this.population.sort((a, b) => b.fitness - a.fitness);

        this.bestFitness = this.population[0].fitness;
        this.avgFitness  = this.population.reduce((s, i) => s + i.fitness, 0) / this.populationSize;
        this.fitnessHistory.push({ gen: this.generation, best: this.bestFitness, avg: this.avgFitness });
    }

    /**
     * Produce the next generation via elitism + tournament selection + crossover + mutation.
     * Call evaluate() first so fitness values are up to date.
     */
    evolve() {
        const next = [];

        // ── 1. Elitism ────────────────────────────────────────────────────
        for (let i = 0; i < this.eliteCount && i < this.population.length; i++) {
            next.push(this.population[i].clone());
        }

        // ── 2. Crossover + Mutation ───────────────────────────────────────
        while (next.length < this.populationSize) {
            const p1    = this._tournamentSelect();
            const p2    = this._tournamentSelect();
            const child = this._uniformCrossover(p1, p2);
            next.push(this._mutate(child));
        }

        this.population = next;
        this.generation++;
    }

    // ── Accessors ──────────────────────────────────────────────────────────

    getBest() { return this.population[0]; }

    // ── Private ────────────────────────────────────────────────────────────

    /** Tournament selection — pick the fittest of k random candidates. */
    _tournamentSelect() {
        let best = null;
        for (let i = 0; i < this.tournamentK; i++) {
            const candidate = this.population[Math.floor(Math.random() * this.population.length)];
            if (!best || candidate.fitness > best.fitness) best = candidate;
        }
        return best;
    }

    /**
     * Uniform crossover — each shape gene is independently taken from p1 or p2.
     */
    _uniformCrossover(p1, p2) {
        const shapes = p1.shapes.map((s, i) =>
            Math.random() < 0.5 ? s.clone() : p2.shapes[i].clone()
        );
        return new Individual(shapes);
    }

    /** Apply per-gene mutation. */
    _mutate(individual) {
        return new Individual(individual.shapes.map(s => s.mutate(this.mutationRate)));
    }
}
