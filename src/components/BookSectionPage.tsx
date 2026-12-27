import { useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getBookChapter, type BookChapter } from '@/content/book';
import { problems } from '@/features/problems/algorithms';

export default function BookSectionPage({ chapterId }: { chapterId: BookChapter['id'] }) {
  const chapter = getBookChapter(chapterId);
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const topics = chapter.topics.filter(t => [t.title, t.subtitle, t.description, ...t.tags].join(' ').toLowerCase().includes(query));
  const matches = chapterId === 'algorithms' ? problems.filter(p => [p.id, p.title, ...p.tags].join(' ').toLowerCase().includes(query)) : [];
  return (
    <main className="flex-1 overflow-y-auto">
      <div className="atlas-wrap py-7 md:py-10">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-5">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">{chapter.title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">{chapter.description}</p>
          </div>
          <label className="flex w-full items-center gap-3 rounded-xl border border-white/12 bg-slate-900 px-4 py-3 text-sm text-slate-400 focus-within:border-indigo-300 sm:w-72">
            <Search size={17} />
            <input type="search" aria-label="Search topics" className="w-full min-w-0 text-white outline-none" placeholder={chapterId === 'algorithms' ? 'Search algorithms and problems' : 'Search topics'} value={search} onChange={e => setSearch(e.target.value)} />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {topics.map(({ icon: Icon, title, path, tags, description }) => (
            <Link key={path} to={path} className="book-topic-card group flex flex-col p-5">
              <div className="flex items-center gap-3">
                <span className={`rounded-lg p-2 ${chapter.accent.soft} ${chapter.accent.text}`}><Icon size={18}/></span>
                <h2 className="text-base font-semibold">{title}</h2>
                <ArrowUpRight className="ml-auto shrink-0 text-slate-500 group-hover:text-white" size={16}/>
              </div>
              <p className="mt-3 mb-5 flex-1 text-sm leading-6 text-slate-400">{description}</p>
              <div className="flex flex-wrap gap-1.5">
                {tags.map(tag => <span key={tag} className="rounded-full bg-white/6 px-2.5 py-1 text-xs text-slate-300">{tag}</span>)}
              </div>
            </Link>
          ))}
        </div>
        {matches.length > 0 && <section className="mt-8">
          <h2 className="mb-4 text-xl font-semibold tracking-tight">Interview problems</h2>
          <div className="grid gap-x-6 md:grid-cols-2">
            {matches.map(p => <Link key={p.id} to={`/problems/${p.id}`} className="flex items-center gap-3 border-b border-white/10 py-4 text-sm text-slate-200 hover:text-indigo-300">
              <span>{p.id}. {p.title}</span><span className="ml-auto text-xs text-slate-400">{p.tags[0]}</span><ArrowUpRight size={15} />
            </Link>)}
          </div>
        </section>}
        {!topics.length && !matches.length && <p role="status" className="py-8 text-slate-400">No matches. <button className="text-indigo-300" onClick={() => setSearch('')}>Clear search</button></p>}
      </div>
    </main>
  );
}
