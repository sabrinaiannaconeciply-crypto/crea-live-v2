import PageReglement from "../components/PageReglement";
import { CONDITIONS } from "../../lib/reglement";

export const metadata = { title: "Conditions générales – Avenue des Créateurs" };

export default function Page() {
  return <PageReglement titre="Conditions générales" sousTitre="Les règles du site, pour les acheteurs et les créateurs." blocs={CONDITIONS} />;
}
