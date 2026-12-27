import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Check, ChevronDown, Clock3, CodeXml, Copy, Database, FileText, Lightbulb, Play } from 'lucide-react';
import { catalogById, practiceUrl } from './catalog';
import type { Input, Problem } from './algorithms/model';

const tabs = [
  { name: 'Description', icon: FileText },
  { name: 'Approach', icon: BookOpen },
  { name: 'Code', icon: CodeXml },
];

function Code({ code, line }: { code: string; line: number }) {
  const [copied, setCopied] = useState(false);
  const list = useRef<HTMLPreElement>(null);
  useEffect(() => {
    const pre = list.current;
    const active = pre?.children[line - 1];
    if (!active || !pre) return;
    const { top, bottom } = active.getBoundingClientRect();
    const bounds = pre.getBoundingClientRect();
    if (top < bounds.top || bottom > bounds.bottom) pre.scrollTop += top - bounds.top - pre.clientHeight / 2;
  }, [line]);
  return (
    <>
      <div className="example-top">JavaScript
        <button onClick={async () => {
          try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          } catch {
            window.getSelection()?.selectAllChildren(list.current!);
          }
        }}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'Copied' : 'Copy'}</button>
      </div>
      <pre className="solution" ref={list}>{code.split('\n').map((text, i) => (
        <div key={i} data-line={i + 1} aria-current={line === i + 1 ? 'step' : undefined}>{text.split(/(\b(?:function|let|const|while|for|if|else|return|new|continue|break|of|true|false|\d+)\b)/).map((part, j) => j % 2 ? <span key={j}>{part}</span> : part)}{'\n'}</div>
      ))}</pre>
    </>
  );
}

export default function Explanation({ problem: p, line, run }: { problem: Problem; line: number; run: (input: Input) => void }) {
  const [tab, setTab] = useState('Description');
  const slug = catalogById.get(p.id)?.slug;
  return (
    <section className="reading panel" aria-label="Problem details">
      <div className="tabs">
        {tabs.map(({ name, icon: Icon }) => (
          <button key={name} onClick={() => setTab(name)} aria-pressed={tab === name}><Icon size={16} />{name}</button>
        ))}
      </div>
      <div className="problem-heading">
        <h1>{p.id}. {p.title}</h1>
        <div className="tags">
          <span className={p.difficulty.toLowerCase()}>{p.difficulty}</span>
          {p.tags.map(tag => <span key={tag}>{tag}</span>)}
        </div>
      </div>
      <div className="reading-body" key={tab}>
        {tab === 'Description' && <>
          {p.prompt.split('\n\n').map(text => <p key={text}>{text.split('`').map((part, i) => i % 2 ? <code key={i}>{part}</code> : part)}</p>)}
          {p.examples.map(({ input, output, explanation }, i) => (
            <section className="example" key={i}>
              <div className="example-top"><h2>Example {i + 1}</h2><button onClick={() => run(input)} aria-label={`Run example ${i + 1}`}><Play size={13} />Run</button></div>
              <div className="example-box">
                <div><b>Input</b> {Object.entries(input).map(([k,v]) => `${k} = ${JSON.stringify(v)}`).join(', ')}</div>
                <div><b>Output</b> {JSON.stringify(output)}</div>
                {explanation && <p>{explanation}</p>}
              </div>
            </section>
          ))}
          <h2>Input limits</h2><p>{p.constraints}</p>
          <details><summary><Lightbulb size={16} /> Hint <ChevronDown size={15} /></summary><p>{p.hint}</p></details>
          {slug && <a className="mt-4 inline-flex items-center gap-1 text-sm text-indigo-300 hover:underline" href={practiceUrl(slug)} rel="noreferrer" target="_blank">
            Practice on LeetCode <ArrowUpRight size={16} />
          </a>}
        </>}
        {tab === 'Approach' && <>
          <h2>How it works</h2>
          {p.approach.split('\n\n').map(text => <p key={text}>{text}</p>)}
          <h2>Complexity</h2>
          <div className="cost"><Clock3 size={16} />Time <code>{p.time}</code></div>
          <div className="cost"><Database size={16} />Space <code>{p.space}</code></div>
          <p>{p.cost}</p>
          <h2>Try it yourself</h2><p>{p.hint}</p>
        </>}
        {tab === 'Code' && <Code code={p.code} line={line} />}
      </div>
    </section>
  );
}
