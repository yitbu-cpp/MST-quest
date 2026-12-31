import { describe, expect, it } from "vitest";
import {
  analyzeMSTSelection,
  getMinimumSpanningTreeWeight,
  generateLevelGraph,
  type GraphEdge,
  type GraphNode,
} from "./mst";

const nodes: GraphNode[] = [{ id: "A" }, { id: "B" }, { id: "C" }];
const edges: GraphEdge[] = [
  { id: "AB", a: "A", b: "B", weight: 1 },
  { id: "BC", a: "B", b: "C", weight: 2 },
  { id: "AC", a: "A", b: "C", weight: 4 },
];

describe("MST engine", () => {
  it("calculates the minimum spanning tree weight with Kruskal's algorithm", () => {
    expect(getMinimumSpanningTreeWeight(nodes, edges)).toBe(3);
  });

  it("returns null when the graph itself is disconnected", () => {
    expect(
      getMinimumSpanningTreeWeight(nodes, [
        { id: "AB", a: "A", b: "B", weight: 1 },
      ]),
    ).toBeNull();
  });

  it("accepts a correct minimum spanning tree", () => {
    const result = analyzeMSTSelection(nodes, edges, ["AB", "BC"]);
    expect(result.status).toBe("correct");
    expect(result.totalWeight).toBe(3);
    expect(result.minimumWeight).toBe(3);
  });

  it("rejects a spanning tree that is connected but not minimum", () => {
    const result = analyzeMSTSelection(nodes, edges, ["AB", "AC"]);
    expect(result.status).toBe("not_minimum");
    expect(result.totalWeight).toBe(5);
    expect(result.minimumWeight).toBe(3);
  });

  it("detects cycles", () => {
    const result = analyzeMSTSelection(nodes, edges, ["AB", "BC", "AC"]);
    expect(result.status).toBe("cycle");
    expect(result.cycleEdgeIds).toEqual(["AC"]);
  });

  it("reports disconnected components", () => {
    const result = analyzeMSTSelection(nodes, edges, ["AB"]);
    expect(result.status).toBe("disconnected");
    expect(result.disconnectedGroups).toHaveLength(2);
  });

  it("rejects an unknown edge id instead of silently accepting it", () => {
    expect(() => analyzeMSTSelection(nodes, edges, ["UNKNOWN"])).toThrow(
      "Unknown edge: UNKNOWN",
    );
  });
});


describe("endless level graph generator", () => {
  it("preserves the original first challenge", () => {
    const graph = generateLevelGraph(1);
    expect(graph.nodes).toHaveLength(6);
    expect(graph.edges).toHaveLength(10);
    expect(analyzeMSTSelection(graph.nodes, graph.edges, ["DE", "BC", "AC", "BD", "EF"]).status).toBe("correct");
  });

  it("generates the same graph for the same level", () => {
    expect(generateLevelGraph(12)).toEqual(generateLevelGraph(12));
  });

  it("increases graph size as levels progress", () => {
    expect(generateLevelGraph(1).nodes).toHaveLength(6);
    expect(generateLevelGraph(5).nodes).toHaveLength(7);
    expect(generateLevelGraph(9).nodes).toHaveLength(8);
  });

  it("keeps every generated graph connected and solvable", () => {
    for (const level of [2, 3, 4, 5, 8, 12, 20, 50, 100]) {
      const graph = generateLevelGraph(level);
      expect(getMinimumSpanningTreeWeight(graph.nodes, graph.edges)).not.toBeNull();
    }
  });
  it("rejects duplicate selected edge IDs as a cycle instead of double-counting them", () => {
    const result = analyzeMSTSelection(nodes, edges, ["AB", "AB"]);
    expect(result.status).toBe("cycle");
    expect(result.totalWeight).toBe(2);
  });

  it("keeps generated graphs structurally valid across the progression range", () => {
    for (let level = 1; level <= 200; level += 1) {
      const graph = generateLevelGraph(level);
      const nodeIds = graph.nodes.map((node) => node.id);
      const edgeIds = graph.edges.map((edge) => edge.id);
      const knownNodes = new Set(nodeIds);

      expect(new Set(nodeIds).size).toBe(nodeIds.length);
      expect(new Set(edgeIds).size).toBe(edgeIds.length);
      expect(graph.edges.length).toBeGreaterThanOrEqual(graph.nodes.length - 1);

      for (const edge of graph.edges) {
        expect(knownNodes.has(edge.a)).toBe(true);
        expect(knownNodes.has(edge.b)).toBe(true);
        expect(edge.a).not.toBe(edge.b);
        expect(Number.isInteger(edge.weight)).toBe(true);
        expect(edge.weight).toBeGreaterThan(0);
      }

      expect(getMinimumSpanningTreeWeight(graph.nodes, graph.edges)).not.toBeNull();
    }
  });

  it("keeps graph size and edge count non-decreasing after the first challenge", () => {
    let previous = generateLevelGraph(2);
    for (let level = 3; level <= 200; level += 1) {
      const current = generateLevelGraph(level);
      expect(current.nodes.length).toBeGreaterThanOrEqual(previous.nodes.length);
      expect(current.edges.length).toBeGreaterThanOrEqual(previous.edges.length);
      previous = current;
    }
  });

  it("produces a repeatable challenge and answer key for each level", () => {
    for (const level of [1, 2, 5, 9, 20, 50, 100, 200]) {
      const first = generateLevelGraph(level);
      const second = generateLevelGraph(level);
      expect(second).toEqual(first);
      const minimum = getMinimumSpanningTreeWeight(first.nodes, first.edges);
      expect(minimum).not.toBeNull();
      expect(analyzeMSTSelection(first.nodes, first.edges, first.edges.map((edge) => edge.id))
        .status).not.toBe("correct");
    }
  });

  it("rejects invalid level numbers", () => {
    for (const level of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => generateLevelGraph(level)).toThrow("Level must be a positive integer.");
    }
  });

});
