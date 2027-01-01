import { describe, it, expect, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { renderWithProviders } from "@/test/utils";
import About from "./About";

// renderWithProviders -> AuthProvider -> supabase client, which opens a network client
// at import time. vi.mock is hoisted above imports, so the stub is pulled in
// lazily inside the (async) factory. It lives in a leaf module with no app
// imports -- importing test/utils here would cycle back through this mock.
vi.mock("@/integrations/supabase/client", async () => {
  const { supabaseAuthStub } = await import("@/test/supabase-stub");
  return { supabase: supabaseAuthStub() };
});

describe("About page", () => {
  // Exercises the full UI stack under React 19: lucide-react icons, Radix
  // Collapsible, shadcn components and the Header.
  it("mounts the page and its header without crashing", () => {
    renderWithProviders(<About />, { route: "/about" });
    expect(screen.getAllByRole("link").length).toBeGreaterThan(0);
  });

  it("renders its section headers", () => {
    renderWithProviders(<About />, { route: "/about" });
    for (const label of ["welcome", "features", "why_build", "built_with"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });

  // G16: the site credits the sources its catalog leans on, each a link out,
  // and a press on a link never folds the section it stands in.
  it("credits its sources by name, each with its link", () => {
    renderWithProviders(<About />, { route: "/about" });
    fireEvent.click(screen.getByText("sources"));
    for (const [name, host] of [
      ["anilist", "anilist.co"],
      ["anime filler list", "animefillerlist.com"],
      ["anime filler guide", "animefillerguide.com"],
      ["fandom wikis", "fandom.com"],
      ["wikipedia", "wikipedia.org"],
      ["mangaupdates", "mangaupdates.com"],
      ["cc by-sa 4.0", "creativecommons.org"],
    ]) {
      for (const link of screen.getAllByRole("link", { name })) {
        expect(new URL(link.getAttribute("href")!).hostname).toMatch(new RegExp(`(^|\\.)${host.replace(/\./g, "\\.")}$`));
      }
    }
    fireEvent.click(screen.getByRole("link", { name: "anilist" }));
    expect(screen.getByRole("link", { name: "anilist" })).toBeInTheDocument();
  });
});
