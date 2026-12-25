import { Plus } from "lucide-react";

/** Native disclosure, so it opens with the keyboard and without any script. */
export const Faq = ({ items }: { items: { q: string; a: React.ReactNode }[] }) => (
  <div data-faq className="divide-y divide-border">
    {items.map(({ q, a }) => (
      <details key={q} className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
          {q}
          <Plus className="h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-45" strokeWidth={1.75} />
        </summary>
        <div className="max-w-[62ch] pb-6 leading-relaxed text-muted-foreground">{a}</div>
      </details>
    ))}
  </div>
);
