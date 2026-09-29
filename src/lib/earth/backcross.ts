/** Unlinked expectation. BCn has recurrent fraction 1 - 1/2^(n+1). F1 is n = 0. */
export function recurrentFraction(backcrosses: number): number {
  return 1 - 2 ** -(backcrosses + 1);
}

export const LOCI = 48;
const CROSSOVER = 0.1;

/** Stand-ins for named rice domestication genes. The real sweeps are about fifty. */
export const SYNDROME = ["sh4", "PROG1", "An-1", "qSW5", "Bh4", "Rc", "OsC1", "LABA1"] as const;

export type Genome = {
  maternal: number[];
  paternal: number[];
  backcrosses: number;
  selfs: number;
};

function zeros(): number[] {
  return Array.from({ length: LOCI }, () => 0);
}

function ones(): number[] {
  return Array.from({ length: LOCI }, () => 1);
}

export function founderCross(): Genome {
  return { maternal: zeros(), paternal: ones(), backcrosses: 0, selfs: 0 };
}

export function cultivated(): Genome {
  return { maternal: ones(), paternal: ones(), backcrosses: 0, selfs: 0 };
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gamete(genome: Genome, rand: () => number): number[] {
  const out: number[] = [];
  let side = rand() < 0.5 ? 0 : 1;
  for (let i = 0; i < LOCI; i++) {
    if (i > 0 && rand() < CROSSOVER) side = 1 - side;
    const homolog = side === 0 ? genome.maternal : genome.paternal;
    out.push(homolog[i] ?? 0);
  }
  return out;
}

function holdsMarker(genome: Genome): boolean {
  return genome.maternal[0] === 1 || genome.paternal[0] === 1;
}

function withMarker(make: () => Genome): Genome {
  for (let attempt = 0; attempt < 48; attempt++) {
    const child = make();
    if (holdsMarker(child)) return child;
  }
  return make();
}

function syndromeLoad(genome: Genome): number {
  let n = 0;
  for (let i = 0; i < SYNDROME.length; i++) {
    if ((genome.maternal[i] ?? 0) === 1 || (genome.paternal[i] ?? 0) === 1) n += 1;
  }
  return n;
}

/** One gamete from the preserved parent (all recurrent), one from this plant. */
export function backcross(genome: Genome, rand: () => number): Genome {
  return withMarker(() => ({
    maternal: zeros(),
    paternal: gamete(genome, rand),
    backcrosses: genome.backcrosses + 1,
    selfs: 0,
  }));
}

/** Two gametes from this plant. The marker is kept when it can be. */
export function selfCross(genome: Genome, rand: () => number): Genome {
  return withMarker(() => ({
    maternal: gamete(genome, rand),
    paternal: gamete(genome, rand),
    backcrosses: genome.backcrosses,
    selfs: genome.selfs + 1,
  }));
}

/** Cross back to the wild parent. Keep the child that dropped the most domestication loci. */
export function walkBack(genome: Genome, rand: () => number): Genome {
  let best: Genome | null = null;
  let bestScore = Infinity;
  for (let attempt = 0; attempt < 32; attempt++) {
    const child: Genome = {
      maternal: zeros(),
      paternal: gamete(genome, rand),
      backcrosses: genome.backcrosses + 1,
      selfs: 0,
    };
    const score = syndromeLoad(child) * 1000 + genomeStats(child).donorLoci;
    if (score < bestScore) {
      best = child;
      bestScore = score;
    }
  }
  return best ?? genome;
}

/** Selfing with no selection. A fixed allele stays fixed. */
export function selfPlain(genome: Genome, rand: () => number): Genome {
  return {
    maternal: gamete(genome, rand),
    paternal: gamete(genome, rand),
    backcrosses: genome.backcrosses,
    selfs: genome.selfs + 1,
  };
}

export function genomeStats(genome: Genome): {
  recurrent: number;
  heterozygous: number;
  donorLoci: number;
  marker: boolean;
  syndrome: number;
} {
  let recurrentAlleles = 0;
  let heterozygous = 0;
  let donorLoci = 0;
  for (let i = 0; i < LOCI; i++) {
    const a = genome.maternal[i] ?? 0;
    const b = genome.paternal[i] ?? 0;
    if (a === 0) recurrentAlleles += 1;
    if (b === 0) recurrentAlleles += 1;
    if (a !== b) heterozygous += 1;
    if (a === 1 || b === 1) donorLoci += 1;
  }
  return {
    recurrent: recurrentAlleles / (LOCI * 2),
    heterozygous,
    donorLoci,
    marker: holdsMarker(genome),
    syndrome: syndromeLoad(genome),
  };
}

export function generationName(genome: Genome): string {
  const cultivatedStart =
    genome.backcrosses === 0 &&
    genome.selfs === 0 &&
    genome.maternal.every((allele) => allele === 1) &&
    genome.paternal.every((allele) => allele === 1);
  if (cultivatedStart) return "Cultivated";
  if (genome.selfs > 0) return `BC${genome.backcrosses} · S${genome.selfs}`;
  if (genome.backcrosses === 0) return "F1";
  return `BC${genome.backcrosses}`;
}
