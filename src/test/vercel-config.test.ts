import { describe, expect, it } from "vitest";
import config from "../../vercel.json";

/**
 * Vercel refuses the whole deployment, before it builds anything, when vercel.json holds a key it does not know. A "comment" block did
 * that here: nothing merged between then and 24 December 2026 reached the site, and nothing on the site said so. Notes about this file
 * go in docs/workbook-endpoint.md.
 *
 * The lists are the keys this repo uses, from https://openapi.vercel.sh/vercel.json. Using a new one? Check it there, then add it here.
 */
const TOP = ["$schema", "headers", "redirects", "rewrites", "functions", "cleanUrls", "trailingSlash", "buildCommand", "installCommand", "outputDirectory", "framework"];
const RULE = ["source", "destination", "headers", "has", "missing", "permanent", "statusCode"];

describe("vercel.json", () => {
  it("holds only keys Vercel accepts", () => {
    expect(Object.keys(config).filter((k) => !TOP.includes(k))).toEqual([]);
    const rules = [...config.headers, ...config.redirects].flatMap((r) => Object.keys(r));
    expect(rules.filter((k) => !RULE.includes(k))).toEqual([]);
  });

  it("sends no address to the app's front page: a page is a file, and anything else is a real 404", () => {
    expect("rewrites" in config).toBe(false);
    expect(config.trailingSlash).toBe(false);
  });
});
