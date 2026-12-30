import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { isCall, PACK_UPGRADE, productForSale, PRODUCTS_FOR_SALE, type OrderId, type ProductId } from "@/lib/productsForSale";
import { orderTags } from "@/tracking/attribution";
import { newId, track, trackingOn } from "@/tracking/track";

/**
 * The checkout in the browser: Razorpay's window on this site's own pages. The server (api/pay) picks the price, checks the payment and
 * hands out the buyer's link; nothing here is trusted. No sale is reported to Meta from here (docs/tracking/server-purchase.md).
 *
 * The payment is kept in this browser the moment the window says "paid", so a reload or a failed check leads back to the check or to the
 * order, never to a second payment.
 */
interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}
interface RazorpayFailure {
  error?: { code?: string; reason?: string; step?: string };
}
type RazorpayCtor = new (options: Record<string, unknown>) => { open: () => void; on: (event: string, cb: (r?: RazorpayFailure) => void) => void };
const razorpayWindow = () => (window as unknown as { Razorpay?: RazorpayCtor }).Razorpay;

export const buyPath = (id: OrderId) => `/buy/${id}`;

let script: Promise<void> | null = null;
function loadWindow(): Promise<void> {
  if (razorpayWindow()) return Promise.resolve();
  script ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      script = null;
      s.remove();
      reject(new Error("the payment window was blocked"));
    };
    document.head.appendChild(s);
  });
  return script;
}

/**
 * What the window shows. INR: the UPI apps first (on a phone one tap opens the app, on a desktop the QR code), every other method below.
 * Any other currency: cards, the only way a buyer abroad can pay on this account.
 */
export function windowDisplay(currency: string): Record<string, unknown> {
  if (currency === "INR") {
    return {
      blocks: { upi_apps: { name: "Pay with a UPI app", instruments: [{ method: "upi", flows: ["intent", "qr"], apps: ["google_pay", "phonepe", "paytm"] }] } },
      sequence: ["block.upi_apps"],
      preferences: { show_default_blocks: true },
    };
  }
  return {
    blocks: { cards: { name: "Pay by card", instruments: [{ method: "card" }] } },
    sequence: ["block.cards"],
    preferences: { show_default_blocks: false },
  };
}

/** A tester may ask for a currency with ?currency=INR. It counts only in the test shop; on the live site the country decides. */
const askedCurrency = () => new URLSearchParams(window.location.search).get("currency");

/** A product that can be ticked beside another before paying. `total` is both together. */
export interface AddOn {
  id: ProductId;
  name: string;
  line: string;
  price: string;
  total: string;
  /** Both together while the product's discount is applied. */
  discounted?: string;
}
/** A lower price this visitor can have with one tap on the payment page. The server says who gets it and when it ends. */
export interface Discount {
  id: string;
  name: string;
  off: string;
  until: string;
  price: string;
}
export type Offers = Record<string, { price: string; open: boolean; discount?: Discount; add_ons?: AddOn[] }>;
/** `test` is true only in the test shop, where the server sells everything for pretend money (docs/checkout.md). */
interface Shop {
  offers: Offers;
  /** What this visitor pays in. The server decides it from the country. */
  currency: string;
  test: boolean;
}
let shopOnce: Promise<Shop> | null = null;
const loadShop = () =>
  (shopOnce ??= fetch(`/api/pay/offers${askedCurrency() ? `?currency=${askedCurrency()}` : ""}`)
    .then(async (r) => {
      const { offers, currency, test } = (await r.json()) as Partial<Shop>;
      if (!r.ok || !offers) throw new Error("no prices");
      return { offers, currency: currency ?? "USD", test: test === true };
    })
    .catch((e) => {
      shopOnce = null;
      throw e;
    }));

interface OffersState {
  offers: Offers | null;
  /** Null until the prices are here. */
  currency: string | null;
  test: boolean;
  failed: boolean;
}
/** Prices stay hidden while they load. After this long the list price shows, and a later answer still replaces it. */
const PRICE_WAIT_MS = 6000;

/** What this visitor pays and what can be bought right now, asked once per page load. */
export function useOffers(): OffersState {
  const [state, setState] = useState<OffersState>({ offers: null, currency: null, test: false, failed: false });
  useEffect(() => {
    let gone = false;
    const slow = setTimeout(() => setState((s) => (s.offers ? s : { ...s, failed: true })), PRICE_WAIT_MS);
    loadShop().then(
      (shop) => !gone && setState({ ...shop, failed: false }),
      () => !gone && setState({ offers: null, currency: null, test: false, failed: true }),
    );
    return () => {
      gone = true;
      clearTimeout(slow);
    };
  }, []);
  return state;
}

