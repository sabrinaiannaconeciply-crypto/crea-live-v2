/** Logo n°3 « badge rond » : contour arc-en-ciel, AVENUE DES / Créateurs, FAIT MAIN · LOCAL. */
export default function LogoBadge({ taille = 140 }: { taille?: number }) {
  const k = taille / 440; // le dessin d'origine fait 440 px
  return (
    <div
      className="rounded-full flex-shrink-0"
      style={{ width: taille, height: taille, padding: Math.max(3, 8 * k), background: "conic-gradient(#22D3EE,#3B82F6,#8B5CF6,#EC4899,#22C55E,#22D3EE)" }}
      role="img"
      aria-label="Avenue des Créateurs — fait main, local"
    >
      <div className="w-full h-full rounded-full bg-[#141218] relative overflow-hidden flex flex-col items-center justify-center text-center">
        <img src="/da/splash-violet2.svg" alt="" aria-hidden="true" className="absolute opacity-90" style={{ left: -40 * k, top: -60 * k, width: 260 * k }} />
        <img src="/da/splash-cyan2.svg" alt="" aria-hidden="true" className="absolute opacity-85" style={{ right: -50 * k, bottom: -40 * k, width: 240 * k }} />
        <p className="relative font-extrabold text-white" style={{ fontSize: 22 * k, letterSpacing: "0.4em", textShadow: "0 2px 6px #000" }}>AVENUE DES</p>
        <p className="relative font-serif tag" style={{ fontSize: 72 * k, lineHeight: 0.95, transform: "rotate(-6deg)", marginTop: 4 * k, WebkitTextStrokeWidth: Math.max(2, 5 * k) }}>Créa</p>
        <p className="relative font-serif tag" style={{ fontSize: 72 * k, lineHeight: 0.95, transform: "rotate(-6deg)", WebkitTextStrokeWidth: Math.max(2, 5 * k) }}>teurs</p>
        <p className="relative font-extrabold" style={{ fontSize: Math.max(7, 14 * k), letterSpacing: "0.3em", color: "#F9A8D4", marginTop: 14 * k, textShadow: "0 2px 6px #000" }}>FAIT MAIN · LOCAL</p>
      </div>
    </div>
  );
}
