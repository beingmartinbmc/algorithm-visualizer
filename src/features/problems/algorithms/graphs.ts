import { check, integer, numbers, pairs, row, type Problem, type Step } from './model';

export const graphs: Problem[] = [
  {
    id: 200, title: 'Number of Islands', difficulty: 'Medium', tags: ['Graph', 'DFS', 'Matrix'],
    prompt: 'Count islands of land (1) in a grid of water (0). Only horizontal and vertical neighbors are connected.',
    examples: [{ input: { grid: [[1,1,0,0,0],[1,0,0,1,1],[0,0,1,0,0],[0,0,1,0,0]] }, output: 3 }, { input: { grid: [[1,0],[0,1]] }, output: 2 }],
    constraints: 'A rectangular grid with 1–8 rows and 1–8 columns of zeros and ones.',
    hint: 'When you meet an unseen land cell, visit its whole island before continuing the scan.',
    approach: 'Scan row by row. Each fresh land cell starts a new island. Flood fill from it with a depth-first stack. Mark land as soon as it enters the stack to avoid visiting it twice. The animation labels each visited island with its own letter.',
    time: 'O(m × n)', space: 'O(m × n)', cost: 'Each cell is scanned once. A copy preserves the original grid and the stack holds at most one entry per cell.',
    code: `function islands(grid) {
  const a = grid.map(r => [...r]);
  let count = 0;
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < a[i].length; j++) {
      if (!a[i][j]) continue;
      count++;
      const stack = [[i,j]];
      a[i][j] = 0;
      while (stack.length) {
        const [x,y] = stack.pop();
        for (const [r,c] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
          if (!a[r]?.[c]) continue;
          a[r][c] = 0;
          stack.push([r,c]);
        }
      }
    }
  }
  return count;
}`,
    trace({ grid }) {
      if (!Array.isArray(grid) || !grid.length || grid.length > 8) throw new Error('Enter 1–8 rows.');
      const a = grid.map(r => numbers(r, 0, 1, 1, 8));
      check(a.every(r => r.length === a[0].length), 'Use the same number of columns in every row.');
      const values: string[][] = a.map(r => r.map(n => n ? '1' : '·'));
      const steps: Step[] = [];
      let count = 0;
      steps.push({ line: 3, title: 'Scan for land', description: 'Each 1 is unvisited land. Dots represent water. A new letter will mark each island.',
        stats: { Rows: a.length, Columns: a[0].length, Islands: 0 }, matrix: { values: values.map(r => [...r]), at: [0,0] } });
      for (let i = 0; i < a.length; i++) {
        for (let j = 0; j < a[i].length; j++) {
          if (!a[i][j]) continue;
          const label = String.fromCharCode(count < 26 ? 65 + count : 97 + count - 26);
          count++;
          const stack = [[i,j]];
          a[i][j] = 0;
          values[i][j] = label;
          while (stack.length) {
            const [x,y] = stack.pop()!;
            for (const [r,c] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
              if (!a[r]?.[c]) continue;
              a[r][c] = 0;
              values[r][c] = label;
              stack.push([r,c]);
            }
            steps.push({ line: 12, title: `Explore island ${label}`, description: `Visit (${x}, ${y}) and mark adjacent land. ${stack.length ? 'Continue from the stack.' : 'This island is complete. Resume scanning.'}`,
              stats: { Row: x, Column: y, Pending: stack.length, Islands: count }, matrix: { values: values.map(r => [...r]), at: [x,y] } });
          }
        }
      }
      return { steps, result: count };
    },
  },
  {
    id: 207, title: 'Course Schedule', difficulty: 'Medium', tags: ['Graph', 'Topological Sort', 'BFS'],
    prompt: 'Courses are numbered from 0 to `n - 1`. Each pair [course, prerequisite] means you must finish the second course before the first. Can you complete every course?',
    examples: [{ input: { n: 4, prerequisites: [[1,0],[2,0],[3,1],[3,2]] }, output: true }, { input: { n: 2, prerequisites: [[0,1],[1,0]] }, output: false }],
    constraints: '1–12 courses and up to 12 prerequisite pairs with valid course indices.',
    hint: 'Which courses have no remaining prerequisites?',
    approach: 'Use Kahn’s topological sort. Queue all courses with zero incoming edges. Completing one removes its outgoing dependencies. If the queue empties too soon, every remaining course depends on another remaining course, which implies a cycle.',
    time: 'O(V + E)', space: 'O(V + E)', cost: 'Each course enters the queue at most once. Each prerequisite edge is stored and processed once.',
    code: `function canFinish(n, prerequisites) {
  const next = Array.from({length:n}, () => []);
  const degree = Array(n).fill(0);
  for (const [a,b] of prerequisites) {
    next[b].push(a);
    degree[a]++;
  }
  const q = next.map((_,i) => i).filter(i => !degree[i]);
  for (let head = 0; head < q.length; head++) {
    for (const v of next[q[head]]) {
      if (--degree[v] === 0) q.push(v);
    }
  }
  return q.length === n;
}`,
    trace({ n, prerequisites }) {
      const size = integer(n, 1, 12);
      const edges = Array.isArray(prerequisites) && prerequisites.length === 0 ? [] : pairs(prerequisites, 0, size - 1);
      const next = Array.from({ length: size }, (): number[] => []);
      const degree = Array<number>(size).fill(0), steps: Step[] = [];
      for (const [a,b] of edges) {
        next[b].push(a);
        degree[a]++;
      }
      const q = next.map((_,i) => i).filter(i => !degree[i]);
      let head = 0;
      function snapshot(line: number, title: string, description: string) {
        steps.push({ line, title, description, stats: { Ready: q.length - head, Completed: head, Total: size },
          rows: [row('Remaining prerequisites by course', degree, q.slice(head)), row('Ready queue', q.slice(head)), row('Completed', q.slice(0, head))] });
      }
      snapshot(8, 'Find available courses', 'Queue every course with no prerequisites.');
      while (head < q.length) {
        const u = q[head++];
        for (const v of next[u]) if (--degree[v] === 0) q.push(v);
        snapshot(11, `Complete course ${u}`, 'Remove its outgoing dependencies. Add newly available courses to the queue.');
      }
      const result = head === size;
      snapshot(14, result ? 'All courses completed' : 'Dependency cycle', result ? 'The completed list is a valid course order.' : 'No course is ready, yet some remain. Their dependencies contain a cycle.');
      return { steps, result };
    },
  },
  {
    id: 684, title: 'Redundant Connection', difficulty: 'Medium', tags: ['Graph', 'Union Find'],
    prompt: 'Read undirected edges in order. Return the first edge that connects two nodes already in the same component, or an empty array if there is no such edge.',
    examples: [{ input: { edges: [[1,2],[2,3],[3,4],[1,4],[1,5]] }, output: [1,4] }, { input: { edges: [[1,2],[3,4],[2,3]] }, output: [] }],
    constraints: '1–12 pairs of node labels from 1 to 12.',
    hint: 'Two nodes with the same representative already have a path between them.',
    approach: 'Initially each vertex represents its own set. Follow parent links to find the representative of each endpoint. If the roots differ, attach the smaller tree to the larger one. If they match, this edge closes a cycle.',
    time: 'O(E log V)', space: 'O(V)', cost: 'With union by size, every depth increase at least doubles the size of that component. Parent links and sizes are stored per vertex.',
    code: `function redundant(edges) {
  const parent = new Map(), size = new Map();
  function root(x) {
    if (!parent.has(x)) {
      parent.set(x, x);
      size.set(x, 1);
    }
    while (parent.get(x) !== x) x = parent.get(x);
    return x;
  }
  for (const [u,v] of edges) {
    let a = root(u), b = root(v);
    if (a === b) return [u,v];
    if (size.get(a) < size.get(b)) [a,b] = [b,a];
    parent.set(b,a);
    size.set(a, size.get(a) + size.get(b));
  }
  return [];
}`,
    trace({ edges }) {
      const a = pairs(edges, 1, 12), nodes = [...new Set(a.flat())].sort((x,y) => x-y);
      const parent = Array.from({ length: 13 }, (_, i) => i), size = parent.map(() => 1), steps: Step[] = [];
      function root(x: number) {
        while (parent[x] !== x) x = parent[x];
        return x;
      }
      for (const [u,v] of a) {
        let x = root(u), y = root(v);
        const cycle = x === y;
        if (!cycle) {
          if (size[x] < size[y]) [x,y] = [y,x];
          parent[y] = x;
          size[x] += size[y];
        }
        steps.push({ line: cycle ? 13 : 16, title: cycle ? 'Cycle detected' : 'Unite two components',
          description: cycle ? `${u} and ${v} already share root ${x}. Adding this edge would close a cycle.` : `Edge ${u}–${v} joins two sets. Attach root ${y} under ${x}.`,
          stats: { From: u, To: v, Root: x },
          rows: [row('Node → component', nodes.map(n => n + ' → ' + root(n)), [nodes.indexOf(u), nodes.indexOf(v)])] });
        if (cycle) return { steps, result: [u,v] };
      }
      return { steps, result: [] };
    },
  },
];
