/** A still the kit drew, the last picture of its own example. Harbour Lane is made up. No video: see the note in ReelFactory.tsx. */
export const KitFrame = ({ className }: { className: string }) => (
  <div className={`tray mx-auto ${className}`}>
    <div className="shot aspect-[9/16]">
      <img src="/media/kit-frame.webp" alt="A frame the kit drew: a red box marked Booking under a sign that says Harbour Lane, a made-up business" width={600} height={1066} decoding="async" />
    </div>
  </div>
);
