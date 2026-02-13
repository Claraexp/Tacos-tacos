import { MemoryWithTags } from '../../lib/types';
import { MemoryCard } from './MemoryCard';

interface MemoryGridProps {
  memories: MemoryWithTags[];
  onMemoryClick?: (memory: MemoryWithTags) => void;
  loading?: boolean;
}

export function MemoryGrid({ memories, onMemoryClick, loading }: MemoryGridProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-cyan-500 animate-pulse">
          <div className="text-4xl mb-2">◉</div>
          <div className="text-sm uppercase tracking-wider">Loading memories...</div>
        </div>
      </div>
    );
  }

  if (memories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-cyan-500/30">
        <div className="text-6xl mb-4 opacity-20">📦</div>
        <div className="text-cyan-500 text-sm uppercase tracking-wider">No memories found</div>
        <div className="text-cyan-700 text-xs mt-2">
          Create your first memory to get started
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {memories.map((memory) => (
        <MemoryCard
          key={memory.id}
          memory={memory}
          onClick={() => onMemoryClick?.(memory)}
        />
      ))}
    </div>
  );
}
