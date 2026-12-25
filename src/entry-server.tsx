import { PassThrough } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { Providers, Site } from "./App";

export { ORIGIN, PAGES, APP_ONLY, MOVED, canonicalPath, pageFiles, sitemapXml } from "./lib/pages";
export { REVIEWS } from "./lib/reviews";
export { headFor, llmsTxt } from "./seo/head";

/** One page as the text a browser would have drawn, with nothing left to load. Only the build runs this file. */
export const renderPage = (path: string): Promise<string> =>
  new Promise((resolve, reject) => {
    const out = new PassThrough();
    const parts: Buffer[] = [];
    out.on("data", (c) => parts.push(Buffer.from(c)));
    out.on("end", () => resolve(Buffer.concat(parts).toString("utf8")));
    const { pipe } = renderToPipeableStream(
      <Providers>
        <StaticRouter location={path}>
          <Site />
        </StaticRouter>
      </Providers>,
      {
        // Above this size React sends a part later, through a script. Without JavaScript it would never show.
        progressiveChunkSize: Infinity,
        onAllReady: () => pipe(out),
        onError: reject,
      },
    );
  });
