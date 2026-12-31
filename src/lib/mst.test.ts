import { describe, expect, it } from "vitest";
import {
  analyzeMSTSelection,
  getMinimumSpanningTreeWeight,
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
