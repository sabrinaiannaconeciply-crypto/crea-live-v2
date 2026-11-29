/** Haut de page façon mur tagué : éclaboussures arc-en-ciel derrière un titre en tag. */
export default function BandeauPage({
  titre,
  sousTitre,
  children,
}: {
  titre: string;
  sousTitre?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <img src="/da/splash-violet2.svg" alt="" className="absolute -left-4 -top-28 w-72 rounded-none" />
        <img src="/da/splash-cyan2.svg" alt="" className="absolute left-56 -top-10 w-56 rounded-none" />
        <img src="/da/splash-rose3.svg" alt="" className="absolute -left-12 top-20 w-44 rounded-none" />
        <img src="/da/splash-vert.svg" alt="" className="hidden md:block absolute right-16 -top-20 w-52 opacity-80 rounded-none" />
      </div>
      <div className="relative conteneur pt-10 pb-8 md:pt-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <h1 className="tag text-5xl md:text-7xl leading-[0.9] -rotate-3 origin-left inline-block">{titre}</h1>
          {sousTitre && <p className="mt-4 text-stone-200 [text-shadow:0_1px_4px_#000]">{sousTitre}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}
