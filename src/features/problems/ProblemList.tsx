import { Bookmark, ChevronRight, Circle, CircleCheck, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { problems } from './algorithms';

const tags = [...new Set(problems.flatMap(p => p.tags))].sort();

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
  const matches = problems.filter(p =>
    (!tag || p.tags.includes(tag)) && (!difficulty || p.difficulty === difficulty) &&
    (!status || (status === 'Saved' ? saved.includes(p.id) : solved.includes(p.id) === (status === 'Solved'))) &&
    [p.id, p.title, ...p.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <p>{solved.length} of {problems.length} problems solved on this device</p>
      <label className="search-box"><Search size={18} /><input type="search" autoFocus={!!close} aria-label="Search problems" placeholder="Search by number, title or topic" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <div className="filters">
        <select aria-label="Topic" value={tag} onChange={e => setTag(e.target.value)}><option value="">All topics</option>{tags.map(t => <option key={t}>{t}</option>)}</select>
        <select aria-label="Difficulty" value={difficulty} onChange={e => setDifficulty(e.target.value)}><option value="">Difficulty</option><option>Easy</option><option>Medium</option><option>Hard</option></select>
        <select aria-label="Progress" value={status} onChange={e => setStatus(e.target.value)}><option value="">Progress</option><option>Saved</option><option>Solved</option><option>Unsolved</option></select>
      </div>
      <div className="matches">
        {matches.map(p => (
          <Link key={p.id} to={`/problems/${p.id}`} aria-current={p.id === current ? 'page' : undefined} onClick={close}>
            {solved.includes(p.id) ? <CircleCheck className="easy" size={17} aria-label="Solved" /> : <Circle size={15} />}
            <span>{p.id}. {p.title}<small>{p.tags.join(' · ')}</small></span>
            {saved.includes(p.id) && <Bookmark size={14} fill="currentColor" aria-label="Saved" />}
            <small className={p.difficulty.toLowerCase()}>{p.difficulty}</small><ChevronRight size={16} />
          </Link>
        ))}
        {!matches.length && <p>No matches. Try a different search or filter.</p>}
      </div>
    </>
  );
}
