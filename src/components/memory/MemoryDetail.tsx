import { MemoryWithTags } from '../../lib/types';
import { TagBadge } from '../tags/TagBadge';
import { Button } from '../ui/Button';
import { formatDate, formatFileSize } from '../../lib/utils';

interface MemoryDetailProps {
  memory: MemoryWithTags;
  onClose: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function MemoryDetail({ memory, onClose, onEdit, onDelete }: MemoryDetailProps) {
  const renderMedia = () => {
    switch (memory.media_type) {
      case 'image':
        return memory.media_url ? (
          <img
            src={memory.media_url}
            alt={memory.title}
            className="w-full max-h-96 object-contain border-2 border-cyan-500/30"
          />
        ) : null;

      case 'video':
        return memory.media_url ? (
          <video
            src={memory.media_url}
            controls
            className="w-full max-h-96 border-2 border-cyan-500/30"
          />
        ) : null;

      case 'audio':
        return memory.media_url ? (
          <div className="p-8 border-2 border-cyan-500/30 bg-black/30">
            <audio src={memory.media_url} controls className="w-full" />
          </div>
        ) : null;

      case 'text':
        return (
          <div className="p-6 border-2 border-cyan-500/30 bg-black/20">
            <div className="text-cyan-100 font-mono text-sm leading-relaxed whitespace-pre-wrap">
              {memory.description || 'No content'}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Media */}
      <div>{renderMedia()}</div>

      {/* Title */}
      <div>
        <h2 className="text-2xl font-mono font-bold text-cyan-400 mb-2">
          {memory.title}
        </h2>
        {memory.media_type !== 'text' && memory.description && (
          <p className="text-cyan-100/70 leading-relaxed">{memory.description}</p>
        )}
      </div>

      {/* Metadata */}
      <div className="grid grid-cols-2 gap-4 p-4 border-2 border-cyan-500/20 bg-black/20">
        <div>
          <div className="text-xs text-cyan-600 uppercase tracking-wider mb-1">Type</div>
          <div className="text-cyan-100 font-mono uppercase">{memory.media_type}</div>
        </div>
        <div>
          <div className="text-xs text-cyan-600 uppercase tracking-wider mb-1">Date</div>
          <div className="text-cyan-100 font-mono">
            {memory.capture_date ? formatDate(memory.capture_date, 'long') : 'Not set'}
          </div>
        </div>
        {memory.media_metadata?.fileSize && (
          <div>
            <div className="text-xs text-cyan-600 uppercase tracking-wider mb-1">Size</div>
            <div className="text-cyan-100 font-mono">
              {formatFileSize(memory.media_metadata.fileSize)}
            </div>
          </div>
        )}
        {memory.media_metadata?.duration && (
          <div>
            <div className="text-xs text-cyan-600 uppercase tracking-wider mb-1">Duration</div>
            <div className="text-cyan-100 font-mono">
              {Math.floor(memory.media_metadata.duration / 60)}:
              {(memory.media_metadata.duration % 60).toString().padStart(2, '0')}
            </div>
          </div>
        )}
      </div>

      {/* Tags */}
      <div>
        <div className="text-sm text-cyan-400 uppercase tracking-wider mb-3">Tags</div>
        <div className="flex flex-wrap gap-2">
          {memory.tags && memory.tags.length > 0 ? (
            memory.tags.map((tag) => <TagBadge key={tag.id} tag={tag} />)
          ) : (
            <div className="text-cyan-600 text-sm">No tags</div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4 border-t-2 border-cyan-500/20">
        {onEdit && (
          <Button variant="secondary" onClick={onEdit}>
            Edit
          </Button>
        )}
        {onDelete && (
          <Button variant="danger" onClick={onDelete}>
            Delete
          </Button>
        )}
        <Button variant="ghost" onClick={onClose} className="ml-auto">
          Close
        </Button>
      </div>
    </div>
  );
}
