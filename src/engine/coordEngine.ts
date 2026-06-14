import type { AncientCoord, J2000Coord, PrecessionParams } from '@/types';

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

const MANSION_BASE_RA: Record<string, number> = {
  '角': 13.2640, '亢': 21.0950, '氐': 28.0880, '房': 36.8940, '心': 44.8810,
  '尾': 53.2910, '箕': 62.0980, '斗': 71.1980, '牛': 80.6870, '女': 90.2670,
  '虚': 99.8260, '危': 109.4830, '室': 119.5290, '壁': 129.7910, '奎': 140.1840,
  '娄': 150.3450, '胃': 160.0140, '昴': 169.6160, '毕': 179.4530, '觜': 188.6110,
  '参': 197.5640, '井': 207.2150, '鬼': 216.7680, '柳': 226.4010, '星': 236.0140,
  '张': 245.8370, '翼': 255.6200, '轸': 265.2680,
};

export function mansionToRightAscension(
  mansion: string,
  degree: number,
  fraction: number
): number {
  const baseRA = MANSION_BASE_RA[mansion] ?? 0;
  const totalDeg = degree + (fraction / 100);
  return (baseRA + totalDeg) % 360;
}

export function equatorialToCartesian(
  raDeg: number,
  decDeg: number,
  radius: number
): [number, number, number] {
  const ra = raDeg * DEG_TO_RAD;
  const dec = decDeg * DEG_TO_RAD;
  return [
    radius * Math.cos(dec) * Math.cos(ra),
    radius * Math.sin(dec),
    -radius * Math.cos(dec) * Math.sin(ra),
  ];
}

export function eclipticToEquatorial(
  lambdaDeg: number,
  betaDeg: number,
  obliquityDeg: number
): { ra: number; dec: number } {
  const lambda = lambdaDeg * DEG_TO_RAD;
  const beta = betaDeg * DEG_TO_RAD;
  const eps = obliquityDeg * DEG_TO_RAD;

  const sinLambda = Math.sin(lambda);
  const cosLambda = Math.cos(lambda);
  const sinBeta = Math.sin(beta);
  const cosBeta = Math.cos(beta);
  const sinEps = Math.sin(eps);
  const cosEps = Math.cos(eps);

  const sinAlpha = sinLambda * cosEps - (sinBeta / cosBeta) * sinEps;
  const cosAlpha = cosLambda;
  const ra = Math.atan2(sinAlpha, cosAlpha);

  const sinDelta = sinBeta * cosEps + cosBeta * sinEps * sinLambda;
  const dec = Math.asin(Math.max(-1, Math.min(1, sinDelta)));

  return {
    ra: ((ra * RAD_TO_DEG) % 360 + 360) % 360,
    dec: dec * RAD_TO_DEG,
  };
}

export function applyPrecession(
  raDeg: number,
  decDeg: number,
  params: PrecessionParams
): { ra: number; dec: number } {
  const T = (params.epochYear - 2000.0) / 100.0;

  const zeta = (2306.2181 * T + 0.30188 * T * T + 0.017998 * T * T * T) / 3600;
  const z = (2306.2181 * T + 1.09468 * T * T + 0.018203 * T * T * T) / 3600;
  const theta = (2004.3109 * T - 0.42665 * T * T - 0.041833 * T * T * T) / 3600;

  const zetaRad = zeta * DEG_TO_RAD;
  const zRad = z * DEG_TO_RAD;
  const thetaRad = theta * DEG_TO_RAD;

  const ra = raDeg * DEG_TO_RAD;
  const dec = decDeg * DEG_TO_RAD;

  const ra1 = ra + zetaRad;

  const sinDec = Math.sin(dec);
  const cosDec = Math.cos(dec);
  const cosTheta = Math.cos(thetaRad);
  const sinTheta = Math.sin(thetaRad);
  const cosRa1 = Math.cos(ra1);
  const sinRa1 = Math.sin(ra1);

  const A = cosDec * sinRa1;
  const B = cosTheta * cosDec * cosRa1 - sinTheta * sinDec;
  const C = sinTheta * cosDec * cosRa1 + cosTheta * sinDec;

  const raFinal = Math.atan2(A, B) + zRad;
  const decFinal = Math.asin(Math.max(-1, Math.min(1, C)));

  return {
    ra: ((raFinal * RAD_TO_DEG) % 360 + 360) % 360,
    dec: decFinal * RAD_TO_DEG,
  };
}

export function convertAncientToJ2000(
  coord: AncientCoord,
  params: PrecessionParams
): J2000Coord {
  let raDeg: number;
  let decDeg: number;

  if (coord.coordType === 'equatorial') {
    raDeg = mansionToRightAscension(coord.mansion, coord.degree, coord.fraction);
    decDeg = 0;
  } else {
    const lambdaDeg = mansionToRightAscension(coord.mansion, coord.degree, coord.fraction);
    const betaDeg = 0;
    const equatorial = eclipticToEquatorial(lambdaDeg, betaDeg, params.obliquity);
    raDeg = equatorial.ra;
    decDeg = equatorial.dec;
  }

  const precessed = applyPrecession(raDeg, decDeg, params);
  return {
    ra: Math.round(precessed.ra * 10000) / 10000,
    dec: Math.round(precessed.dec * 10000) / 10000,
  };
}

export function batchConvert(
  stars: Array<{ ancientCoord: AncientCoord }>,
  params: PrecessionParams
): J2000Coord[] {
  const results: J2000Coord[] = new Array(stars.length);
  for (let i = 0; i < stars.length; i++) {
    results[i] = convertAncientToJ2000(stars[i].ancientCoord, params);
  }
  return results;
}
