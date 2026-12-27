import { ArrowUpRight, Bookmark, ChevronRight, Circle, CircleCheck, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { problems } from './algorithms';
import { catalog, practiceUrl } from './catalog';

const lessons = new Map(problems.map(p => [p.id, p]));
const entries = catalog.map(p => {
  const tags = [...new Set([...p.tags, ...(lessons.get(p.id)?.tags ?? [])])];
  return { ...p, tags, searchable: [p.title, p.slug, ...tags].join(' ').toLowerCase() };
});
const topics = [...new Set(entries.flatMap(p => p.tags))].sort();
const pageSize = 40;

interface Props {
  current?: number;
  saved: number[];
  solved: number[];
  close?: () => void;
}

export default function ProblemList({ current, saved, solved, close }: Props) {
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [status, setStatus] = useState('');
  const [coverage, setCoverage] = useState(close ? 'Interactive' : '');
  const [page, setPage] = useState(0);
  const terms = query.toLowerCase().trim().split(/\s+/);
  const matches = entries.filter(p =>
    (!tag || p.tags.includes(tag)) && (!difficulty || p.difficulty === difficulty) &&
    (!coverage || lessons.has(p.id) === (coverage === 'Interactive')) &&
    (!status || (status === 'Saved' ? saved.includes(p.id) :
      lessons.has(p.id) && solved.includes(p.id) === (status === 'Solved'))) &&
    terms.every(term => /^#?\d+$/.test(term)
      ? p.id === Number(term.replace('#', ''))
      : p.searchable.includes(term)));
  const pages = Math.ceil(matches.length / pageSize);
  return (
    <>
      <p>{catalog.length.toLocaleString()} LeetCode listings · {problems.length} walkthroughs · {solved.filter(id => lessons.has(id)).length} solved on this device</p>
      <label className="search-box"><Search size={18} /><input type="search" autoFocus={!!close} aria-label="Search problems" placeholder="Search by number, title or topic" value={query} onChange={e => { setQuery(e.target.value); setPage(0); }} /></label>
      <div className="filters">
        <select aria-label="Topic" value={tag} onChange={e => { setTag(e.target.value); setPage(0); }}><option value="">All topics</option>{topics.map(t => <option key={t}>{t}</option>)}</select>
        <select aria-label="Difficulty" value={difficulty} onChange={e => { setDifficulty(e.target.value); setPage(0); }}><option value="">All difficulties</option><option>Easy</option><option>Medium</option><option>Hard</option></select>
        <select aria-label="Walkthrough availability" value={coverage} onChange={e => { setCoverage(e.target.value); setPage(0); }}><option value="">All listings</option><option>Interactive</option><option>LeetCode link only</option></select>
        <select aria-label="Progress" value={status} onChange={e => { setStatus(e.target.value); setPage(0); }}><option value="">All progress</option><option>Saved</option><option>Solved</option><option>Unsolved</option></select>
      </div>
      <p role="status">{matches.length.toLocaleString()} results</p>
      <div className="matches" key={page}>
        {matches.slice(page * pageSize, (page + 1) * pageSize).map(p => {
          const lesson = lessons.has(p.id);
          const label = <>
            {solved.includes(p.id) ? <CircleCheck className="easy" size={17} aria-label="Solved" /> : <Circle size={15} aria-hidden="true" />}
            <span>{p.id}. {p.title}<small>{[lesson ? 'Walkthrough' : p.premium ? 'LeetCode Premium' : 'LeetCode', ...p.tags].join(' · ')}</small></span>
            {saved.includes(p.id) && <Bookmark size={14} fill="currentColor" aria-label="Saved" />}
            <small className={p.difficulty.toLowerCase()}>{p.difficulty}</small>
            {lesson ? <ChevronRight size={16} aria-hidden="true" /> : <ArrowUpRight size={16} aria-label="Opens LeetCode" />}
          </>;
          return lesson
            ? <Link key={p.id} to={`/problems/${p.id}`} aria-current={p.id === current ? 'page' : undefined} onClick={close}>{label}</Link>
            : <a key={p.id} href={practiceUrl(p.slug)} target="_blank" rel="noreferrer">{label}</a>;
        })}
        {!matches.length && <p>No matches. Try a different search or filter.</p>}
      </div>
      {pages > 1 && <nav className="filters catalog-pages" aria-label="Problem results pagination">
        <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page + 1} of {pages}</span>
        <button type="button" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Next</button>
      </nav>}
    </>
  );
}
