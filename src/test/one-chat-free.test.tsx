import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { SignupForm, NEWSLETTER_CONSENT_WORDING } from "@/components/SignupForm";
import OneChat from "@/pages/OneChat";
import { ONE_CHAT_DOWNLOAD } from "@/lib/oneChat";
import { SIGHT_URL } from "@/lib/catalog";
import { headFor } from "@/seo/head";
import { PAGES } from "@/lib/pages";
import { readFileSync } from "node:fs";
import { pageFaults, readPage } from "../../scripts/audit-pages.mjs";

const invoke = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { functions: { invoke: (...args: unknown[]) => invoke(...args) } },
}));
vi.mock("@/tracking", () => ({ Price: () => null, trackForm: vi.fn(), useProductView: vi.fn() }));
vi.mock("@/lib/usePage", () => ({ usePage: vi.fn() }));
afterEach(cleanup);
beforeEach(() => {
  invoke.mockReset();
  invoke.mockResolvedValue({ data: { ok: true }, error: null });
});
const form = () => render(<SignupForm context="free:one-chat" ctaLabel="Get the folder free" download={ONE_CHAT_DOWNLOAD} />);

describe("One Chat is free", () => {
  it("offers the folder, with no paid, refund or film flow, and points to SIGHT", () => {
    const { container } = render(
      <MemoryRouter initialEntries={["/one-chat"]}>
        <Routes><Route element={<Layout />}><Route path="/one-chat" element={<OneChat />} /></Route></Routes>
      </MemoryRouter>,
    );
    expect(screen.getByRole("button", { name: "Get the folder free" })).toBeVisible();
    expect(screen.getByRole("main").textContent).not.toMatch(/\$\d|₹|refund|film|buy|waiting list/i);
    const footerLink = container.querySelector('footer a[href="/one-chat"]')!;
    expect(footerLink).toHaveTextContent("Free");
    expect(footerLink).not.toHaveTextContent(/\$\d|₹|Rs\s*[\d,]+/);
    const parsedPage = () => readPage(`<div id="root">${container.innerHTML}</div>`, "/one-chat");
    expect(pageFaults(parsedPage())).not.toContain("/one-chat: prices the free starter in a shared link");
    // The audit must catch the original failure outside main, not other products' legitimate footer prices.
    footerLink.querySelector(".tabular-nums")!.textContent = "$19";
    expect(pageFaults(parsedPage())).toContain("/one-chat: prices the free starter in a shared link");
    expect(screen.getAllByRole("link", { name: /See SIGHT/i }).every((a) => a.getAttribute("href") === SIGHT_URL)).toBe(true);
    const html = headFor(readFileSync("index.html", "utf8"), "/one-chat", PAGES["/one-chat"], []);
    expect(html).not.toContain('"@type":"Product"');
    expect(html).not.toContain("$19");
  });
  it.each([false, true])("delivers immediately with optional marketing consent %s", async (optIn) => {
    const user = userEvent.setup();
    form();
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    expect(screen.queryByRole("link", { name: /Download the starter/ })).toBeNull();
    await user.type(screen.getByRole("textbox"), "folder@example.com");
    if (optIn) await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.getByRole("link", { name: "Download the starter folder" })).toHaveAttribute("href", ONE_CHAT_DOWNLOAD.url));
    expect(invoke).toHaveBeenCalledWith("workbook-signup", { body: expect.objectContaining({
      email: "folder@example.com", marketingConsent: optIn, source: "free:one-chat",
      consentWording: expect.stringContaining(NEWSLETTER_CONSENT_WORDING),
    }) });
    expect(screen.getByRole("link", { name: "See SIGHT" })).toHaveAttribute("href", SIGHT_URL);
  });
  it("rejects an invalid email and permits retry when recording fails", async () => {
    const user = userEvent.setup();
    form();
    await user.click(screen.getByRole("button"));
    expect(invoke).not.toHaveBeenCalled();
    await user.type(screen.getByRole("textbox"), "folder@example.com");
    invoke.mockResolvedValueOnce({ data: null, error: new Error("offline") });
    await user.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("did not go through"));
    expect(screen.queryByRole("link", { name: /Download the starter/ })).toBeNull();
    await user.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.getByRole("link", { name: /Download the starter/ })).toBeVisible());
  });
});
