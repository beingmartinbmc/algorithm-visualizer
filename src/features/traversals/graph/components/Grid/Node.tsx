import { memo } from 'react';
import { NodeType } from '../../types/graph';

interface NodeProps {
  row: number;
  col: number;
  type: NodeType;
  index: number;
}

const nodeStyles: Record<NodeType, string> = {
  [NodeType.EMPTY]: 'bg-slate-900/40 hover:bg-slate-700/60',
  [NodeType.WALL]: 'bg-slate-300 animate-wall',
  [NodeType.START]: 'bg-emerald-500 shadow-lg shadow-emerald-500/30',
  [NodeType.END]: 'bg-rose-500 shadow-lg shadow-rose-500/30',
  [NodeType.VISITED]: 'bg-indigo-500/70 animate-visited',
  [NodeType.PATH]: 'bg-amber-400 animate-path shadow-md shadow-amber-400/30',
  [NodeType.EXPLORING]: 'bg-cyan-400 animate-pulse',
};

function NodeComponent({ row, col, type, index }: NodeProps) {
  return (
    <button
      className={`aspect-square border border-slate-800/60 focus-visible:z-10 ${nodeStyles[type]}`}
      value={index}
      tabIndex={index === 0 ? 0 : -1}
      aria-label={`Node ${row},${col} - ${type}`}
    />
  );
}

export default memo(NodeComponent);
