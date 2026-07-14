import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getMapSegmentIds } from "./map.ts";
import type { MetroLine } from "../data/types.ts";

function fakeLine(partial: Partial<MetroLine> & Pick<MetroLine, "id" | "segments">): MetroLine {
  return {
    operatorId: "BJS",
    operatorName: "test",
    lineId: "X",
    lineName: "X",
    color: "#000",
    stations: [],
    ...partial,
  };
}

describe("getMapSegmentIds", () => {
  it("closes loop lines when mapSegments absent", () => {
    const ids = ["a", "b", "c"];
    const line = fakeLine({ id: "BJ-2", isLoop: true, segments: [ids] });
    assert.deepEqual(getMapSegmentIds(line), [["a", "b", "c", "a"]]);
  });

  it("prefers explicit mapSegments", () => {
    const line = fakeLine({
      id: "BJ-2",
      isLoop: true,
      segments: [["a", "b"]],
      mapSegments: [["a", "b", "a"]],
    });
    assert.deepEqual(getMapSegmentIds(line), [["a", "b", "a"]]);
  });

  it("leaves non-loop corridors open", () => {
    const line = fakeLine({ id: "BJ-1", segments: [["a", "b", "c"]] });
    assert.deepEqual(getMapSegmentIds(line), [["a", "b", "c"]]);
  });
});
