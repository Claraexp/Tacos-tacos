import { TagWithCategory } from '../../lib/types';

interface TagBadgeProps {
  tag: TagWithCategory;
  onClick?: () => void;
  onRemove?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export function TagBadge({ tag, onClick, onRemove, size = 'md' }: TagBadgeProps) {
  return (
    <div
      className={`inline-flex items-center gap-2 border-2 bg-black/30 backdrop-blur-sm ${
        onClick ? 'cursor-pointer hover:bg-cyan-500/10' : ''
      } transition-colors ${
        size === 'sm' ? 'px-2 py-0.5 text-xs' : size === 'lg' ? 'px-4 py-2 text-base' : 'px-3 py-1 text-sm'
      }`}
      style={{ borderColor: tag.category.color }}
      onClick={onClick}
    >
      <span className="text-cyan-100">{tag.name}</span>
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="text-cyan-500 hover:text-cyan-400 ml-1"
        >
          ×
        </button>
      )}
    </div>
  );
}
