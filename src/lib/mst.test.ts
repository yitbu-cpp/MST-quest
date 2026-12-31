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
});
