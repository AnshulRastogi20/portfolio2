/**
 * The Sight of Anshul marks. The files are raster: never scale the wordmark past its 512px source and never recolour it. The plain one is
 * dark ink for light backgrounds; `reversed` is for dark ones. The lit eye is the personal brand's eye, not the flat AI Sight one.
 */
type MarkProps = { className?: string; alt?: string };

/** The two-line lockup, the lit eye standing in for the O of OF. */
export const Wordmark = ({ className = "", alt = "Sight of Anshul", reversed = false }: MarkProps & { reversed?: boolean }) => (
  <img
    src={`/brand/soa-wordmark-${reversed ? "reversed-" : ""}512.png`}
    alt={alt}
    width={512}
    height={191}
    decoding="async"
    className={`h-auto w-full ${className}`}
  />
);

/** The bare lit eye. */
export const EyeMark = ({ className = "", alt = "" }: MarkProps) => (
  <img src="/brand/soa-eye-128.png" alt={alt} width={128} height={89} decoding="async" className={className} />
);

/** One line for the navbar: the real eye, and the name in live Clash Display, because the raster wordmark is illegible that small. */
export const Lockup = ({ className = "" }: { className?: string }) => (
  <span className={`inline-flex items-center gap-2.5 ${className}`}>
    <EyeMark className="h-[1.15em] w-auto shrink-0" />
    <span className="font-display font-semibold leading-none tracking-tight [word-spacing:0.12em]">Sight of Anshul</span>
  </span>
);
