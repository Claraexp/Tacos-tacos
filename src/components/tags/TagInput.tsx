import { useState, useEffect, useMemo } from 'react';
import { TagWithCategory, Category } from '../../lib/types';
import { useTags } from '../../hooks/useTags';
import { useCategories } from '../../hooks/useCategories';
import { debounce } from '../../lib/utils';
import { Button } from '../ui/Button';

interface TagInputProps {
  value: TagWithCategory[];
  onChange: (tags: TagWithCategory[]) => void;
  placeholder?: string;
}

export function TagInput({ value, onChange, placeholder = 'Add tags...' }: TagInputProps) {
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<TagWithCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  const { tags, searchTags, createTag } = useTags();
  const { categories } = useCategories();

  // Debounced search for tags
  const debouncedSearch = useMemo(
    () =>
      debounce(async (query: string) => {
        if (!query.trim()) {
          setSuggestions([]);
          return;
        }

        const results = await searchTags(query);
        setSuggestions(results);
      }, 300),
    [searchTags]
  );

  useEffect(() => {
    debouncedSearch(inputValue);
  }, [inputValue, debouncedSearch]);

  const handleSelectTag = (tag: TagWithCategory) => {
    // Don't add duplicates
    if (!value.find((t) => t.id === tag.id)) {
      onChange([...value, tag]);
    }
    setInputValue('');
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const handleRemoveTag = (tagId: string) => {
    onChange(value.filter((t) => t.id !== tagId));
  };

  const handleCreateTag = async () => {
    if (!inputValue.trim() || !selectedCategory) return;

    try {
      const newTag = await createTag({
        name: inputValue.trim(),
        category_id: selectedCategory.id,
      });

      handleSelectTag(newTag as TagWithCategory);
    } catch (error) {
      console.error('Error creating tag:', error);
    }
  };

  // Group suggestions by category
  const groupedSuggestions = useMemo(() => {
    const groups: Record<string, TagWithCategory[]> = {};
    suggestions.forEach((tag) => {
      const categoryName = tag.category.name;
      if (!groups[categoryName]) {
        groups[categoryName] = [];
      }
      groups[categoryName].push(tag);
    });
    return groups;
  }, [suggestions]);

  return (
    <div className="space-y-3">
      {/* Selected tags */}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((tag) => (
            <div
              key={tag.id}
              className="inline-flex items-center gap-2 px-3 py-1 border-2 bg-black/30 text-sm"
              style={{ borderColor: tag.category.color }}
            >
              <span className="text-cyan-100">{tag.name}</span>
              <span
                className="text-xs uppercase tracking-wider opacity-60"
                style={{ color: tag.category.color }}
              >
                {tag.category.name}
              </span>
              <button
                onClick={() => handleRemoveTag(tag.id)}
                className="text-cyan-500 hover:text-cyan-400 ml-1"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="relative">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          placeholder={placeholder}
          className="w-full px-3 py-2 font-mono text-sm bg-black/50 backdrop-blur-sm border-2 border-cyan-500/50 text-cyan-100 placeholder:text-cyan-700 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(56,189,248,0.2)] transition-all"
        />

        {/* Suggestions dropdown */}
        {showSuggestions && (inputValue || suggestions.length > 0) && (
          <div className="absolute z-50 w-full mt-1 border-2 border-cyan-500/50 bg-black/95 backdrop-blur-sm max-h-64 overflow-auto">
            {Object.keys(groupedSuggestions).length > 0 ? (
              <>
                {Object.entries(groupedSuggestions).map(([categoryName, categoryTags]) => (
                  <div key={categoryName}>
                    <div className="px-3 py-2 text-xs uppercase tracking-wider text-cyan-600 border-b border-cyan-500/20">
                      {categoryName}
                    </div>
                    {categoryTags.map((tag) => (
                      <button
                        key={tag.id}
                        onClick={() => handleSelectTag(tag)}
                        className="w-full px-3 py-2 text-left text-sm text-cyan-100 hover:bg-cyan-500/10 border-b border-cyan-500/10 transition-colors"
                      >
                        <span>{tag.name}</span>
                        <span className="ml-2 text-xs text-cyan-600">
                          ({tag.usage_count} memories)
                        </span>
                      </button>
                    ))}
                  </div>
                ))}
              </>
            ) : inputValue.trim() ? (
              // Create new tag option
              <div className="p-3">
                <div className="text-sm text-cyan-400 mb-3">
                  Create new tag "{inputValue}"
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => {
                        setSelectedCategory(category);
                        handleCreateTag();
                      }}
                      className="px-3 py-2 text-xs border-2 hover:bg-cyan-500/10 transition-colors uppercase tracking-wider"
                      style={{ borderColor: category.color, color: category.color }}
                    >
                      + {category.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-3 py-2 text-sm text-cyan-600">
                Start typing to search or create tags...
              </div>
            )}
          </div>
        )}
      </div>

      {/* Close suggestions when clicking outside */}
      {showSuggestions && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowSuggestions(false)}
        />
      )}
    </div>
  );
}
