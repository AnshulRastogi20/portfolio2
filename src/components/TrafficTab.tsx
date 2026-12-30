import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface Row {
  event: string;
  path: string;
  detail: string;
  times: number;
  visits: number;
}

const PRODUCT_STEPS: Record<string, string> = { product_view: "viewed", checkout_opened: "checkout opened", discount_applied: "discount applied" };

const GROUPS: { title: string; empty: string; events: RegExp; what: (r: Row) => string }[] = [
  { title: "Pages viewed", empty: "No page views yet.", events: /^page_view$/, what: (r) => r.path },
  { title: "Products and checkouts", empty: "No product views yet.", events: /^(product_view|checkout_opened|discount_applied)$/, what: (r) => `${r.detail} · ${PRODUCT_STEPS[r.event]}` },
  { title: "Links and buttons", empty: "No clicks yet.", events: /^(link|button)_click$/, what: (r) => `${r.detail} · from ${r.path}` },
  { title: "Forms and films", empty: "Nothing yet.", events: /^(form_submit|film_\w+)$/, what: (r) => `${r.detail} · ${r.event.replace("_", " ")} · ${r.path}` },
];

/** The last 30 days of the site's own analytics (view site_events_30d). Counts only: there is nobody's name in it. */
export const TrafficTab = () => {
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    void supabase
      .from("site_events_30d")
      .select("*")
      .order("times", { ascending: false })
      .limit(500)
      .then(({ data, error }) => {
        if (error) toast.error(error.message);
        setRows((data as Row[] | null) ?? []);
      });
  }, []);

  if (!rows) return <p className="text-muted-foreground">Loading...</p>;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {GROUPS.map((g) => {
        const shown = rows.filter((r) => g.events.test(r.event)).slice(0, 25);
        return (
          <div key={g.title} className="glass-strong rounded-3xl p-6">
            <h2 className="font-display text-xl font-bold mb-1">{g.title}</h2>
            <p className="text-xs text-muted-foreground mb-4">Last 30 days</p>
            {shown.length === 0 ? (
              <p className="text-sm text-muted-foreground">{g.empty}</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="py-2 font-medium">What</th>
                    <th className="py-2 pl-3 text-right font-medium">Times</th>
                    <th className="py-2 pl-3 text-right font-medium">Visits</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((r) => (
                    <tr key={r.event + r.path + r.detail} className="border-t border-border/40">
                      <td className="py-2 break-all">{g.what(r)}</td>
                      <td className="py-2 pl-3 text-right tabular-nums">{r.times}</td>
                      <td className="py-2 pl-3 text-right tabular-nums">{r.visits}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        );
      })}
    </div>
  );
};
