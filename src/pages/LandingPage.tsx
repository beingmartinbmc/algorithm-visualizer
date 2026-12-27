import { useStepPlayback } from '@/hooks/useStepPlayback';
import { useEffect, useRef, useState } from 'react';
import { Bookmark, ChartNoAxesColumn, Check, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, Keyboard, List, Maximize, Minimize, Pause, Pencil, Play, RotateCcw, Shuffle, SkipBack, SkipForward, X } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { problems } from '@/features/problems/algorithms';
import type { Input, Problem } from '@/features/problems/algorithms/model';
import ProblemList from '@/features/problems/ProblemList';
import Explanation from '@/features/problems/Explanation';
import Diagram from '@/features/problems/Diagram';
import EditInput from '@/features/problems/EditInput';
import '@/features/problems/problems.css';

function useProgress(key: string) {
  const [ids, setIds] = useState<number[]>(() => {
    try {
      const list = JSON.parse(localStorage.getItem(key) ?? '[]');
      return problems.filter(p => Array.isArray(list) && list.includes(p.id)).map(p => p.id);
    } catch { return []; }
  });
  const toggle = (id: number) => {
    const next = ids.includes(id) ? ids.filter(n => n !== id) : [...ids, id];
    setIds(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Storage may be unavailable in private browsing. */ }
  };
  return { ids, toggle };
}

const shortcuts = [['Space', 'Play or pause'], ['← / →', 'Previous or next step'], ['R', 'Restart'], ['F', 'Expand or restore'], ['Esc', 'Close or restore']];

export default function LandingPage({ library = false }: { library?: boolean }) {
  const { id } = useParams();
  const problem = id ? problems.find(p => String(p.id) === id) : problems[0];
  const saved = useProgress('atlas:saved');
  const solved = useProgress('atlas:solved');
  if (library) return (
    <main className="workspace library">
      <title>Problems · Algorithm Atlas</title>
      <h1>Problems</h1>
      <ProblemList saved={saved.ids} solved={solved.ids} />
    </main>
  );
  if (!problem) return <Navigate to="/" replace />;
  return <Workspace key={problem.id} problem={problem} solved={solved} saved={saved} />;
}

type Progress = ReturnType<typeof useProgress>;

