// ============================================================================
// Core Domain Types
// ============================================================================

export type MediaType = 'image' | 'video' | 'audio' | 'text';

// ============================================================================
// Database Table Types
// ============================================================================

export interface Profile {
  id: string;
  username: string | null;
  display_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  is_system: boolean;
  color: string;
  icon: string | null;
  created_at: string;
}

export interface Tag {
  id: string;
  category_id: string;
  user_id: string;
  name: string;
  description: string | null;
  metadata: Record<string, any>;
  usage_count: number;
  created_at: string;
  updated_at: string;
}

export interface Memory {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  media_type: MediaType;
  media_url: string | null;
  thumbnail_url: string | null;
  media_metadata: Record<string, any>;
  capture_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface MemoryTag {
  memory_id: string;
  tag_id: string;
  created_at: string;
}

// ============================================================================
// Extended Types with Relationships
// ============================================================================

export interface TagWithCategory extends Tag {
  category: Category;
}

export interface MemoryWithTags extends Memory {
  tags: TagWithCategory[];
}

// ============================================================================
// Graph Types
// ============================================================================

export interface GraphNode {
  id: string;
  type: 'tag' | 'category';
  name: string;
  category?: string;
  color: string;
  size: number; // based on usage_count
  metadata: {
    memoryCount: number;
    categoryId?: string;
  };
}

export interface GraphLink {
  source: string;
  target: string;
  weight: number; // number of shared memories
  sharedMemories: string[];
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

// ============================================================================
// Form Input Types
// ============================================================================

export interface CreateMemoryInput {
  title: string;
  description?: string;
  media_type: MediaType;
  capture_date?: string;
  file?: File;
  tag_ids: string[];
}

export interface UpdateMemoryInput {
  title?: string;
  description?: string;
  capture_date?: string;
}

export interface CreateTagInput {
  name: string;
  category_id: string;
  description?: string;
}

export interface CreateCategoryInput {
  name: string;
  description?: string;
  color: string;
  icon?: string;
}

// ============================================================================
// UI State Types
// ============================================================================

export interface SelectedNode {
  id: string;
  name: string;
  type: 'tag' | 'category';
  memoryCount: number;
}

export interface FilterState {
  activeCategories: string[];
  mediaTypes: MediaType[];
  dateRange?: {
    start: string;
    end: string;
  };
  searchQuery?: string;
}

// ============================================================================
// Upload Types
// ============================================================================

export interface UploadProgress {
  memoryId: string;
  progress: number;
  status: 'uploading' | 'processing' | 'completed' | 'error';
  error?: string;
}

export interface MediaMetadata {
  duration?: number; // for video/audio in seconds
  width?: number; // for images/videos
  height?: number; // for images/videos
  fileSize?: number; // in bytes
  mimeType?: string;
  exif?: Record<string, any>; // for images
}

// ============================================================================
// System Constants
// ============================================================================

export const SYSTEM_CATEGORIES = [
  { name: 'People', color: '#3B82F6', icon: 'users' },
  { name: 'Places', color: '#10B981', icon: 'map-pin' },
  { name: 'Events', color: '#F59E0B', icon: 'calendar' },
  { name: 'Time Periods', color: '#8B5CF6', icon: 'clock' },
] as const;

export const MEDIA_TYPES: { value: MediaType; label: string }[] = [
  { value: 'image', label: 'Image' },
  { value: 'video', label: 'Video' },
  { value: 'audio', label: 'Audio' },
  { value: 'text', label: 'Text Note' },
];

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
export const MAX_IMAGES_PER_MEMORY = 5;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm'];
export const ALLOWED_AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/webm'];
