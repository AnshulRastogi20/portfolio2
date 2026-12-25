import { PageTop } from "@/components/PageParts";
import { NOW } from "@/lib/data";
import { usePage } from "@/lib/usePage";

const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const Now = () => {
  usePage("/now");
  return (
    <>
      <PageTop tone="on-morning" title="What I'm" behind="doing now." lead={<p>Last updated on {day(NOW.updated)}.</p>} />

      <section className="wrap band">
        {NOW.items.map((item) => (
          <article key={item.title} className="grid gap-3 border-t border-border py-9 last:border-b md:grid-cols-[minmax(0,3fr)_minmax(0,8fr)] md:gap-10 md:py-12">
            <h2 className="t-name">{item.title}</h2>
            <p className="text-xl leading-relaxed md:text-2xl md:leading-relaxed">{item.text}</p>
          </article>
        ))}
      </section>

      <section className="bg-paper">
        <div className="wrap band">
          <h2 className="t-title">What this page said before</h2>
          <div className="mt-10 grid gap-12 md:mt-14 md:grid-cols-2 md:gap-14">
            {NOW.before.map((b) => (
              <div key={b.date}>
                <h3 className="t-name">{day(b.date)}</h3>
                <dl className="mt-5 space-y-5">
                  {b.items.map((i) => (
                    <div key={i.title}>
                      <dt className="font-semibold">{i.title}</dt>
                      <dd className="mt-1 leading-relaxed text-muted-foreground">{i.text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <p className="t-small mt-14">
            Inspired by the{" "}
            <a href="https://nownownow.com" className="link">
              /now movement
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
};

export default Now;
