import type { ModernStar, J2000Coord } from '@/types';

const MANSION_TO_MODERN_RA: Record<string, number> = {
  '角': 13.264, '亢': 21.095, '氐': 28.088, '房': 36.894, '心': 44.881,
  '尾': 53.291, '箕': 62.098, '斗': 71.198, '牛': 80.687, '女': 90.267,
  '虚': 99.826, '危': 109.483, '室': 119.529, '壁': 129.791, '奎': 140.184,
  '娄': 150.345, '胃': 160.014, '昴': 169.616, '毕': 179.453, '觜': 188.611,
  '参': 197.564, '井': 207.215, '鬼': 216.768, '柳': 226.401, '星': 236.014,
  '张': 245.837, '翼': 255.620, '轸': 265.268,
};

const IAU_CONSTELLATIONS = [
  'Vir', 'Lib', 'Sco', 'Oph', 'Sgr', 'Cap', 'Aqr', 'Psc',
  'Ari', 'Tau', 'Gem', 'Cnc', 'Leo', 'CrB', 'Boo', 'Ser',
  'Her', 'Lyr', 'Cyg', 'Aql', 'CapAql', 'Pav', 'Ind', 'Tuc',
  'Gru', 'PsA', 'Scl', 'Cet',
];

const SPECTRAL_TYPES = ['O', 'B', 'A', 'F', 'G', 'K', 'M'];
const BAYER_LETTERS = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta', 'Eta', 'Theta'];

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export function generateModernCatalog(count: number = 600): ModernStar[] {
  const stars: ModernStar[] = [];

  for (let i = 0; i < count; i++) {
    const seed = i * 9973 + 1;
    const rand1 = pseudoRandom(seed);
    const rand2 = pseudoRandom(seed + 1);
    const rand3 = pseudoRandom(seed + 2);
    const rand4 = pseudoRandom(seed + 3);
    const rand5 = pseudoRandom(seed + 4);
    const rand6 = pseudoRandom(seed + 5);

    const ra = rand1 * 360;
    const dec = rand2 * 180 - 90;

    const j2000: J2000Coord = {
      ra: Math.round(ra * 10000) / 10000,
      dec: Math.round(dec * 10000) / 10000,
    };

    const magnitude = Math.round((rand3 * 7 - 1.5) * 100) / 100;
    const spectIdx = Math.min(Math.floor(rand4 * SPECTRAL_TYPES.length), SPECTRAL_TYPES.length - 1);
    const constIdx = Math.min(Math.floor(rand5 * IAU_CONSTELLATIONS.length), IAU_CONSTELLATIONS.length - 1);
    const bayerIdx = Math.min(Math.floor(rand6 * BAYER_LETTERS.length), BAYER_LETTERS.length - 1);

    const constellation = IAU_CONSTELLATIONS[constIdx];
    const bayerName = `${BAYER_LETTERS[bayerIdx]} ${constellation}`;

    stars.push({
      id: `modern-${i}`,
      hipId: 10000 + i,
      name: `HIP ${10000 + i}`,
      commonName: i < 28 ? null : null,
      j2000Coord: j2000,
      magnitude,
      spectralType: SPECTRAL_TYPES[spectIdx],
      bayerName,
      constellationIAU: constellation,
    });
  }

  return stars;
}

export const BUILT_IN_MODERN_STARS: ModernStar[] = (() => {
  const stars: ModernStar[] = [];
  const mansions = Object.keys(MANSION_TO_MODERN_RA);

  mansions.forEach((mansion, idx) => {
    const baseRA = MANSION_TO_MODERN_RA[mansion];

    for (let j = 0; j < 4; j++) {
      const seed = idx * 100 + j;
      const rand1 = pseudoRandom(seed);
      const rand2 = pseudoRandom(seed + 7);
      const rand3 = pseudoRandom(seed + 11);
      const rand4 = pseudoRandom(seed + 13);

      const raOffset = (rand1 - 0.5) * 8;
      const dec = (rand2 - 0.5) * 50;
      const magnitude = Math.round((rand3 * 4 + 0.5) * 100) / 100;
      const spectIdx = Math.min(Math.floor(rand4 * SPECTRAL_TYPES.length), SPECTRAL_TYPES.length - 1);

      const constIdx = Math.min(Math.floor((idx / 28) * 8) * 3 + j, IAU_CONSTELLATIONS.length - 1);
      const bayerIdx = Math.min(j, BAYER_LETTERS.length - 1);
      const constellation = IAU_CONSTELLATIONS[(idx + j) % IAU_CONSTELLATIONS.length];
      void constIdx;

      stars.push({
        id: `bm-${idx}-${j}`,
        hipId: 20000 + idx * 10 + j,
        name: `HIP ${20000 + idx * 10 + j}`,
        commonName: j === 0 ? `${mansion}宿标准星` : null,
        j2000Coord: {
          ra: Math.round((baseRA + raOffset) * 10000) / 10000,
          dec: Math.round(dec * 10000) / 10000,
        },
        magnitude,
        spectralType: SPECTRAL_TYPES[spectIdx],
        bayerName: `${BAYER_LETTERS[bayerIdx]} ${constellation}`,
        constellationIAU: constellation,
      });
    }
  });

  return stars;
})();
