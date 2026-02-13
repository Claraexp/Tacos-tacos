import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { TagInput } from '../tags/TagInput';
import { CreateMemoryInput, MediaType, TagWithCategory } from '../../lib/types';
import { getMediaTypeFromFile } from '../../lib/utils';

const memorySchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(1000).optional(),
  capture_date: z.string().optional(),
});

type MemoryFormData = z.infer<typeof memorySchema>;

interface MemoryFormProps {
  onSubmit: (data: CreateMemoryInput) => Promise<void>;
  onCancel: () => void;
}

export function MemoryForm({ onSubmit, onCancel }: MemoryFormProps) {
  const [selectedTags, setSelectedTags] = useState<TagWithCategory[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [mediaType, setMediaType] = useState<MediaType>('text');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MemoryFormData>({
    resolver: zodResolver(memorySchema),
  });

  const handleFileChange = (file: File | null) => {
    setSelectedFile(file);
    if (file) {
      const type = getMediaTypeFromFile(file);
      if (type) {
        setMediaType(type);
      }
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const onFormSubmit = async (data: MemoryFormData) => {
    if (selectedTags.length === 0) {
      alert('Please add at least one tag');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: data.title,
        description: data.description,
        capture_date: data.capture_date,
        media_type: mediaType,
        file: selectedFile || undefined,
        tag_ids: selectedTags.map((t) => t.id),
      });
    } catch (error) {
      console.error('Error submitting memory:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {/* File Upload Area */}
      <div>
        <label className="block text-sm text-cyan-400 uppercase tracking-wider mb-3">
          Media Upload
        </label>
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed p-8 text-center transition-all ${
            dragActive
              ? 'border-cyan-400 bg-cyan-500/10'
              : 'border-cyan-500/50 hover:border-cyan-500'
          }`}
        >
          {selectedFile ? (
            <div className="space-y-3">
              <div className="text-cyan-400 font-mono">
                {selectedFile.name}
              </div>
              <div className="text-xs text-cyan-600">
                {(selectedFile.size / 1024).toFixed(2)} KB • {mediaType.toUpperCase()}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleFileChange(null)}
              >
                Remove
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="text-cyan-600 text-sm">
                Drag and drop a file here, or click to select
              </div>
              <input
                type="file"
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                accept="image/*,video/*,audio/*"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="text-xs text-cyan-700">
                Supports: Images, Videos, Audio
              </div>
            </div>
          )}
        </div>
        {!selectedFile && (
          <div className="mt-3">
            <label className="flex items-center gap-2 text-sm text-cyan-500 cursor-pointer">
              <input
                type="checkbox"
                checked={mediaType === 'text'}
                onChange={(e) => setMediaType(e.target.checked ? 'text' : 'image')}
                className="accent-cyan-500"
              />
              <span>Text-only memory (no file)</span>
            </label>
          </div>
        )}
      </div>

      {/* Title */}
      <div>
        <label className="block text-sm text-cyan-400 uppercase tracking-wider mb-2">
          Title *
        </label>
        <Input
          {...register('title')}
          placeholder="Enter memory title"
          error={!!errors.title}
        />
        {errors.title && (
          <p className="mt-1 text-xs text-red-400">{errors.title.message}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm text-cyan-400 uppercase tracking-wider mb-2">
          Description
        </label>
        <Textarea
          {...register('description')}
          placeholder="Add details about this memory..."
          rows={4}
          error={!!errors.description}
        />
        {errors.description && (
          <p className="mt-1 text-xs text-red-400">{errors.description.message}</p>
        )}
      </div>

      {/* Capture Date */}
      <div>
        <label className="block text-sm text-cyan-400 uppercase tracking-wider mb-2">
          Date
        </label>
        <Input
          type="date"
          {...register('capture_date')}
        />
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm text-cyan-400 uppercase tracking-wider mb-2">
          Tags *
        </label>
        <TagInput
          value={selectedTags}
          onChange={setSelectedTags}
          placeholder="Search or create tags..."
        />
        <p className="mt-1 text-xs text-cyan-600">
          Add at least one tag to categorize this memory
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4 border-t-2 border-cyan-500/20">
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? 'Saving...' : 'Save Memory'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
