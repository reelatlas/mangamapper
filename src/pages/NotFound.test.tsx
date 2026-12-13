import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import NotFound from "./NotFound";

// NotFound logs to console.error on mount by design; keep test output clean.
beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

describe("NotFound", () => {
  it("renders for an unmatched route", () => {
    render(
      <MemoryRouter initialEntries={["/definitely-not-a-route"]}>
        <NotFound />
      </MemoryRouter>,
    );
    expect(screen.getByText("/definitely-not-a-route does not exist")).toBeInTheDocument();
  });

  it("offers a link back into the app", () => {
    render(
      <MemoryRouter initialEntries={["/nope"]}>
        <NotFound />
      </MemoryRouter>,
    );
    // the header renders here too since it needs no auth context (RM58 call 2), so the card's own link is named
    const link = screen.getByRole("link", { name: "> return_home" });
    expect(link).toHaveAttribute("href", "/");
  });
});
