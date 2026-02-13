import { GraphData, GraphNode, GraphLink, TagWithCategory, MemoryTag } from '../lib/types';

/**
 * Build graph data from tags and memory-tag relationships
 */
export function buildGraphData(
  tags: TagWithCategory[],
  memoryTags: MemoryTag[]
): GraphData {
  // Build nodes from tags
  const nodes: GraphNode[] = tags.map((tag) => ({
    id: tag.id,
    type: 'tag' as const,
    name: tag.name,
    category: tag.category.name,
    color: tag.category.color,
    size: Math.max(5, tag.usage_count * 2), // Minimum size 5, scale by usage
    metadata: {
      memoryCount: tag.usage_count,
      categoryId: tag.category_id,
    },
  }));

  // Calculate links from shared memories
  const links = calculateSharedMemoryLinks(memoryTags);

  return { nodes, links };
}

/**
 * Calculate graph links based on tags that share memories
 * Tags that appear together in memories will be connected
 */
export function calculateSharedMemoryLinks(memoryTags: MemoryTag[]): GraphLink[] {
  // Group tags by memory
  const memoryToTags: Record<string, string[]> = {};

  memoryTags.forEach(({ memory_id, tag_id }) => {
    if (!memoryToTags[memory_id]) {
      memoryToTags[memory_id] = [];
    }
    memoryToTags[memory_id].push(tag_id);
  });

  // Build links between tags that co-occur in memories
  const linkMap: Record<string, { weight: number; memories: string[] }> = {};

  Object.entries(memoryToTags).forEach(([memoryId, tagIds]) => {
    // Create links between all pairs of tags in this memory
    for (let i = 0; i < tagIds.length; i++) {
      for (let j = i + 1; j < tagIds.length; j++) {
        // Create consistent key (sorted tag IDs)
        const key = [tagIds[i], tagIds[j]].sort().join('-');

        if (!linkMap[key]) {
          linkMap[key] = { weight: 0, memories: [] };
        }

        linkMap[key].weight += 1;
        linkMap[key].memories.push(memoryId);
      }
    }
  });

  // Convert to GraphLink array
  return Object.entries(linkMap).map(([key, data]) => {
    const [source, target] = key.split('-');
    return {
      source,
      target,
      weight: data.weight,
      sharedMemories: data.memories,
    };
  });
}

/**
 * Filter graph data by active categories
 */
export function filterGraphByCategories(
  graphData: GraphData,
  activeCategoryIds: string[]
): GraphData {
  if (activeCategoryIds.length === 0) {
    return graphData; // No filter applied
  }

  // Filter nodes
  const filteredNodes = graphData.nodes.filter((node) =>
    activeCategoryIds.includes(node.metadata.categoryId || '')
  );

  // Create set of filtered node IDs for quick lookup
  const nodeIds = new Set(filteredNodes.map((n) => n.id));

  // Filter links - only keep links where both nodes are in filtered set
  const filteredLinks = graphData.links.filter(
    (link) =>
      nodeIds.has(link.source.toString()) && nodeIds.has(link.target.toString())
  );

  return {
    nodes: filteredNodes,
    links: filteredLinks,
  };
}

/**
 * Find nodes connected to a specific node
 */
export function getConnectedNodes(
  graphData: GraphData,
  nodeId: string
): GraphNode[] {
  const connectedIds = new Set<string>();

  // Find all links involving this node
  graphData.links.forEach((link) => {
    const sourceId = link.source.toString();
    const targetId = link.target.toString();

    if (sourceId === nodeId) {
      connectedIds.add(targetId);
    } else if (targetId === nodeId) {
      connectedIds.add(sourceId);
    }
  });

  // Return connected nodes
  return graphData.nodes.filter((node) => connectedIds.has(node.id));
}

/**
 * Get subgraph containing only a node and its direct connections
 */
export function getNodeSubgraph(
  graphData: GraphData,
  nodeId: string
): GraphData {
  const connectedNodes = getConnectedNodes(graphData, nodeId);
  const centralNode = graphData.nodes.find((n) => n.id === nodeId);

  if (!centralNode) {
    return { nodes: [], links: [] };
  }

  // Include the central node + connected nodes
  const subgraphNodes = [centralNode, ...connectedNodes];
  const nodeIds = new Set(subgraphNodes.map((n) => n.id));

  // Include links between these nodes
  const subgraphLinks = graphData.links.filter((link) => {
    const sourceId = link.source.toString();
    const targetId = link.target.toString();
    return nodeIds.has(sourceId) && nodeIds.has(targetId);
  });

  return {
    nodes: subgraphNodes,
    links: subgraphLinks,
  };
}

/**
 * Search nodes by name
 */
export function searchNodes(
  graphData: GraphData,
  query: string
): GraphNode[] {
  const lowerQuery = query.toLowerCase().trim();

  if (!lowerQuery) return [];

  return graphData.nodes.filter((node) =>
    node.name.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Get nodes sorted by usage count
 */
export function getTopNodes(graphData: GraphData, limit: number = 10): GraphNode[] {
  return [...graphData.nodes]
    .sort((a, b) => b.metadata.memoryCount - a.metadata.memoryCount)
    .slice(0, limit);
}

/**
 * Calculate graph statistics
 */
export function calculateGraphStats(graphData: GraphData) {
  const totalNodes = graphData.nodes.length;
  const totalLinks = graphData.links.length;
  const totalMemories = graphData.nodes.reduce(
    (sum, node) => sum + node.metadata.memoryCount,
    0
  );

  // Count nodes by category
  const categoryCounts: Record<string, number> = {};
  graphData.nodes.forEach((node) => {
    const category = node.category || 'Uncategorized';
    categoryCounts[category] = (categoryCounts[category] || 0) + 1;
  });

  // Find most connected node
  const connectionCounts: Record<string, number> = {};
  graphData.links.forEach((link) => {
    const sourceId = link.source.toString();
    const targetId = link.target.toString();

    connectionCounts[sourceId] = (connectionCounts[sourceId] || 0) + 1;
    connectionCounts[targetId] = (connectionCounts[targetId] || 0) + 1;
  });

  const mostConnectedNodeId = Object.entries(connectionCounts).sort(
    ([, a], [, b]) => b - a
  )[0]?.[0];

  const mostConnectedNode = graphData.nodes.find(
    (n) => n.id === mostConnectedNodeId
  );

  return {
    totalNodes,
    totalLinks,
    totalMemories,
    categoryCounts,
    mostConnectedNode,
    averageConnections: totalLinks > 0 ? (totalLinks * 2) / totalNodes : 0,
  };
}
