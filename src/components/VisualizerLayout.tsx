import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getBookChapter, type BookChapter } from '@/content/book';

interface Props {
  chapter: BookChapter['id'];
  title: string;
  children: ReactNode;
}

export default function VisualizerLayout({ chapter, title, children }: Props) {
  const section = getBookChapter(chapter);
  return (
    <main className="atlas-wrap demo-layout">
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Link className="hover:text-indigo-300" to={section.path}>{section.title}</Link>
        <ChevronRight size={14} />
        <h1 className="font-semibold text-white">{title}</h1>
      </div>
      <div className="demo-body">{children}</div>
    </main>
  );
}
