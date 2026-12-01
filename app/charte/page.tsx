import PageReglement from "../components/PageReglement";
import { CHARTE } from "../../lib/reglement";

export const metadata = { title: "Charte des créateurs – Avenue des Créateurs" };

export default function Page() {
  return <PageReglement titre="Charte des créateurs" sousTitre="Ce que chaque créateur s’engage à respecter." blocs={CHARTE} />;
}
