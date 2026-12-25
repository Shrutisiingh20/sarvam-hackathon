'use client';
/** The painted street that greets everyone. It shows straight away while the 3D bazaar is built behind it. */
export function Opening({ children }: { children?: React.ReactNode }) {
  return (
    <div className="fixed inset-0 overflow-auto bg-[#d99a58] max-sm:portrait:bg-[linear-gradient(#9cc6e6,#d3b48a_30%,#d99a58_60%)]">
      <img src="/opening.webp" alt="बोल बाज़ार, a sunny Indian market street with a pot shop, a vegetable stall and a red cloth shop" width={1864} height={843} fetchPriority="high" className="fixed inset-0 size-full object-cover object-[47%_center] portrait:h-[62vh] portrait:w-full portrait:object-[51%_center] portrait:[mask-image:linear-gradient(#000_80%,transparent)] max-sm:portrait:left-1/2 max-sm:portrait:h-auto max-sm:portrait:w-[205vw] max-sm:portrait:max-w-none max-sm:portrait:-translate-x-[50.5%] max-sm:portrait:top-[17vh] max-sm:portrait:[mask-image:linear-gradient(transparent,#000_12%,#000_80%,transparent)]" />
      <div className="relative grid min-h-full place-items-end justify-items-center p-5 pb-8 sm:pb-10 max-sm:portrait:pb-[14vh]">{children}</div>
    </div>
  );
}
