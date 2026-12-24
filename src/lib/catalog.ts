import type { ProductId } from "./productsForSale";

/** The words for everything on sale. Prices and checkouts live in productsForSale.ts, once. */
export interface CatalogEntry {
  id: ProductId;
  path: string;
  name: string;
  /** One sentence: what the buyer walks away with. */
  line: string;
  /** What is in the box, short enough for a card. */
  inside: string;
  image: { src: string; alt: string; width: number; height: number };
}

export const CATALOG: Record<Exclude<ProductId, "live-call">, CatalogEntry> = {
  "one-chat": {
    id: "one-chat",
    path: "/one-chat",
    name: "Run Your Company From One Chat",
    line: "I run my companies from one chat. Watch it for a day, then copy it.",
    inside: "The film of one real day, and the setup folder for your computer",
    image: { src: "/media/one-chat-still.webp", alt: "Anshul explaining something to the camera", width: 1600, height: 900 },
  },
  "ai-product": {
    id: "ai-product",
    path: "/ai-product",
    name: "Build an AI Product Strangers Pay For",
    line: "You can build things with AI. This is how you sell one to somebody who owes you nothing.",
    inside: "The real story of Trikaal in 38 pages, and five files for your own idea",
    image: { src: "/media/cover-ai-product.webp", alt: "Cover of Build an AI Product Strangers Pay For", width: 700, height: 950 },
  },
  "reel-factory": {
    id: "reel-factory",
    path: "/reel-factory",
    name: "The Reel Factory",
    line: "Type what the reel is about. Get a finished, captioned video, made on your own computer.",
    inside: "The installable kit, with voice, music and captions included",
    image: { src: "/media/cover-reel-factory.webp", alt: "Three frames from a reel the kit made", width: 720, height: 424 },
  },
  "comment-to-customer": {
    id: "comment-to-customer",
    path: "/comment-to-customer",
    name: "Comment to Customer",
    line: "Turn a comment on your reel into a conversation, and the conversation into a sale.",
    inside: "Ten message flows, already written, and the method behind them",
    image: { src: "/media/cover-comment.webp", alt: "Cover of Comment to Customer", width: 700, height: 990 },
  },
};

export const LIVE_CALL = {
  id: "live-call" as const,
  path: "/live-call",
  name: "Live setup call",
  line: "You share your screen. We set it up on your computer, with your company in it.",
  done: "We are done when it writes a reply you would send, and remembers your correction in a new chat.",
  /** The owner's rule for the call, 24 Dec 2026. It is not the 24-hour rule of the downloads. */
  refund: "Full refund if your setup isn't working by the end of the call or the free follow-up, or if you cancel at least 24 hours before. No refund for a no-show.",
};

export const SIGHT_URL = "https://www.upnrunning.in/sight";
