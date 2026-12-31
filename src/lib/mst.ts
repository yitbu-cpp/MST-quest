export type GraphNode = { id: string };
export type GraphEdge = { id: string; a: string; b: string; weight: number };

export type MSTAnalysis = {
  status: "too_few" | "too_many" | "cycle" | "disconnected" | "not_minimum" | "correct";
  totalWeight: number;
  minimumWeight: number;
  cycleEdgeIds: string[];
  disconnectedGroups: string[][];
};

function createDisjointSet(ids: string[]) {
  const parent = new Map(ids.map((id) => [id, id]));
  const find = (id: string): string => {
    const current = parent.get(id);
    if (current === undefined) throw new Error(`Unknown vertex: ${id}`);
    if (current !== id) {
      const root = find(current);
      parent.set(id, root);
      return root;
    }
    return id;
  };
  const join = (a: string, b: string) => {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA === rootB) return false;
    parent.set(rootA, rootB);
    return true;
  };
  return { find, join };
}

export function getMinimumSpanningTreeWeight(nodes: GraphNode[], edges: GraphEdge[]) {
  const sets = createDisjointSet(nodes.map((node) => node.id));
  let weight = 0;
  let accepted = 0;

  for (const edge of [...edges].sort((a, b) => a.weight - b.weight)) {
    if (sets.join(edge.a, edge.b)) {
      weight += edge.weight;
      accepted += 1;
      if (accepted === nodes.length - 1) break;
    }
  }

  return accepted === nodes.length - 1 ? weight : null;
}

export function analyzeMSTSelection(
  nodes: GraphNode[],
  edges: GraphEdge[],
  selectedIds: string[],
): MSTAnalysis {
  const selectedEdges = selectedIds.map((id) => {
    const edge = edges.find((candidate) => candidate.id === id);
    if (!edge) throw new Error(`Unknown edge: ${id}`);
    return edge;
  });

  const sets = createDisjointSet(nodes.map((node) => node.id));
  const cycleEdgeIds: string[] = [];
  let totalWeight = 0;

  for (const edge of selectedEdges) {
    totalWeight += edge.weight;
    if (!sets.join(edge.a, edge.b)) cycleEdgeIds.push(edge.id);
  }

  const groups = new Map<string, string[]>();
  for (const node of nodes) {
    const root = sets.find(node.id);
    groups.set(root, [...(groups.get(root) ?? []), node.id]);
  }
  const disconnectedGroups = [...groups.values()];
  const minimumWeight = getMinimumSpanningTreeWeight(nodes, edges);

  let status: MSTAnalysis["status"];
  if (cycleEdgeIds.length > 0) status = "cycle";
  else if (selectedEdges.length < nodes.length - 1) status = "too_few";
  else if (selectedEdges.length > nodes.length - 1) status = "too_many";
  else if (disconnectedGroups.length > 1) status = "disconnected";
  else if (minimumWeight === null || totalWeight !== minimumWeight) status = "not_minimum";
  else status = "correct";

  return { status, totalWeight, minimumWeight: minimumWeight ?? 0, cycleEdgeIds, disconnectedGroups };
}
