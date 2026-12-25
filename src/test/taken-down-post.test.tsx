import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import BlogPost from "@/pages/BlogPost";

const answer = vi.hoisted(() => ({ value: { data: null as unknown, error: null as unknown } }));
vi.mock("@/integrations/supabase/client", () => {
  const q: Record<string, unknown> = { then: (done: (v: unknown) => void) => done(answer.value) };
  for (const m of ["select", "eq", "neq", "limit", "maybeSingle"]) q[m] = () => q;
  return { supabase: { from: () => q } };
});

const open = () => render(<MemoryRouter initialEntries={["/blog/hackathon-journey"]}><Routes><Route path="/blog/:slug" element={<BlogPost />} /></Routes></MemoryRouter>);
afterEach(cleanup);

it("a post taken down in /admin is gone for readers, though the site was built with it", async () => {
  answer.value = { data: null, error: null };
  open();
  expect(await screen.findByText("wandered off.")).toBeTruthy();
  expect(document.body.textContent).not.toContain("Team 173, Aqualoop");
});

it("the built copy stands in while the database cannot answer", async () => {
  answer.value = { data: null, error: new Error("offline") };
  open();
  await new Promise((r) => setTimeout(r, 50));
  expect(document.body.textContent).toContain("Team 173, Aqualoop");
});
