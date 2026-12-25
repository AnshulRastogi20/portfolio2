import { useEffect, useState } from "react";
import { onTestHost } from "@/tracking/config";

/** The test shop (docs/checkout.md) looks like the real site, so every page there says what it is. Nothing anywhere else. */
export const TestShopNote = () => {
  // After the first draw: the prebuilt page React takes over is the same file at both addresses and has no strip.
  const [show, setShow] = useState(false);
  useEffect(() => setShow(onTestHost()), []);
  if (!show) return null;
  return (
    <p role="note" className="fixed inset-x-0 top-0 z-50 bg-primary px-3 text-center text-xs font-medium leading-5 text-primary-foreground">
      Test shop: no real money, files or bookings. <a href="https://www.sightofanshul.com/" className="underline">Real site</a>
    </p>
  );
};
