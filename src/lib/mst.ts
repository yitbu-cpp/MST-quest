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
  else if (disconnectedGroups.length > 1) status = "disconnected";
  else if (selectedEdges.length < nodes.length - 1) status = "too_few";
  else if (selectedEdges.length > nodes.length - 1) status = "too_many";
  else if (minimumWeight === null || totalWeight !== minimumWeight) status = "not_minimum";
  else status = "correct";

  return { status, totalWeight, minimumWeight: minimumWeight ?? 0, cycleEdgeIds, disconnectedGroups };
}


export type GameNode = GraphNode & { x: number; y: number };
export type LevelGraph = { nodes: GameNode[]; edges: GraphEdge[] };

// Deterministic per level: everyone receives the same graph at a given level.
export function generateLevelGraph(level: number): LevelGraph {
  if (!Number.isInteger(level) || level < 1) throw new Error("Level must be a positive integer.");
  const count = Math.min(6 + Math.floor((level - 1) / 4), 12);
  const extraEdges = Math.min(Math.floor(level / 2) + 2, Math.floor(count * (count - 1) / 2) - (count - 1));
  const width = 590;
  const height = 370;
  const centerX = width / 2;
  const centerY = height / 2;
  const radiusX = Math.min(235, 75 + count * 13);
  const radiusY = Math.min(145, 45 + count * 8);
  const nodes: GameNode[] = Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / count;
    return {
      id: String.fromCharCode(65 + i),
      x: Math.round(centerX + radiusX * Math.cos(angle)),
      y: Math.round(centerY + radiusY * Math.sin(angle)),
    };
  });
  if (level === 1) {
    return {
      nodes: [
        { id: "A", x: 70, y: 105 }, { id: "B", x: 250, y: 45 },
        { id: "C", x: 430, y: 115 }, { id: "D", x: 145, y: 300 },
        { id: "E", x: 350, y: 300 }, { id: "F", x: 515, y: 245 },
      ],
      edges: [
        { id: "AC", a: "A", b: "C", weight: 3 }, { id: "BC", a: "B", b: "C", weight: 2 },
        { id: "AB", a: "A", b: "B", weight: 4 }, { id: "BD", a: "B", b: "D", weight: 5 },
        { id: "CD", a: "C", b: "D", weight: 6 }, { id: "CE", a: "C", b: "E", weight: 7 },
        { id: "DE", a: "D", b: "E", weight: 1 }, { id: "DF", a: "D", b: "F", weight: 8 },
        { id: "EF", a: "E", b: "F", weight: 4 }, { id: "BE", a: "B", b: "E", weight: 9 },
      ],
    };
  }

  let seed = (level * 2654435761) >>> 0;
  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const pairs = new Map<string, { a: string; b: string }>();
  // A chain guarantees connectivity before additional edges are added.
  for (let i = 0; i < count - 1; i++) {
    const a = nodes[i].id;
    const b = nodes[i + 1].id;
    pairs.set(a + b, { a, b });
  }
  while (pairs.size < count - 1 + extraEdges) {
    const i = Math.floor(random() * count);
    const j = Math.floor(random() * count);
    if (i === j) continue;
    const a = nodes[Math.min(i, j)].id;
    const b = nodes[Math.max(i, j)].id;
    pairs.set(a + b, { a, b });
  }
  const edges = [...pairs.values()].map(({ a, b }) => ({
    id: a + b,
    a,
    b,
    weight: 1 + Math.floor(random() * (level + count + 4)),
  }));
  return { nodes, edges };
}