/** Where a product's buy button leads, or null while it cannot be bought. In the test shop everything can be. */
export function useBuyAddress(id: ProductId): string | null {
  const { checkoutUrl } = productForSale(id);
  const { offers, test } = useOffers();
  return checkoutUrl ?? (test && offers?.[id]?.open ? buyPath(id) : null);
}

/** The one add-on to show beside a product: the first that can be bought and that this browser has not bought already. */
export function useAddOn(id: ProductId): AddOn | null {
  const { offers } = useOffers();
  return offers?.[id]?.add_ons?.find((a) => !boughtHere(a.id)) ?? null;
}

/** The discount this visitor can apply on a product's payment page, or null. */
export function useDiscount(id: ProductId): Discount | null {
  const { offers } = useOffers();
  return offers?.[id]?.discount ?? null;
}

/** The pack for this buyer: its price, the pack's own, what their products cost on their own and how many count. `least`: the price cannot go lower. */
export interface PackOffer {
  price: string;
  pack: string;
  singles: string;
  least: boolean;
  count: number;
  /** The page was opened from the buyer's email, so everything bought with that address counts. */
  mailbox: boolean;
  /** The price in dollars, for the statistics. */
  usd: number;
}

/** Asks the server for the pack's price with a buyer's order link. No answer counts as no offer. */
export function usePackOffer(order: string | null): { offer: PackOffer | null; loading: boolean; failed: boolean } {
  const [state, setState] = useState<{ offer: PackOffer | null; loading: boolean; failed: boolean }>({ offer: null, loading: order !== null, failed: false });
  useEffect(() => {
    if (order === null) return;
    let gone = false;
    fetch(`/api/pay/upgrade?${order}`, { cache: "no-store" })
      .then(async (r) => {
        const { offer } = (await r.json()) as { offer?: PackOffer | null };
        if (!r.ok) throw new Error("no answer");
        return offer ?? null;
      })
      .then(
        (offer) => !gone && setState({ offer, loading: false, failed: false }),
        () => !gone && setState({ offer: null, loading: false, failed: true }),
      );
    return () => {
      gone = true;
    };
  }, [order]);
  return state;
}

/**
 * The order link an upgrade starts from, handed from the order page to /buy/pack-upgrade. In this browser's storage and never in that page's
 * address, which the trackers read. The browser already keeps the link of every order made in it the same way.
 */
const UPGRADE_FROM = "soa.upgrade";
export function keepUpgradeFrom(order: string) {
  try {
    localStorage.setItem(UPGRADE_FROM, order);
  } catch {
    // Blocked storage: the checkout then says to open it from the order page.
  }
}
export function upgradeFrom(): string | null {
  try {
    return localStorage.getItem(UPGRADE_FROM);
  } catch {
    return null;
  }
}

/** A payment this browser knows of. `order` is the buyer's own link, once the server has checked the payment. */
interface Kept {
  r: RazorpayResponse;
  order?: string;
  /** Ticked beside it and paid with it. */
  addOn?: ProductId;
}
const keyOf = (id: OrderId) => `soa.order.${id}`;
const memory = new Map<string, string>();
const watchers = new Set<() => void>();
function rawKept(id: OrderId): string | null {
  try {
    return localStorage.getItem(keyOf(id)) ?? memory.get(id) ?? null;
  } catch {
    return memory.get(id) ?? null;
  }
}
function keep(id: OrderId, value: Kept | null) {
  if (value) memory.set(id, JSON.stringify(value));
  else memory.delete(id);
  try {
    if (value) localStorage.setItem(keyOf(id), JSON.stringify(value));
    else localStorage.removeItem(keyOf(id));
  } catch {
    // Blocked storage: held in memory for this page.
  }
  watchers.forEach((fn) => fn());
}
function parse(raw: string | null): Kept | null {
  try {
    const k = JSON.parse(raw ?? "null") as Kept | null;
    return typeof k?.r?.razorpay_payment_id === "string" ? k : null;
  } catch {
    return null;
  }
}
/** Whether this browser holds a payment for the product: on its own, as an add-on, or inside the pack. */
export function boughtHere(id: ProductId): boolean {
  const holds = (order: OrderId) => parse(rawKept(order));
  const inPack = !isCall(id) && (holds("business-pack") || holds(PACK_UPGRADE));
  return Boolean(inPack || holds(id) || PRODUCTS_FOR_SALE.some((p) => holds(p.id)?.addOn === id));
}
const watch = (fn: () => void) => {
  watchers.add(fn);
  return () => void watchers.delete(fn);
};

