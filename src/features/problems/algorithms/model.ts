export type Input = Record<string, unknown>;
export type Value = number | string;

export interface Row {
  label: string;
  values: Value[];
  active: number[];
  range?: [number, number];
}

export interface Step {
  line: number;
  title: string;
  description: string;
  stats: Record<string, Value>;
  rows?: Row[];
  matrix?: { values: Value[][]; at: [number, number] };
  chart?: { heights: number[]; left: number; right: number; water?: number[] };
}

export interface Problem {
  id: number;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
  prompt: string;
  examples: { input: Input; output: unknown; explanation?: string }[];
  constraints: string;
  hint: string;
  approach: string;
  time: string;
  space: string;
  cost: string;
  code: string;
  trace: (input: Input) => { steps: Step[]; result: unknown };
}

// Capture a snapshot before the next iteration mutates the working array.
export function row(label: string, values: Value[], active: number[] = [], range?: [number, number]): Row {
  return { label, values: [...values], active, range };
}

export function check(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

function valid(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

export function integer(value: unknown, min = -999, max = 999) {
  if (!valid(value, min, max)) throw new Error(`Enter an integer from ${min} to ${max}.`);
  return value;
}

export function numbers(value: unknown, min = -99, max = 99, size = 1, limit = 16): number[] {
  if (!Array.isArray(value) || value.length < size || value.length > limit || !value.every(n => valid(n, min, max))) {
    throw new Error(`Enter an array of ${size}–${limit} integers from ${min} to ${max}.`);
  }
  return [...value];
}

export function word(value: unknown, limit = 20) {
  if (typeof value !== 'string' || !/^[a-z]+$/.test(value) || value.length > limit) {
    throw new Error(`Enter 1–${limit} lowercase letters (a–z).`);
  }
  return value;
}

export function pairs(value: unknown, min: number, max: number) {
  if (!Array.isArray(value) || !value.length || value.length > 12) throw new Error('Enter 1–12 pairs of numbers.');
  return value.map(pair => numbers(pair, min, max, 2, 2));
}
