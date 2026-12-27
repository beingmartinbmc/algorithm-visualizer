import { check, integer, numbers, row, word, type Problem, type Step } from './model';

export const pointers: Problem[] = [
  {
    id: 11, title: 'Container With Most Water', difficulty: 'Medium', tags: ['Array', 'Two Pointers', 'Greedy'],
    prompt: 'Each value in the array `height` represents a vertical line. The line at index `i` is `height[i]` units tall.\n\nFind two lines that, together with the x-axis, form a container that holds the most water.\n\nReturn the maximum amount of water the container can hold.',
    examples: [
      { input: { height: [5,8,6,2,5,3,8,4,7] }, output: 49, explanation: 'The lines at indices 1 and 8 are 7 units apart. The shorter line is 7 units tall, so the area is 7 × 7 = 49.' },
      { input: { height: [1,1] }, output: 1, explanation: 'There is only one pair of lines. Its width and height are both 1.' },
    ],
    constraints: '2–16 heights, each an integer from 0 to 99. The container must stay upright.',
    hint: 'Start with the widest pair. Which side limits the water level? Can keeping that side and reducing the width ever help?',
    approach: 'Start at opposite ends. The width is the distance between the pointers. The water level is the shorter of the two lines. Multiply them and keep the best area seen so far.\n\nMove the shorter line inward. Every other pair using that same line is narrower and cannot be any taller, so none could beat the area just measured. If both lines are equal, either can move.\n\nRepeat until the pointers meet. Each discarded pair was bounded by an area we already checked, so the best recorded area is optimal.',
    time: 'O(n)', space: 'O(1)', cost: 'Each move reduces the gap by one. Only two indices and a running maximum are needed.',
    code: `function maxArea(height) {
  let left = 0, right = height.length - 1;
  let best = 0;
  while (left < right) {
    const level = Math.min(height[left], height[right]);
    const area = level * (right - left);
    best = Math.max(best, area);
    if (height[left] <= height[right]) left++;
    else right--;
  }
  return best;
}`,
    trace({ height }) {
      const heights = numbers(height, 0, 99, 2);
      let left = 0, right = heights.length - 1, best = 0;
      let pair = [left, right];
      const steps: Step[] = [];
      while (left < right) {
        const width = right - left;
        const level = Math.min(heights[left], heights[right]);
        const area = level * width;
        if (area > best) pair = [left, right];
        best = Math.max(area, best);
        const chart = { heights, left, right };
        const stats = { Left: left, Right: right, Width: width, Area: area, 'Max area': best };
        steps.push({ line: 7, title: steps.length ? 'Calculate the area' : 'Start with the widest container',
          description: `The shorter line limits the water level to ${level}. With a width of ${width}, the area is ${width} × ${level} = ${area}.`,
          chart, stats });
        const moveLeft = heights[left] <= heights[right];
        steps.push({ line: moveLeft ? 8 : 9, title: `Move the ${moveLeft ? 'left' : 'right'} pointer`,
          description: heights[left] === heights[right] ? 'The lines are equally tall. Keeping either one would limit a narrower container to the same height. Move left inward.' :
            `Keeping the shorter line at index ${moveLeft ? left : right} would only shrink the width. Discard it to look for a taller boundary.`,
          chart, stats });
        if (moveLeft) left++;
        else right--;
      }
      const [l, r] = pair;
      steps.push({ line: 11, title: 'Maximum area found', description: `The pointers have met. The best pair was at indices ${l} and ${r}, holding ${best} units of water.`,
        chart: { heights, left: l, right: r }, stats: { Left: l, Right: r, Width: r - l, Area: best, 'Max area': best } });
      return { steps, result: best };
    },
  },
  {
    id: 42, title: 'Trapping Rain Water', difficulty: 'Hard', tags: ['Two Pointers', 'Array'],
    prompt: 'Each bar in `height` is one unit wide. After it rains, how many units of water can collect in the gaps between bars?',
    examples: [{ input: { height: [0,1,0,2,1,0,1,3,2,1,2,1] }, output: 6 }, { input: { height: [4,2,0,3,2,5] }, output: 9 }],
    constraints: '1–16 heights from 0 to 99.',
    hint: 'The lower of the highest walls on either side sets the water level.',
    approach: 'Track the highest wall seen from each end. Process the side with the lower maximum. A wall at least that high already exists on the opposite side, so no unseen bar can change the answer at this position. Add the depth and move inward.',
    time: 'O(n)', space: 'O(1)', cost: 'Each bar contributes once. The displayed water depths are only needed for the animation.',
    code: `function trap(height) {
  let l = 0, r = height.length - 1;
  let a = 0, b = 0, total = 0;
  while (l <= r) {
    a = Math.max(a, height[l]);
    b = Math.max(b, height[r]);
    if (a <= b) total += a - height[l++];
    else total += b - height[r--];
  }
  return total;
}`,
    trace({ height }) {
      const heights = numbers(height, 0);
      const water = heights.map(() => 0);
      let l = 0, r = heights.length - 1, a = 0, b = 0, total = 0;
      const steps: Step[] = [];
      while (l <= r) {
        a = Math.max(a, heights[l]);
        b = Math.max(b, heights[r]);
        const i = a <= b ? l : r;
        water[i] = Math.min(a, b) - heights[i];
        total += water[i];
        steps.push({ line: a <= b ? 7 : 8, title: `Measure depth at index ${i}`,
          description: `The lower wall is ${Math.min(a, b)} units tall. Subtract the bar height ${heights[i]} to add ${water[i]} units.`,
          chart: { heights, left: l, right: r, water: [...water] }, stats: { 'Left max': a, 'Right max': b, Depth: water[i], Total: total } });
        if (a <= b) l++;
        else r--;
      }
      return { steps, result: total };
    },
  },
  {
    id: 15, title: '3Sum', difficulty: 'Medium', tags: ['Two Pointers', 'Sorting'],
    prompt: 'Find all unique triples of values from distinct positions in `nums` whose sum is zero. Return each triple in ascending order.',
    examples: [{ input: { nums: [-1,0,1,2,-1,-4] }, output: [[-1,-1,2],[-1,0,1]] }, { input: { nums: [0,0,0,0] }, output: [[0,0,0]] }],
    constraints: '3–12 integers from −99 to 99.',
    hint: 'Sort the numbers and fix the first member. What sum do the two remaining numbers need?',
    approach: 'Skip repeated first values. Sweep the remaining sorted suffix with two pointers. If the sum is negative, the smallest value cannot work with any smaller partner. Discard it. If positive, discard the largest. After a hit, skip equal left values to avoid duplicate triples.',
    time: 'O(n²)', space: 'O(n)', cost: 'There is one linear sweep per first value. Sorting a copy needs linear storage, excluding results.',
    code: `function threeSum(nums) {
  const a = [...nums].sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < a.length - 2; i++) {
    if (i && a[i] === a[i-1]) continue;
    let l = i + 1, r = a.length - 1;
    while (l < r) {
      const s = a[i] + a[l] + a[r];
      if (s < 0) l++;
      else if (s > 0) r--;
      else {
        out.push([a[i], a[l], a[r]]);
        do { l++; } while (l < r && a[l] === a[l-1]);
        r--;
      }
    }
  }
  return out;
}`,
    trace({ nums }) {
      const a = numbers(nums, -99, 99, 3, 12).sort((x, y) => x - y);
      const result: number[][] = [], steps: Step[] = [];
      for (let i = 0; i < a.length - 2; i++) {
        if (i && a[i] === a[i - 1]) continue;
        let l = i + 1, r = a.length - 1;
        while (l < r) {
          const sum = a[i] + a[l] + a[r];
          if (!sum) result.push([a[i], a[l], a[r]]);
          steps.push({ line: sum < 0 ? 9 : sum > 0 ? 10 : 12, title: sum ? 'Adjust the pair' : 'Record a triple',
            description: `${a[i]} + ${a[l]} + ${a[r]} = ${sum}. ${sum < 0 ? 'Move left up to increase the sum.' : sum > 0 ? 'Move right down to decrease the sum.' : 'Save this match and skip duplicates.'}`,
            stats: { Fixed: i, Left: l, Right: r, Sum: sum }, rows: [row('Sorted numbers', a, [i, l, r]), row('Triples', result.map(t => t.join(', ')))] });
          if (sum < 0) l++;
          else if (sum > 0) r--;
          else {
            do { l++; } while (l < r && a[l] === a[l - 1]);
            r--;
          }
        }
      }
      return { steps, result };
    },
  },
  {
    id: 3, title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', tags: ['Sliding Window', 'Hash Table', 'String'],
    prompt: 'Find the length of the longest contiguous part of `s` in which every character occurs just once.',
    examples: [{ input: { s: 'abcabcbb' }, output: 3, explanation: 'The first three characters form “abc”.' }, { input: { s: 'abba' }, output: 2 }],
    constraints: '1–20 lowercase English letters.',
    hint: 'Remember where you last saw each letter. Never move the start of the window backward.',
    approach: 'Extend the window one character at a time. If that character already appears inside the window, jump just past its last occurrence. This removes the only possible duplicate and leaves the longest valid suffix.',
    time: 'O(n)', space: 'O(k)', cost: 'One pass and one last position for each of k distinct characters.',
    code: `function longestSubstring(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let i = 0; i < s.length; i++) {
    left = Math.max(left, (last.get(s[i]) ?? -1) + 1);
    last.set(s[i], i);
    best = Math.max(best, i - left + 1);
  }
  return best;
}`,
    trace({ s }) {
      const text = word(s), last = new Map<string, number>(), steps: Step[] = [];
      let left = 0, best = 0;
      for (let i = 0; i < text.length; i++) {
        const c = text[i], prev = last.get(c) ?? -1, repeat = prev >= left;
        left = Math.max(left, prev + 1);
        last.set(c, i);
        best = Math.max(best, i - left + 1);
        steps.push({ line: 7, title: repeat ? 'Remove a duplicate' : 'Extend the window',
          description: `${repeat ? `“${c}” appeared at ${prev}. Skip past it.` : `Add “${c}” to the window.`} The valid substring is “${text.slice(left, i + 1)}”.`,
          stats: { Left: left, Right: i, Length: i - left + 1, Best: best },
          rows: [row('Window', [...text], [left, i], [left, i]), row('Last position', [...last].map(([key, pos]) => key + ' → ' + pos))] });
      }
      return { steps, result: best };
    },
  },
  {
    id: 209, title: 'Minimum Size Subarray Sum', difficulty: 'Medium', tags: ['Sliding Window', 'Array'],
    prompt: 'Find the shortest contiguous subarray of positive numbers with sum at least `target`. Return 0 if none exists.',
    examples: [{ input: { nums: [2,3,1,2,4,3], target: 7 }, output: 2 }, { input: { nums: [1,2,3], target: 8 }, output: 0 }],
    constraints: '1–16 integers from 1 to 99. Target from 1 to 999.',
    hint: 'Once the sum reaches the target, how far can you shrink from the left?',
    approach: 'Grow the right edge until the sum qualifies. Record its length, then repeatedly remove the leftmost value while the sum still qualifies. Positivity ensures shrinking always lowers the sum and growing always raises it.',
    time: 'O(n)', space: 'O(1)', cost: 'Both indices move forward at most n times and the sum updates in constant time.',
    code: `function minLength(nums, target) {
  let left = 0, sum = 0, best = Infinity;
  for (let r = 0; r < nums.length; r++) {
    sum += nums[r];
    while (sum >= target) {
      best = Math.min(best, r - left + 1);
      sum -= nums[left++];
    }
  }
  return best === Infinity ? 0 : best;
}`,
    trace({ nums, target }) {
      const a = numbers(nums, 1), t = integer(target, 1), steps: Step[] = [];
      let left = 0, sum = 0, best = Infinity;
      for (let r = 0; r < a.length; r++) {
        sum += a[r];
        while (left <= r) {
          const ok = sum >= t;
          if (ok) best = Math.min(best, r - left + 1);
          steps.push({ line: ok ? 6 : 5, title: ok ? 'Shrink the window' : 'Look for more values',
            description: ok ? `${sum} reaches ${t}. Record this length, then remove ${a[left]}.` : `${sum} is below ${t}. Only a longer window could qualify.`,
            stats: { Left: left, Right: r, Sum: sum, Best: best === Infinity ? '–' : best },
            rows: [row('Window', a, [left, r], [left, r])] });
          if (!ok) break;
          sum -= a[left++];
        }
      }
      return { steps, result: best === Infinity ? 0 : best };
    },
  },
  {
    id: 33, title: 'Search in Rotated Sorted Array', difficulty: 'Medium', tags: ['Binary Search', 'Array'],
    prompt: 'A strictly increasing array was rotated by an unknown number of positions. Find the index of `target` in `nums`, or return −1 if absent.',
    examples: [{ input: { nums: [4,5,6,7,0,1,2], target: 0 }, output: 4 }, { input: { nums: [3,1], target: 2 }, output: -1 }],
    constraints: '1–16 distinct integers from −99 to 99 in rotated ascending order. Target from −999 to 999.',
    hint: 'At least one half of the range is always sorted.',
    approach: 'Compare the left endpoint with the midpoint to locate a sorted half. Its endpoints tell us exactly whether the target could lie inside. Keep that half if it could, otherwise search the other half. Exclude the midpoint after checking it.',
    time: 'O(log n)', space: 'O(1)', cost: 'Each comparison discards at least half the remaining range. Only indices are stored.',
    code: `function search(nums, target) {
  let l = 0, r = nums.length - 1;
  while (l <= r) {
    const m = Math.floor((l + r) / 2);
    if (nums[m] === target) return m;
    const goLeft = nums[l] <= nums[m]
      ? nums[l] <= target && target < nums[m]
      : !(nums[m] < target && target <= nums[r]);
    if (goLeft) r = m - 1;
    else l = m + 1;
  }
  return -1;
}`,
    trace({ nums, target }) {
      const a = numbers(nums), t = integer(target), steps: Step[] = [];
      check(new Set(a).size === a.length && a.filter((n, i) => n > a[(i + 1) % a.length]).length <= 1, 'Use a rotation of a strictly increasing array.');
      let l = 0, r = a.length - 1;
      while (l <= r) {
        const m = Math.floor((l + r) / 2);
        const sortedLeft = a[l] <= a[m], hit = a[m] === t;
        const goLeft = sortedLeft ? a[l] <= t && t < a[m] : !(a[m] < t && t <= a[r]);
        steps.push({ line: hit ? 5 : goLeft ? 9 : 10, title: hit ? 'Target found' : 'Halve the search range',
          description: hit ? `Index ${m} contains ${t}.` : `The ${sortedLeft ? 'left' : 'right'} half is sorted. Comparing ${t} to its bounds leaves only the ${goLeft ? 'left' : 'right'} half to search.`,
          stats: { Left: l, Middle: m, Right: r, Target: t }, rows: [row('Search range', a, [m], [l, r])] });
        if (hit) return { steps, result: m };
        if (goLeft) r = m - 1;
        else l = m + 1;
      }
      return { steps, result: -1 };
    },
  },
];
