import { CATALOG } from "@/lib/catalog";
import { usePage } from "@/lib/usePage";
import { trackFilm, useProductView } from "@/tracking";
import { useEffect, useRef } from "react";
import { Answer } from "@/components/Answer";
import { priceOf, StickyBuy } from "@/components/Buy";
import { Faq } from "@/components/Faq";
import { ClaudePrompt, FirstBuy, GetIt, OtherProducts, PageTop } from "@/components/PageParts";
import { ReelLoop } from "@/components/ReelLoop";
import { Rise } from "@/components/motion";

/** Facts and measured times: the kit's own guide and test record of 24 December 2026 (Sight job ea625e61). */
const STYLES: [string, string, string, string][] = [
  ["night", "A dark workshop under one lamp", "For a problem, a confession, something serious", "bg-[#E4E7E1]"],
  ["paper", "Daylight on a paper table", "For stories, advice, calm brands", "bg-[#FBE7B8]"],
  ["bold", "Your colour filling the frame", "For opinions, quick tips, launches", "bg-[#F1DCE7]"],
];

const STEPS: [string, string][] = [
  ["Say what it is about", "One line, such as: why our quotes go out late. Claude Code writes the script. Or paste one text file into any free chat assistant and save its answer."],
  ["Look before you render", "The kit checks the script and shows you a page of pictures. Every shot, at its start, on its key word and at its end."],
  ["Say yes", "Your computer draws the video. You get the reel, a cover picture and the caption text."],
];

const NEEDS: [string, string][] = [
  ["A computer", "8 GB of memory and 2.5 GB of free space. Tested on Linux only so far. Windows and Mac are not tested yet."],
  ["Node.js 22 or newer", "Free. Setup is one command, and it checks each part."],
  ["Time", "On a server without a graphics card, a 21 second reel took 27 to 45 minutes. A computer with one should be much faster. I have not measured that yet."],
];

const ReelFactory = () => {
  const p = CATALOG["reel-factory"];
  usePage(p.path);
  useProductView(p.id);
  const film = useRef<HTMLVideoElement>(null);
  useEffect(() => trackFilm(film.current!, "reel-factory sample"), []);
  return (
    <>
      <PageTop
        film={p.id}
        tone="on-night"
        title="Type what the reel is about."
        behind="Get the reel."
        lead={<p>A finished, captioned vertical video, made on your own computer. No camera, no stock clips, no editing.</p>}
        aside={<ReelLoop className="w-[62%] max-w-[270px] md:w-[300px] md:max-w-none" />}
      >
        <FirstBuy id={p.id} />
      </PageTop>

      <Answer path={p.path} />

      <section className="wrap band">
        <h2 className="t-title max-w-[20ch]">You say it. The kit makes it.</h2>
        <ol className="mt-12 grid gap-10 md:mt-16 md:grid-cols-3 md:gap-8">
          {STEPS.map(([t, d]) => (
            <li key={t} className="border-t-2 border-primary pt-6">
              <h3 className="t-name">{t}</h3>
              <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="px-2 sm:px-3">
        <div className="panel on-teal">
          <div className="wrap band grid items-center gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16">
            <div className="tray mx-auto w-full max-w-[300px]">
              <div className="shot aspect-[9/16]">
                <video ref={film} src="/media/reel-factory-full.mp4" poster="/media/reel-factory-poster.webp" controls playsInline preload="none" className="h-full w-full object-cover">
                  <track kind="captions" />
                </video>
              </div>
            </div>
            <div>
              <h2 className="t-title">Play it with the sound on.</h2>
              <p className="t-lead mt-5">
                The kit made this one for Up N Running, my agency, from an empty folder on 24 December 2026. One object carries the whole story: it drops, gets passed around, and lands next to the name.
              </p>
              <p className="t-lead mt-4">The voice, the music, the sound effects and the captions all come from the kit. The words were spoken by its free voice, in English.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap band">
        <h2 className="t-title">Three looks, in your colours</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-3 md:mt-14">
          {STYLES.map(([id, look, use, tray], i) => (
            <li key={id} className={`panel p-6 pb-0 ${tray}`}>
              <h3 className="t-name">{look}</h3>
              <p className="mt-2 leading-relaxed text-foreground/75">{use}</p>
              <Rise delay={i * 90} className="mx-auto mt-7 h-64 w-[68%] overflow-hidden rounded-t-2xl shadow-[0_-10px_44px_-18px_rgb(0_0_0/0.45)] md:h-80">
                <img src={`/media/style-${id}.webp`} alt={`A frame in the ${id} style`} width={240} height={424} loading="lazy" decoding="async" className="w-full" />
              </Rise>
            </li>
          ))}
        </ul>
      </section>

      <section id="needs" className="bg-paper">
        <div className="wrap band grid gap-10 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14">
          <h2 className="t-title">What you need</h2>
          <dl className="space-y-8">
            {NEEDS.map(([t, d]) => (
              <div key={t}>
                <dt className="t-name font-display font-semibold">{t}</dt>
                <dd className="mt-2 max-w-[56ch] text-lg leading-relaxed text-muted-foreground">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="pt-24 md:pt-36">
        <GetIt id={p.id} title="The kit" text="A zip folder with the engine, three looks, two example reels and the guide. Yours to use for your own business.">
        <ClaudePrompt does="It makes your first reel with you." className="mt-6" />
      </GetIt>
      </div>

      <section className="wrap grid gap-8 pb-24 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14 md:pb-36">
        <h2 className="t-title">Before you pay</h2>
        <Faq
          items={[
            { q: "Are there other costs?", a: "The kit has no fees. Two things can cost money, and you can skip both: a Claude plan, and a paid voice from ElevenLabs if you want one instead of the free voice." },
            { q: "Do I need to be technical?", a: "You need to open a terminal in a folder and type one line. After that you talk to Claude Code in plain words, or follow the guide." },
            { q: "Can I use my own logo and screenshots?", a: "Yes. Your name, colours, logo and font go in one file, and a reel can show your own screens." },
            { q: "Will the reels get views?", a: "I don't promise views, followers or sales. You get a finished video." },
            { q: "How do refunds work?", a: `Ask within 24 hours of paying and I refund the ${priceOf(p.id)} in full. Your access ends when you are refunded.` },
          ]}
        />
      </section>

      <OtherProducts not={p.id} />
      <StickyBuy product={p.id} name={p.name} after="first-buy" />
    </>
  );
};

export default ReelFactory;
