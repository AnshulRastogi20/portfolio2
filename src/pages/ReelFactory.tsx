import { CATALOG } from "@/lib/catalog";
import { usePage } from "@/lib/usePage";
import { useProductView } from "@/tracking";
import { Answer } from "@/components/Answer";
import { priceOf, StickyBuy } from "@/components/Buy";
import { Faq } from "@/components/Faq";
import { ClaudePrompt, FirstBuy, GetIt, OtherProducts, PageTop } from "@/components/PageParts";
import { KitFrame } from "@/components/KitFrame";
import { Rise } from "@/components/motion";

/**
 * Facts and measured times: the kit's guide (32 pages, reviewed 27 December 2026). Every picture is a frame the kit drew, from that guide.
 * No video here: the owner rejected the sample reel on 25 December 2026, and the kit's own example has the same look and voice. "Keep the
 * kit as it is" (27 December) is about the kit. A reel goes on this page only after he has said yes to that reel.
 */
const STYLES: [string, string, string, string][] = [
  ["kit-night", "A dark workshop under one lamp", "For a problem, a confession, something serious", "bg-[#E4E7E1]"],
  ["style-paper", "Daylight on a paper table", "For stories, advice, calm brands", "bg-[#FBE7B8]"],
  ["style-bold", "Your colour filling the frame", "For opinions, quick tips, launches", "bg-[#F1DCE7]"],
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
  return (
    <>
      <PageTop
        film={p.id}
        tone="on-night"
        title="Type what the reel is about."
        behind="Get the reel."
        lead={<p>A finished, captioned vertical video, made on your own computer. No camera, no stock clips, no editing.</p>}
        aside={<KitFrame className="w-[62%] max-w-[270px] md:w-[300px] md:max-w-none" />}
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
            <figure className="mx-auto w-full max-w-[460px]">
              <img src="/media/kit-look.webp" alt="Six small pictures of the kit's example reel: a red box marked Booking under a missed call, then on a pair of scales" width={740} height={866} loading="lazy" decoding="async" className="w-full rounded-2xl" />
              <figcaption className="mt-3 text-sm text-muted-foreground">From the example in the kit. Harbour Lane, its business, is made up.</figcaption>
            </figure>
            <div>
              <h2 className="t-title">You see it before it is a video.</h2>
              <p className="t-lead mt-5">
                This is part of the page of pictures the kit makes first: each shot at its start, on its key word and at its end. One object carries the whole story. Here it is a booking nobody answered.
              </p>
              <p className="t-lead mt-4">Wrong picture? Change one line. It costs you minutes, not the whole video.</p>
              <p className="t-lead mt-4">The kit draws everything you see. It films nothing. The voice is a free computer voice, in English, and you can use a paid one instead.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap band">
        <h2 className="t-title">Three looks, in your colours</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-3 md:mt-14">
          {STYLES.map(([id, look, use, tray], i) => (
            <li key={id} className={`panel flex flex-col p-6 pb-0 ${tray}`}>
              <h3 className="t-name">{look}</h3>
              <p className="mb-7 mt-2 leading-relaxed text-foreground/75">{use}</p>
              <Rise delay={i * 90} className="mx-auto mt-auto h-64 w-[68%] overflow-hidden rounded-t-2xl shadow-[0_-10px_44px_-18px_rgb(0_0_0/0.45)] md:h-80">
                <img src={`/media/${id}.webp`} alt={`A frame in the ${id.split("-")[1]} look, drawn by the kit`} width={240} height={424} loading="lazy" decoding="async" className="w-full" />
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
        <GetIt id={p.id} title="The kit and the guide" text="A zip folder with the engine, three looks and two example scripts, and a 32-page guide as a PDF. Yours to use for your own business.">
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
