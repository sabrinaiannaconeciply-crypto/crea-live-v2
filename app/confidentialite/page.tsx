import PageReglement from "../components/PageReglement";
import { CONFIDENTIALITE } from "../../lib/reglement";

export const metadata = { title: "Confidentialité – Avenue des Créateurs" };

export default function Page() {
  return <PageReglement titre="Confidentialité" sousTitre="Tes données, et qui se cache derrière le site." blocs={CONFIDENTIALITE} />;
}
