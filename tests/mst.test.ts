import { describe, expect, it } from "vitest";
import {
  analyzeMSTSelection,
  getMinimumSpanningTreeWeight,
  type GraphEdge,
  type GraphNode,
} from "../src/lib/mst";

const nodes: GraphNode[] = ["A", "B", "C", "D"].map((id) => ({ id }));
const edges: GraphEdge[] = [
  { id: "AB", a: "A", b: "B", weight: 1 },
  { id: "BC", a: "B", b: "C", weight: 2 },
  { id: "CD", a: "C", b: "D", weight: 3 },
  { id: "AD", a: "A", b: "D", weight: 8 },
  { id: "AC", a: "A", b: "C", weight: 5 },
  { id: "BD", a: "B", b: "D", weight: 6 },
];

describe("MST evaluation suite", () => {
  it("finds the correct minimum spanning tree weight", () => {
    expect(getMinimumSpanningTreeWeight(nodes, edges)).toBe(6);
  });

  it("accepts a correct MST", () => {
    const result = analyzeMSTSelection(nodes, edges, ["AB", "BC", "CD"]);
    expect(result.status).toBe("correct");
    expect(result.totalWeight).toBe(6);
    expect(result.minimumWeight).toBe(6);
  });

  it("accepts a different MST when equal-weight alternatives exist", () => {
    const equalEdges = [
      ...edges,
      { id: "AD2", a: "A", b: "D", weight: 3 },
    ];
    const result = analyzeMSTSelection(nodes, equalEdges, ["AB", "BC", "AD2"]);
    expect(result.status).toBe("correct");
    expect(result.totalWeight).toBe(6);
  });

  it("rejects a selection with too few edges", () => {
    expect(analyzeMSTSelection(nodes, edges, ["AB", "BC"]).status).toBe("too_few");
  });

  it("detects a cycle", () => {
    const result = analyzeMSTSelection(nodes, edges, ["AB", "BC", "AC"]);
    expect(result.status).toBe("cycle");
    expect(result.cycleEdgeIds).toContain("AC");
  });

  it("detects disconnected groups", () => {
    const result = analyzeMSTSelection(nodes, edges, ["AB", "CD"]);
    expect(result.status).toBe("disconnected");
    expect(result.disconnectedGroups).toHaveLength(2);
  });

  it("rejects a valid but heavier spanning tree", () => {
    const result = analyzeMSTSelection(nodes, edges, ["AB", "BC", "AD"]);
    expect(result.status).toBe("not_minimum");
    expect(result.totalWeight).toBe(11);
    expect(result.minimumWeight).toBe(6);
  });

  it("returns null when the available graph cannot connect every vertex", () => {
    const disconnectedEdges = edges.filter((edge) => edge.id !== "AD" && edge.id !== "AC" && edge.id !== "BD");
    expect(getMinimumSpanningTreeWeight(nodes, disconnectedEdges)).toBe(6);
    expect(getMinimumSpanningTreeWeight(nodes, disconnectedEdges.filter((edge) => edge.id !== "CD"))).toBeNull();
  });

  it("does not mutate the supplied edge list while sorting", () => {
    const input = [...edges];
    getMinimumSpanningTreeWeight(nodes, input);
    expect(input.map((edge) => edge.id)).toEqual(edges.map((edge) => edge.id));
  });

  it("throws a clear error for an unknown selected edge", () => {
    expect(() => analyzeMSTSelection(nodes, edges, ["NOPE"])).toThrow("Unknown edge: NOPE");
  });
});
