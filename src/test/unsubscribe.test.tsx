import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Unsubscribe from "@/pages/Unsubscribe";

const open = (search: string) => {
  window.history.replaceState(null, "", `/unsubscribe${search}`);
  render(<MemoryRouter><Unsubscribe /></MemoryRouter>);
};
const answer = (status: number, body: unknown) => {
  const calls: [string, string | undefined][] = [];
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    calls.push([url, init?.method]);
    return Promise.resolve(Response.json(body, { status }));
  });
  return calls;
};
const press = () => act(async () => void fireEvent.click(screen.getByRole("button", { name: "Stop these emails" })));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("the unsubscribe page", () => {
  it("stops the emails with one press, and not before it", async () => {
    const calls = answer(200, { state: "stopped" });
    open("?u=tok-1");
    expect(calls).toEqual([]);
    // Buyers of every product get these emails, not only of One Chat.
    expect(screen.getByText(/because you bought something from me on this site/)).toBeVisible();
    await press();
    expect(calls).toEqual([["/api/unsubscribe?u=tok-1", "POST"]]);
    expect(screen.getByText("Stopped.")).toBeVisible();
  });

  it.each([[404, { state: "unknown" }, /does not belong to anybody/], [503, { state: "unavailable" }, /did not go through/]])("a %s says so and keeps the button", async (status, body, words) => {
    answer(status, body);
    open("?u=tok-1");
    await press();
    expect(screen.getByRole("status").textContent).toMatch(words);
    expect(screen.queryByText("Stopped.")).toBeNull();
    expect(screen.getByRole("button", { name: "Stop these emails" })).toBeEnabled();
  });

  it("without a link shows how, and no button that does nothing", () => {
    open("");
    expect(screen.getByText(/unsubscribe link at the bottom/)).toBeVisible();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
