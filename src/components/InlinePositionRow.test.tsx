import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import type { AnimeSeries, MappingSummary } from "@/types/anime";
import type { InlineField, PositionLookup } from "@/hooks/usePositionLookup";
import { InlinePositionRow } from "./InlinePositionRow";

// The card's manga column says which state a series is in, in the registry's words (RM80 rows 4 and 5). The browser
// fixture has no loosely mapped series, so the loose state is held here, beside the two states it must not be.

const dash: InlineField = { display: "—", isDriver: false, isDerived: false, isNull: true, editable: false, maxCh: 1 };
const lookup = {
  fields: { ep: { ...dash, display: "12", isNull: false }, vol: dash, ch: dash },
  result: null,
  exploring: false,
} as unknown as PositionLookup;
const anime = (mappingMode: "chapter" | "loose") =>
  ({ title: "Loose Example", totalEpisodes: 12, totalVolumes: null, totalChapters: null, mappingMode }) as unknown as AnimeSeries;
const noPosition = { latestKnown: null } as unknown as MappingSummary;

const row = (mappingMode: "chapter" | "loose", hasSource: boolean) =>
  render(<InlinePositionRow anime={anime(mappingMode)} mapping={noPosition} lookup={lookup} hasSource={hasSource} />);

describe("InlinePositionRow's manga column", () => {
  it("says // loosely_mapped on a loosely mapped series, the registry's Loosely mapped (RM80 row 5)", () => {
    row("loose", true);
    expect(screen.getByText("// loosely_mapped")).toBeInTheDocument();
    expect(screen.queryByText("// loose_adaptation")).toBeNull();
    expect(screen.queryByText("// mapping_pending")).toBeNull();
  });

  it("says // mapping_pending, not loosely_mapped, on a chapter-mapped series with no position yet", () => {
    row("chapter", true);
    expect(screen.getByText("// mapping_pending")).toBeInTheDocument();
    expect(screen.queryByText("// loosely_mapped")).toBeNull();
  });

  it("says // nothing_to_map on a series with nothing to map, loose or not (RM80 row 4)", () => {
    row("loose", false);
    expect(screen.getByText("// nothing_to_map")).toBeInTheDocument();
    expect(screen.queryByText("// loosely_mapped")).toBeNull();
  });
});
