import { MemoryWithTags } from '../../lib/types';
import { TagBadge } from '../tags/TagBadge';
import { formatDate } from '../../lib/utils';

interface MemoryCardProps {
  memory: MemoryWithTags;
  onClick?: () => void;
}

export function MemoryCard({ memory, onClick }: MemoryCardProps) {
  const getMediaIcon = () => {
    switch (memory.media_type) {
      case 'image':
        return '🖼';
      case 'video':
        return '🎬';
      case 'audio':
        return '🎵';
      case 'text':
        return '📝';
    }
  };

  return (
    <div
      onClick={onClick}
      className={`border-2 border-cyan-500/30 bg-black/40 backdrop-blur-sm p-4 transition-all ${
        onClick
          ? 'cursor-pointer hover:border-cyan-500 hover:shadow-[0_0_20px_rgba(56,189,248,0.2)]'
          : ''
      }`}
    >
      {/* Media Preview */}
      {memory.thumbnail_url && (
        <div className="mb-3 aspect-video bg-black/50 border border-cyan-500/20 overflow-hidden">
          <img
            src={memory.thumbnail_url}
            alt={memory.title}
            className="w-full h-full object-cover opacity-80"
          />
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-cyan-100 font-mono font-medium flex-1">
          {memory.title}
        </h3>
        <span className="text-xl ml-2">{getMediaIcon()}</span>
      </div>

      {/* Description */}
      {memory.description && (
        <p className="text-sm text-cyan-100/60 mb-3 line-clamp-2">
          {memory.description}
        </p>
      )}

      {/* Tags */}
      {memory.tags && memory.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {memory.tags.map((tag) => (
            <TagBadge key={tag.id} tag={tag} size="sm" />
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-cyan-600 pt-3 border-t border-cyan-500/10">
        <span>{memory.capture_date ? formatDate(memory.capture_date) : 'No date'}</span>
        <span className="uppercase tracking-wider">{memory.media_type}</span>
      </div>
    </div>
  );
}
