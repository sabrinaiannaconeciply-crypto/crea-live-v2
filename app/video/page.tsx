import { redirect } from "next/navigation";

// Ancienne adresse : la vitrine vidéo est maintenant sur /live
export default function AncienneVideoPage() {
  redirect("/live");
}
