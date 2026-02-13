import { Button } from '../ui/Button';
import { useCategories } from '../../hooks/useCategories';
import { useGraphData } from '../../hooks/useGraphData';
import { useUIStore } from '../../stores/uiStore';

export function GraphControls() {
  const { categories } = useCategories();
  const { filters, toggleCategoryFilter } = useGraphData();
  const { openModal } = useUIStore();

  return (
    <div className="space-y-3">
      {/* View Mode Buttons */}
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => openModal('createMemory')}
        >
          + Memory
        </Button>
      </div>

      {/* Category Filters */}
      <div className="border-2 border-cyan-500/30 bg-black/90 backdrop-blur-sm p-3">
        <div className="text-xs text-cyan-400 uppercase tracking-wider mb-2">
          Categories
        </div>
        <div className="space-y-1.5">
          {categories.map((category) => {
            const isActive = filters.activeCategories.includes(category.id);
            return (
              <button
                key={category.id}
                onClick={() => toggleCategoryFilter(category.id)}
                className={`w-full text-left px-2 py-1.5 text-xs border transition-all ${
                  isActive
                    ? 'bg-cyan-500/20 border-cyan-500'
                    : 'bg-transparent border-cyan-500/30 hover:border-cyan-500/50'
                }`}
                style={{
                  borderColor: isActive ? category.color : undefined,
                  color: isActive ? category.color : '#6EE7B7',
                }}
              >
                <span className="font-mono uppercase tracking-wider">
                  {category.name}
                </span>
              </button>
            );
          })}
        </div>
        {filters.activeCategories.length > 0 && (
          <button
            onClick={() => filters.activeCategories.forEach(toggleCategoryFilter)}
            className="w-full mt-2 text-xs text-cyan-600 hover:text-cyan-400 transition-colors uppercase tracking-wider"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Graph Stats */}
      <div className="border-2 border-cyan-500/30 bg-black/90 backdrop-blur-sm p-3">
        <div className="text-xs text-cyan-400 uppercase tracking-wider mb-2">
          Graph Stats
        </div>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between text-cyan-100/70">
            <span>Nodes:</span>
            <span className="font-mono text-cyan-400">
              {/* {graphData.nodes.length} */}
              --
            </span>
          </div>
          <div className="flex justify-between text-cyan-100/70">
            <span>Connections:</span>
            <span className="font-mono text-cyan-400">
              {/* {graphData.links.length} */}
              --
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
