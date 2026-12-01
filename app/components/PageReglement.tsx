import Link from "next/link";
import BandeauPage from "./BandeauPage";
import { Bloc, MAJ_REGLEMENT } from "../../lib/reglement";

/** Affiche une page de règles (conditions, charte, confidentialité). */
export default function PageReglement({ titre, sousTitre, blocs }: { titre: string; sousTitre: string; blocs: Bloc[] }) {
  return (
    <main>
      <BandeauPage titre={titre} sousTitre={sousTitre} />
      <div className="conteneur py-10">
        <article className="carte max-w-3xl mx-auto p-6 md:p-10 space-y-8 text-stone-300 leading-relaxed">
          <p className="text-xs text-stone-500">Dernière mise à jour : {MAJ_REGLEMENT}</p>
          {blocs.map((b) => (
            <section key={b.titre} className="space-y-3">
              <h2 className="font-serif text-2xl text-cyan-400">{b.titre}</h2>
              {b.texte?.map((t, i) => <p key={i}>{t}</p>)}
              {b.puces && (
                <ul className="space-y-2">
                  {b.puces.map((p, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-pink-400" aria-hidden="true">✦</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
          <p className="text-sm text-stone-500 border-t border-white/10 pt-6">
            Voir aussi : <Link href="/conditions" className="underline hover:text-cyan-400">Conditions générales</Link> ·{" "}
            <Link href="/charte" className="underline hover:text-cyan-400">Charte des créateurs</Link> ·{" "}
            <Link href="/confidentialite" className="underline hover:text-cyan-400">Confidentialité et mentions légales</Link>
          </p>
        </article>
      </div>
    </main>
  );
}
