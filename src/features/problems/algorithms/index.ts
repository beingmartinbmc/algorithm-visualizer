import { walkthroughs } from './walkthroughs';
import { arrays } from './arrays';
import { dynamic } from './dynamic';
import { graphs } from './graphs';
import { pointers } from './pointers';
import { search } from './search';
import { structures } from './structures';

export const problems = [pointers[0], ...arrays, ...pointers.slice(1), ...dynamic, ...structures, ...graphs, ...search, ...walkthroughs];
