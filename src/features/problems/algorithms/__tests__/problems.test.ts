/// <reference types="node" />
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { catalog, catalogById } from '../../catalog';
import { problems } from '../index';
import type { Input } from '../model';

it('keeps 150 unique walkthroughs for free LeetCode problems', () => {
  expect(problems).toHaveLength(150);
  expect(problems.every(p => catalogById.get(p.id)?.premium === false)).toBe(true);
  expect(problems.every(p => p.examples.length >= 2)).toBe(true);
  expect(new Set(problems.map(p => p.id)).size).toBe(problems.length);
});

for (const p of problems) {
  describe(p.title, () => {
    for (const [i, { input, output }] of p.examples.entries()) {
      it(`explains example ${i + 1} and shows a working solution`, () => {
        const original = structuredClone(input);
        const { result, steps } = p.trace(input);
        expect(input).toEqual(original);
        expect(result).toEqual(output);
        expect(steps.length).toBeGreaterThan(0);
        for (const step of steps) {
          expect(p.code.split('\n')[step.line - 1]?.trim()).toBeTruthy();
          expect(step.chart || step.rows || step.matrix).toBeDefined();
        }
        // Only the static, checked-in teaching snippets run here, never editor input.
        const actual = runInNewContext(`(${p.code})(...args)`, { args: Object.values(input) }, { timeout: 500 });
        expect(actual).toEqual(output);
      });
    }
    it('rejects missing input', () => expect(() => p.trace({})).toThrow());
  });
}

function trace(id: number, input: Input) {
  return problems.find(p => p.id === id)!.trace(input);
}

it('captures the maximum pair and independent water snapshots', () => {
  const { steps } = trace(11, { height: [1,8,6,2,5,4,8,3,7] });
  expect(steps[0].stats.Area).toBe(8);
  expect(steps.at(-1)?.chart).toMatchObject({ left: 1, right: 8 });
  const rain = trace(42, { height: [3,0,3] });
  expect(rain.steps[0].chart?.water).toEqual([0,0,0]);
  expect(rain.steps.at(-1)?.chart?.water).toEqual([0,3,0]);
});

it('handles boundary cases and impossible searches', () => {
  expect(trace(1, { nums: [2,7], target: 4 }).result).toEqual([]);
  expect(trace(11, { height: [0,0] }).result).toBe(0);
  expect(trace(20, { s: '(' }).result).toBe(false);
  expect(trace(20, { s: ']' }).result).toBe(false);
  expect(trace(33, { nums: [3,1,2], target: 3 }).result).toBe(0);
  expect(trace(28, { text: 'aaaaab', pattern: 'aaab' }).result).toBe(2);
  expect(trace(76, { s: 'abaac', t: 'aac' }).result).toBe('aac');
  expect(trace(215, { nums: [1,2,3], k: 3 }).result).toBe(1);
  expect(trace(70, { n: 1 }).result).toBe(1);
  expect(trace(200, { grid: [[0,0]] }).result).toBe(0);
  expect(trace(207, { n: 2, prerequisites: [] }).result).toBe(true);
  expect(trace(322, { coins: [5], amount: 0 }).result).toBe(0);
  expect(trace(684, { edges: [[1,2],[3,1],[3,2]] }).result).toEqual([3,2]);
});

it('rejects malformed or oversized input before generating large traces', () => {
  expect(() => trace(11, { height: [0,-1] })).toThrow();
  expect(() => trace(1, { nums: [1,2], target: 0.1 })).toThrow();
  expect(() => trace(33, { nums: [2,1,3], target: 2 })).toThrow();
  expect(() => trace(56, { intervals: [[3,1]] })).toThrow();
  expect(() => trace(78, { nums: [1,1] })).toThrow();
  expect(() => trace(78, { nums: [1,2,3,4,5,6] })).toThrow();
  expect(() => trace(104, { tree: [1,null,2,4] })).toThrow();
  expect(() => trace(215, { nums: [1], k: 2 })).toThrow();
  expect(() => trace(200, { grid: [[1,0],[1]] })).toThrow();
  expect(() => trace(207, { n: 2, prerequisites: [[2,1]] })).toThrow();
});

it('links each walkthrough to exactly one valid catalog listing', () => {
  expect(catalog.length).toBe(4151);
  expect(catalogById.size).toBe(catalog.length);
  expect(new Set(catalog.map(p => p.slug)).size).toBe(catalog.length);
  expect(catalog.some(p => p.premium)).toBe(true);
  expect(catalog.every(p => /^[a-z0-9-]+$/.test(p.slug))).toBe(true);
  for (const p of problems) expect(catalogById.get(p.id)).toBeDefined();
});
