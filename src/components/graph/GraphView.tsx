import { useCallback, useRef, useEffect, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { useGraphData } from '../../hooks/useGraphData';
import { useMemories } from '../../hooks/useMemories';
import { GraphNode } from '../../lib/types';
import { GraphControls } from './GraphControls';
import { MemoryGrid } from '../memory/MemoryGrid';
import { MemoryDetail } from '../memory/MemoryDetail';
import { Modal } from '../ui/Modal';
import { useUIStore } from '../../stores/uiStore';

export function GraphView() {
  const graphRef = useRef<any>();
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  const { graphData, selectedNode, setSelectedNode, loading } = useGraphData();
  const { memories, setSelectedMemory, selectedMemory } = useMemories();
  const { closeModal } = useUIStore();

  // Get memories for selected node
  const filteredMemories = selectedNode
    ? memories.filter((memory) =>
        memory.tags?.some((tag) => tag.id === selectedNode.id)
      )
    : [];

  // Handle node click
  const handleNodeClick = useCallback(
    (node: GraphNode) => {
      setSelectedNode(node);

      // Zoom to node
      if (graphRef.current) {
        graphRef.current.centerAt(node.x, node.y, 1000);
        graphRef.current.zoom(2, 1000);
      }
    },
    [setSelectedNode]
  );

  // Handle node right-click (show subgraph)
  const handleNodeRightClick = useCallback(
    (node: GraphNode) => {
      // TODO: Implement subgraph view
      console.log('Right-click on node:', node);
    },
    []
  );

  // Paint node canvas
  const paintNode = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const label = node.name;
    const fontSize = 12 / globalScale;
    const nodeRadius = Math.sqrt(node.size) || 4;

    // Draw node circle
    ctx.beginPath();
    ctx.arc(node.x, node.y, nodeRadius, 0, 2 * Math.PI);
    ctx.fillStyle = node.color;
    ctx.fill();

    // Draw node border
    ctx.strokeStyle = node.id === selectedNode?.id ? '#06B6D4' : node.color;
    ctx.lineWidth = node.id === selectedNode?.id ? 2 : 1;
    ctx.stroke();

    // Draw label (only if zoomed in enough)
    if (globalScale >= 1.5) {
      ctx.font = `${fontSize}px JetBrains Mono, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#D1FAE5';
      ctx.fillText(label, node.x, node.y + nodeRadius + fontSize);
    }
  }, [selectedNode]);

  // Paint link canvas
  const paintLink = useCallback((link: any, ctx: CanvasRenderingContext2D) => {
    const start = link.source;
    const end = link.target;

    // Draw link line
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = `rgba(6, 182, 212, ${Math.min(link.weight / 10, 0.5)})`;
    ctx.lineWidth = Math.min(link.weight / 2, 3);
    ctx.stroke();
  }, []);

  // Update dimensions on resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-cyan-500 animate-pulse text-center">
          <div className="text-6xl mb-4">◉</div>
          <div className="text-sm uppercase tracking-wider">Initializing graph...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex">
      {/* Graph Canvas */}
      <div ref={containerRef} className="flex-1 relative bg-black/20">
        <ForceGraph2D
          ref={graphRef}
          graphData={graphData}
          width={dimensions.width}
          height={dimensions.height}
          nodeLabel={(node: any) => `${node.name} (${node.metadata.memoryCount} memories)`}
          nodeColor={(node: any) => node.color}
          nodeVal={(node: any) => node.size}
          linkWidth={(link: any) => Math.min(link.weight / 2, 3)}
          linkColor={() => 'rgba(6, 182, 212, 0.2)'}
          onNodeClick={handleNodeClick}
          onNodeRightClick={handleNodeRightClick}
          nodeCanvasObject={paintNode}
          linkCanvasObject={paintLink}
          backgroundColor="rgba(0, 0, 0, 0)"
          cooldownTicks={100}
          enableNodeDrag={true}
          enableZoomInteraction={true}
          enablePanInteraction={true}
        />

        {/* Controls Overlay */}
        <div className="absolute top-4 right-4">
          <GraphControls />
        </div>

        {/* Selected Node Info */}
        {selectedNode && (
          <div className="absolute bottom-4 left-4 p-4 border-2 border-cyan-500/50 bg-black/90 backdrop-blur-sm max-w-xs">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="text-cyan-400 font-mono font-bold text-lg">
                  {selectedNode.name}
                </h3>
                <div className="text-xs text-cyan-600 uppercase tracking-wider">
                  {selectedNode.category}
                </div>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="text-cyan-500 hover:text-cyan-400"
              >
                ×
              </button>
            </div>
            <div className="text-sm text-cyan-100/70">
              {selectedNode.metadata.memoryCount} {selectedNode.metadata.memoryCount === 1 ? 'memory' : 'memories'}
            </div>
          </div>
        )}
      </div>

      {/* Sidebar - Memories for selected node */}
      {selectedNode && (
        <div className="w-96 border-l-2 border-cyan-500/30 bg-black/40 backdrop-blur-sm overflow-y-auto p-4">
          <div className="mb-4">
            <h3 className="text-cyan-400 font-mono uppercase tracking-wider text-sm mb-1">
              Memories
            </h3>
            <p className="text-cyan-600 text-xs">
              Tagged with "{selectedNode.name}"
            </p>
          </div>
          <MemoryGrid
            memories={filteredMemories}
            onMemoryClick={setSelectedMemory}
          />
        </div>
      )}

      {/* Memory Detail Modal */}
      {selectedMemory && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedMemory(null)}
          title="Memory Details"
          size="lg"
        >
          <MemoryDetail
            memory={selectedMemory}
            onClose={() => setSelectedMemory(null)}
          />
        </Modal>
      )}
    </div>
  );
}
