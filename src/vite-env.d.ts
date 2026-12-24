/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Overrides the Meta pixel id in src/tracking/config.ts. Empty switches Meta off. */
  readonly VITE_META_PIXEL_ID?: string;
  /** Comma separated hosts where tracking runs, for a test build. */
  readonly VITE_TRACK_HOSTS?: string;
}