function Workspace({ problem, saved, solved }: { problem: Problem; saved: Progress; solved: Progress }) {
  const position = problems.indexOf(problem);
  const navigate = useNavigate();
  const relative = (offset: number) => '/problems/' + problems[(position + offset + problems.length) % problems.length].id;
  const [modal, setModal] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState(problem.examples[0].input);
  const [trace, setTrace] = useState(() => problem.trace(input));
  const [speed, setSpeed] = useState(1);
  const { steps, result } = trace;
  const { index, playing, setPlaying, seek, togglePlay, last } = useStepPlayback(steps, 1800 / speed);
  const step = steps[index];
  const done = index === last;
  const isSaved = saved.ids.includes(problem.id);
  const isSolved = solved.ids.includes(problem.id);

  function open(title: string) {
    setPlaying(false);
    setModal(title);
    dialog.current?.showModal();
  }
  function close() {
    dialog.current?.close();
  }
  function run(next: Input) {
    const built = problem.trace(next);
    setInput(next);
    setTrace(built);
    seek(0);
    setPlaying(built.steps.length > 1);
    panel.current?.scrollIntoView({ block: 'nearest' });
  }
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (modal || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest('input, select, textarea, [contenteditable]')) return;
      if (e.key === 'ArrowRight') seek(index + 1);
      else if (e.key === 'ArrowLeft') seek(index - 1);
      else if (e.key.toLowerCase() === 'r') seek(0);
      else if (e.key.toLowerCase() === 'f') setExpanded(!expanded);
      else if (e.key === 'Escape') setExpanded(false);
      else if (e.key === ' ' && !(e.target as HTMLElement).closest('a, button, summary')) togglePlay();
      else return;
      e.preventDefault();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <main className={`workspace atlas-wrap ${expanded ? 'expanded' : ''}`}>
      <title>{`${problem.title} · Algorithm Atlas`}</title>
      <div className="problem-nav">
        <button className="list-button" onClick={() => open('Problem list')}><List size={18} />Problem list<ChevronDown size={15} /></button>
        <span className="divider" />
        <Link to={relative(-1)} aria-label="Previous problem" title="Previous problem"><ChevronLeft size={19} /></Link>
        <Link to={relative(1)} aria-label="Next problem" title="Next problem"><ChevronRight size={19} /></Link>
        <button aria-label="Random problem" title="Random problem" onClick={() => navigate(relative(1 + Math.floor(Math.random() * (problems.length - 1))))}><Shuffle size={17} /></button>
        <button className="bookmark" title={isSaved ? 'Remove bookmark' : 'Save problem'} aria-label="Save problem" aria-pressed={isSaved} onClick={() => saved.toggle(problem.id)}><Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} /></button>
        <button className="solve" aria-label="Mark as solved" aria-pressed={isSolved} onClick={() => solved.toggle(problem.id)}>
          {isSolved ? <Check size={17}/> : <CircleCheck size={17}/>}<span>{isSolved ? 'Solved' : 'Mark as solved'}</span>
        </button>
      </div>
      <div className="study">
        <Explanation problem={problem} line={step.line} run={run} />
        <section ref={panel} className="visual panel" aria-label="Visualization">
          <div className="visual-title">
            <ChartNoAxesColumn size={20} strokeWidth={2.8} /><h2>Visualization</h2>
            <button className="edit" onClick={() => open('Edit input')}><Pencil size={14} />Edit input</button>
            <span className="divider" />
            <button onClick={() => setExpanded(!expanded)} aria-label={expanded ? 'Restore view' : 'Expand visualization'}>{expanded ? <Minimize size={17}/> : <Maximize size={17}/>}</button>
          </div>
          <Diagram step={step} />
          <div className="narration" aria-live={playing ? 'off' : 'polite'}>
            <div><span>Step {index + 1} of {steps.length}</span><h3>{step.title}</h3></div>
            <p>{step.description} {done && <strong>Output → {JSON.stringify(result)}</strong>}</p>
          </div>
          <div className="player">
            <input type="range" aria-label="Step" min="0" max={last} value={index} disabled={!last} onChange={e => seek(Number(e.target.value))} style={{ backgroundSize: (last ? index / last : 1) * 100 + '% 100%' }} />
            <div className="controls">
              <button aria-label="Restart" title="Restart (R)" onClick={() => seek(0)}><RotateCcw size={18} /></button>
              <button aria-label="Previous step" title="Previous step (←)" disabled={!index} onClick={() => seek(index - 1)}><SkipBack size={18} fill="currentColor" /></button>
              <button className="primary" onClick={togglePlay} disabled={!last}>{playing && !done ? <><Pause size={16} fill="currentColor" />Pause</> : <><Play size={16} fill="currentColor" />{done ? 'Replay' : 'Play'}</>}</button>
              <button aria-label="Next step" title="Next step (→)" disabled={done} onClick={() => seek(index + 1)}><SkipForward size={18} fill="currentColor" /></button>
              <label className="speed"><select aria-label="Playback speed" value={speed} onChange={e => setSpeed(Number(e.target.value))}>
                {[0.5, 1, 1.5, 2, 3].map(n => <option value={n} key={n}>{n}×</option>)}
              </select><ChevronDown size={14}/></label>
              <button className="keys" aria-label="Keyboard shortcuts" onClick={() => open('Keyboard shortcuts')}><Keyboard size={19} /></button>
            </div>
          </div>
        </section>
      </div>
      <dialog ref={dialog} aria-labelledby="modal-title" onClose={() => setModal('')} onClick={e => { if (e.target === e.currentTarget) close(); }}>
        <div className="modal-content">
          <div className="modal-header"><h2 id="modal-title">{modal}</h2><button aria-label="Close" onClick={close}><X size={19} /></button></div>
          {modal === 'Problem list' && <ProblemList current={problem.id} saved={saved.ids} solved={solved.ids} close={close} />}
          {modal === 'Edit input' && <EditInput input={input} problem={problem} run={run} close={close} />}
          {modal === 'Keyboard shortcuts' && shortcuts.map(([key, label]) => <div className="shortcut" key={key}>{label}<kbd>{key}</kbd></div>)}
        </div>
      </dialog>
    </main>
  );
}
