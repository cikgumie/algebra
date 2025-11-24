import { BloomLevel, Question, RNG, GeneratorOptions } from '../types';

// --- RNG Factory ---
export function rngFactory(seed: string): RNG {
  let s = (seed && !isNaN(parseInt(seed, 10))) ? parseInt(seed, 10) : Math.floor(Math.random() * 1e9);
  if (!isFinite(s)) s = Date.now() % 2147483647;
  return () => {
    s = (s * 48271) % 2147483647;
    return s / 2147483647;
  };
}

// --- Helpers ---
function randInt(rng: RNG, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick<T>(arr: T[], rng: RNG): T {
  return arr[Math.floor(rng() * arr.length)];
}

function getVars(rng: RNG, count: number): string[] {
  const letters = "abmnpqrstuvwkyz".split(''); // removed x, o, l, i to avoid confusion
  // Shuffle
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return letters.slice(0, count);
}

// --- Question Generators ---

// 1. Basic Simplification (Form 1/2)
function genSimplify(rng: RNG): Question {
  const v = getVars(rng, 1)[0];
  const a = randInt(rng, 2, 9);
  const b = randInt(rng, 2, 9);
  const c = randInt(rng, 1, 5);
  
  return {
    id: crypto.randomUUID(),
    type: 'simplify',
    bloomLevel: BloomLevel.UNDERSTAND,
    q: `Permudahkan ungkapan: \\(${a}${v} + ${b} - ${c}${v} + ${a}\\)`,
    a: `\\(${a-c}${v} + ${b+a}\\)`,
    steps: [
      `Kumpulkan sebutan serupa: \\((${a} - ${c})${v}\\) dan \\(${b} + ${a}\\)`,
      `Jawapan: \\(${a-c}${v} + ${b+a}\\)`
    ]
  };
}

// 2. Change Subject - Linear Type (Form 2/3)
// Example: P = Qx + R, express x
function genSubjectLinear(rng: RNG): Question {
  const [Y, M, X, C] = getVars(rng, 4).map(s => s.toUpperCase() === 'X' ? 'x' : s.toUpperCase()); // Mix case
  const op = randInt(rng, 0, 1) === 1 ? '+' : '-';
  
  return {
    id: crypto.randomUUID(),
    type: 'subject_linear',
    bloomLevel: BloomLevel.ANALYZE,
    q: `Diberi \\(${Y} = ${M}${X} ${op} ${C}\\), ungkapkan \\(${X}\\) dalam sebutan \\(${Y}\\), \\(${M}\\) dan \\(${C}\\).`,
    a: `\\(${X} = \\frac{${Y} ${op === '+' ? '-' : '+'} ${C}}{${M}}\\)`,
    steps: [
      `Pindahkan \\(${C}\\) ke sebelah kiri: \\(${Y} ${op === '+' ? '-' : '+'} ${C} = ${M}${X}\\)`,
      `Bahagikan kedua-dua belah dengan \\(${M}\\): \\(\\frac{${Y} ${op === '+' ? '-' : '+'} ${C}}{${M}} = ${X}\\)`
    ]
  };
}

// 3. Change Subject - Fraction Type (Form 3)
// Example: 1/u + 1/v = 1/f, express f
function genSubjectFraction(rng: RNG): Question {
  const pattern = randInt(rng, 0, 1);
  
  if (pattern === 0) {
    // Type: y = a/x + b, express x
    const [y, a, x, b] = getVars(rng, 4);
    return {
      id: crypto.randomUUID(),
      type: 'subject_fraction_1',
      bloomLevel: BloomLevel.ANALYZE,
      q: `Ungkapkan \\(${x}\\) sebagai perkara rumus: \\(${y} = \\frac{${a}}{${x}} + ${b}\\)`,
      a: `\\(${x} = \\frac{${a}}{${y} - ${b}}\\)`,
      steps: [
        `Pindahkan \\(${b}\\): \\(${y} - ${b} = \\frac{${a}}{${x}}\\)`,
        `Darab silang (tukar kedudukan \\(${x}\\) dan \\(${y}-${b}\\)):`,
        `\\(${x} = \\frac{${a}}{${y} - ${b}}\\)`
      ]
    };
  } else {
    // Type: L = 1/2 t v^2 (no square for simplicity here, keeping it linear for now or simple multiply)
    // Let's do: p = (m + n) / k, express k
    const [p, m, n, k] = getVars(rng, 4);
    return {
      id: crypto.randomUUID(),
      type: 'subject_fraction_2',
      bloomLevel: BloomLevel.APPLY,
      q: `Ungkapkan \\(${k}\\): \\(${p} = \\frac{${m} + ${n}}{${k}}\\)`,
      a: `\\(${k} = \\frac{${m} + ${n}}{${p}}\\)`,
      steps: [
        `Darab \\(${k}\\) ke sebelah kiri: \\(${p}${k} = ${m} + ${n}\\)`,
        `Bahagikan dengan \\(${p}\\): \\(${k} = \\frac{${m} + ${n}}{${p}}\\)`
      ]
    };
  }
}

// 4. Solve Linear Fraction (Cross Multiply)
// (x + a) / b = (x + c) / d
function genSolveCross(rng: RNG): Question {
  const a = randInt(rng, 1, 5) * (randInt(rng,0,1)?1:-1);
  const c = randInt(rng, 1, 5) * (randInt(rng,0,1)?1:-1);
  const b = randInt(rng, 2, 5);
  let d = randInt(rng, 2, 6);
  while(d === b) d++; // ensure denominators distinct
  
  // Solver: d(x+a) = b(x+c) -> dx + da = bx + bc -> (d-b)x = bc - da -> x = (bc-da)/(d-b)
  const num = (b*c) - (d*a);
  const den = d - b;
  const ansNum = num / (den < 0 ? -1 : 1); // normalize sign
  const ansDen = Math.abs(den);
  
  const val = num/den;
  const isInt = Number.isInteger(val);

  const finalAns = isInt ? val.toString() : `\\frac{${num*(den<0?-1:1)}}{${Math.abs(den)}}`;

  return {
    id: crypto.randomUUID(),
    type: 'solve_cross',
    bloomLevel: BloomLevel.APPLY,
    q: `Selesaikan persamaan: \\(\\frac{x ${a>=0?'+':''} ${a}}{${b}} = \\frac{x ${c>=0?'+':''} ${c}}{${d}}\\).`,
    a: `\\(x = ${finalAns}\\)`,
    steps: [
      `Darab silang: \\(${d}(x ${a>=0?'+':''} ${a}) = ${b}(x ${c>=0?'+':''} ${c})\\)`,
      `Kembangkan: \\(${d}x ${d*a>=0?'+':''} ${d*a} = ${b}x ${b*c>=0?'+':''} ${b*c}\\)`,
      `Kumpulkan x: \\(${d}x - ${b}x = ${b*c} - ${d*a}\\)`,
      `\\(${d-b}x = ${num}\\)`,
      `\\(x = ${finalAns}\\)`
    ]
  };
}

// 5. Solve Inverse Variable
// 3/x + 2 = 5
function genSolveInverse(rng: RNG): Question {
  const num = randInt(rng, 2, 12);
  const constant = randInt(rng, 1, 9);
  const result = randInt(rng, constant + 1, constant + 5); // ensure positive diff
  const diff = result - constant;
  // Eq: num/x + constant = result -> num/x = diff -> x = num/diff
  
  const ansVal = num / diff;
  const ansStr = Number.isInteger(ansVal) ? ansVal.toString() : `\\frac{${num}}{${diff}}`;
  
  return {
    id: crypto.randomUUID(),
    type: 'solve_inverse',
    bloomLevel: BloomLevel.APPLY,
    q: `Selesaikan: \\(\\frac{${num}}{x} + ${constant} = ${result}\\)`,
    a: `\\(x = ${ansStr}\\)`,
    steps: [
      `Pindahkan ${constant}: \\(\\frac{${num}}{x} = ${result} - ${constant}\\)`,
      `\\(\\frac{${num}}{x} = ${diff}\\)`,
      `Tukar kedudukan: \\(x = \\frac{${num}}{${diff}}\\) ${Number.isInteger(ansVal) ? `= ${ansVal}` : ''}`
    ]
  };
}

// 6. Expansion (Double Brackets)
// (x + a)(x + b)
function genExpandDouble(rng: RNG): Question {
  const a = randInt(rng, 1, 9) * (randInt(rng,0,1)?1:-1);
  const b = randInt(rng, 1, 9) * (randInt(rng,0,1)?1:-1);
  const sum = a + b;
  const prod = a * b;
  
  const termMid = sum === 0 ? '' : (sum > 0 ? `+ ${sum}x` : `${sum}x`);
  const termEnd = prod > 0 ? `+ ${prod}` : `${prod}`;
  
  return {
    id: crypto.randomUUID(),
    type: 'expand_double',
    bloomLevel: BloomLevel.UNDERSTAND,
    q: `Kembangkan: \\((x ${a>=0?'+':''} ${a})(x ${b>=0?'+':''} ${b})\\)`,
    a: `\\(x^2 ${termMid} ${termEnd}\\)`,
    steps: [
      `Darab setiap sebutan: \\(x(x) + x(${b}) + ${a}(x) + ${a}(${b})\\)`,
      `\\(x^2 ${b>=0?'+':''}${b}x ${a>=0?'+':''}${a}x ${prod>=0?'+':''}${prod}\\)`,
      `Gabungkan sebutan x: \\(${b} + ${a} = ${sum}\\)`,
      `Jawapan: \\(x^2 ${termMid} ${termEnd}\\)`
    ]
  };
}

// 7. Factorization (Quadratic)
// Reverse of above
function genFactorQuad(rng: RNG): Question {
  const a = randInt(rng, 1, 6);
  const b = randInt(rng, 1, 6);
  // (x+a)(x+b) = x^2 + (a+b)x + ab
  const sum = a + b;
  const prod = a * b;
  
  return {
    id: crypto.randomUUID(),
    type: 'factor_quad',
    bloomLevel: BloomLevel.ANALYZE,
    q: `Faktorkan selengkapnya: \\(x^2 + ${sum}x + ${prod}\\)`,
    a: `\\((x + ${a})(x + ${b})\\)`,
    steps: [
      `Cari dua nombor yang hasil tambahnya ${sum} dan hasil darabnya ${prod}.`,
      `Nombor tersebut ialah ${a} dan ${b}.`,
      `Faktor: \\((x + ${a})(x + ${b})\\)`
    ]
  };
}

// 8. Simultaneous Eq (Improved)
function genSystem2(rng: RNG): Question {
  const x = randInt(rng, 1, 5);
  const y = randInt(rng, 1, 5);
  const a1 = randInt(rng, 2, 4);
  const b1 = randInt(rng, 1, 3);
  const c1 = a1 * x + b1 * y;
  
  // Equation 2 simplified: x - y = val or x + y = val
  const isPlus = randInt(rng, 0, 1);
  const c2 = isPlus ? x + y : x - y;
  const eq2 = isPlus ? `x + y = ${c2}` : `x - y = ${c2}`;
  
  return {
    id: crypto.randomUUID(),
    type: 'system_2',
    bloomLevel: BloomLevel.APPLY,
    q: `Selesaikan persamaan serentak:\n1) \\(${a1}x + ${b1}y = ${c1}\\)\n2) \\(${eq2}\\)`,
    a: `\\(x=${x}, y=${y}\\)`,
    steps: [
      `Dari persamaan 2: \\(x = ${c2} ${isPlus?'-':'+'} y\\)`,
      `Gantikan dalam persamaan 1: \\(${a1}(${c2} ${isPlus?'-':'+'} y) + ${b1}y = ${c1}\\)`,
      `Selesaikan untuk y, kemudian cari x.`
    ]
  };
}

// --- Main Generator Function ---
export function generateQuestions(options: GeneratorOptions): Question[] {
  const { level, count, seed } = options;
  const rng = rngFactory(seed);
  
  const pool: Record<string, Array<(r: RNG) => Question>> = {
    [BloomLevel.REMEMBER]: [genSimplify],
    [BloomLevel.UNDERSTAND]: [genExpandDouble, genSimplify],
    [BloomLevel.APPLY]: [genSolveCross, genSolveInverse, genSubjectFraction, genSystem2],
    [BloomLevel.ANALYZE]: [genSubjectLinear, genSubjectFraction, genFactorQuad],
    [BloomLevel.EVALUATE]: [genSubjectLinear, genSystem2], // Reuse for complexity
    [BloomLevel.CREATE]: [genSubjectLinear] // Placeholder
  };

  const allGenerators = Object.values(pool).flat();
  
  const result: Question[] = [];

  for (let i = 0; i < count; i++) {
    let choice;
    if (level === BloomLevel.ALL) {
      choice = pick(allGenerators, rng);
    } else {
      const specificPool = pool[level] || allGenerators;
      choice = pick(specificPool, rng);
    }
    result.push(choice(rng));
  }

  return result;
}