/** A full page load, never a move inside the app: the address opens paid files, so no script of this page may see it. */
export const openOrder = (path: string) => window.location.assign(path);

export type PayState = "idle" | "starting" | "open" | "checking" | "failed" | "unconfirmed";

/** `from` is the order link a pack upgrade starts from. */
export function useCheckout(id: OrderId, on: { failed?: () => void; unconfirmed?: () => void; discountGone?: () => void } = {}, from: string | null = null) {
  const [state, setState] = useState<PayState>("idle");
  const paying = useRef(false);
  const kept = parse(useSyncExternalStore(watch, () => rawKept(id), () => null));

  const verify = useCallback(
    async (r: RazorpayResponse, addOn?: ProductId) => {
      setState("checking");
      try {
        const res = await fetch("/api/pay/verify", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ product: id, order_id: r.razorpay_order_id, payment_id: r.razorpay_payment_id, signature: r.razorpay_signature }),
        });
        const j = (await res.json()) as { ok?: boolean; order?: string };
        if (!res.ok || !j.ok || !j.order) throw new Error("not verified");
        keep(id, { r, order: j.order, addOn });
        openOrder(j.order);
      } catch {
        // The window said paid, so money may have moved: offer the check again, never a new payment.
        setState("unconfirmed");
        on.unconfirmed?.();
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `on` is written inline by the caller
    [id],
  );

  /**
   * `addOn` is the product ticked beside it and `discount` the id of the applied one. The server decides the amount. When it did not give the
   * discount (it has just ended, say), no window opens at a price the page did not show: the page says so, and the next tap pays that price.
   */
  const pay = useCallback(async (addOn?: ProductId, discount?: string) => {
    // Two clicks can arrive before the button is drawn as disabled: only the first opens a window.
    if (paying.current) return;
    paying.current = true;
    setState("starting");
    let step = "start";
    const failed = (props: Record<string, string>) => {
      paying.current = false;
      track("checkout_failed", { product: id, ...props });
      setState("failed");
      on.failed?.();
    };
    try {
      const [res] = await Promise.all([
        fetch("/api/pay/order", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            ...orderTags(trackingOn()),
            product: id,
            add_on: addOn,
            discount: discount ? true : undefined,
            from: from ?? undefined,
            currency: askedCurrency() ?? undefined,
            event_id: newId(),
            landing_path: window.location.pathname,
          }),
        }),
        loadWindow(),
      ]);
      const order = (await res.json()) as { order_id?: string; amount?: number; currency?: string; key_id?: string; name?: string; discounted?: boolean };
      if (!res.ok || !order.order_id || !order.key_id || !order.currency) throw new Error("no order");
      if (discount && !order.discounted) {
        paying.current = false;
        setState("idle");
        on.discountGone?.();
        return;
      }
      step = "window";
      // The one line that ties a visit to its sale: the CRM's sale row holds the same order number.
      track("order_made", { product: id, order: order.order_id, currency: order.currency, ...(addOn ? { add_on: addOn } : {}), ...(discount ? { discount } : {}) });
      let refused = false;
      const checkout = new (razorpayWindow()!)({
        key: order.key_id,
        order_id: order.order_id,
        amount: order.amount,
        currency: order.currency,
        name: "Sight of Anshul",
        description: order.name,
        theme: { color: "#F5B642" },
        config: { display: windowDisplay(order.currency) },
        handler: (r: RazorpayResponse) => {
          keep(id, { r, addOn });
          void verify(r, addOn);
        },
        modal: {
          ondismiss: () => {
            paying.current = false;
            if (!refused) track("checkout_closed", { product: id });
            setState((s) => (s === "open" ? "idle" : s));
          },
        },
      });
      // The window stays open after a refusal and lets the buyer try another way, so this only takes notes.
      checkout.on("payment.failed", (r) => {
        refused = true;
        track("checkout_failed", { product: id, stage: "payment", code: r?.error?.code ?? "", reason: r?.error?.reason ?? "" });
      });
      setState("open");
      checkout.open();
    } catch {
      failed({ stage: step });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `on` is written inline by the caller
  }, [id, from, verify]);

  return {
    state,
    busy: state === "starting" || state === "open" || state === "checking",
    kept,
    pay,
    /** Asks the server again about the payment this browser knows of. */
    recheck: useCallback(() => {
      const known = parse(rawKept(id));
      if (known) void verify(known.r, known.addOn);
    }, [id, verify]),
    /** For a second purchase, or one after a refund. */
    forget: useCallback(() => {
      keep(id, null);
      paying.current = false;
      setState("idle");
    }, [id]),
  };
}
