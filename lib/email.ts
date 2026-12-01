// Envoi d'e-mails par Gmail (SMTP), sans bibliothèque externe. Serveur uniquement.
// Variables Vercel : GMAIL_USER (adresse Gmail du site) et GMAIL_APP_PASSWORD (mot de passe d'application).
import tls from "tls";

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");
const entete = (s: string) => `=?UTF-8?B?${b64(s)}?=`;

export const NOM_SITE = "Avenue des Créateurs";
export const URL_SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://crea-live-v2.vercel.app";

/** Envoie un e-mail. Ne lève jamais d'erreur (renvoie false si l'envoi échoue). */
export async function envoyerEmail(a: string | null | undefined, sujet: string, html: string): Promise<boolean> {
  const user = process.env.GMAIL_USER;
  const pass = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
  if (!user || !pass || !a || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(a)) return false;

  return new Promise<boolean>((resolve) => {
    const socket = tls.connect(465, "smtp.gmail.com", { servername: "smtp.gmail.com" });
    let tampon = "";
    let etape = 0;
    const fini = (ok: boolean) => {
      try {
        socket.end();
      } catch {}
      resolve(ok);
    };
    const minuterie = setTimeout(() => fini(false), 15000);

    const message = [
      `From: ${entete(NOM_SITE)} <${user}>`,
      `To: <${a}>`,
      `Subject: ${entete(sujet)}`,
      `Date: ${new Date().toUTCString()}`,
      `Message-ID: <${Date.now()}.${Math.random().toString(36).slice(2)}@avenue-des-createurs>`,
      "MIME-Version: 1.0",
      "Content-Type: text/html; charset=UTF-8",
      "Content-Transfer-Encoding: base64",
      "",
      (b64(gabarit(sujet, html)).match(/.{1,76}/g) || []).join("\r\n"),
    ].join("\r\n");

    const commandes = [
      "EHLO avenue-des-createurs",
      "AUTH LOGIN",
      b64(user),
      b64(pass),
      `MAIL FROM:<${user}>`,
      `RCPT TO:<${a}>`,
      "DATA",
      `${message}\r\n.`,
      "QUIT",
    ];
    // Code attendu après chaque commande (et pour le message de bienvenue du serveur)
    const attendus = ["220", "250", "334", "334", "235", "250", "250", "354", "250", "221"];

    socket.on("data", (d) => {
      tampon += d.toString();
      // Une réponse SMTP complète se termine par une ligne « 123 texte »
      const lignes = tampon.split("\r\n").filter(Boolean);
      const derniere = lignes[lignes.length - 1] || "";
      if (!tampon.endsWith("\r\n") || !/^\d{3} /.test(derniere)) return;
      tampon = "";
      if (!derniere.startsWith(attendus[etape])) {
        console.error("SMTP refusé à l'étape", etape, derniere.slice(0, 120));
        clearTimeout(minuterie);
        return fini(false);
      }
      if (etape === commandes.length) {
        clearTimeout(minuterie);
        return fini(true);
      }
      socket.write(commandes[etape] + "\r\n");
      etape++;
      if (etape === commandes.length) {
        clearTimeout(minuterie);
        // QUIT envoyé : l'e-mail est parti
        setTimeout(() => fini(true), 300);
      }
    });
    socket.on("error", (e) => {
      console.error("SMTP erreur", e.message);
      clearTimeout(minuterie);
      fini(false);
    });
  });
}

const echapper = (s: string) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
export { echapper };

/** Mise en page commune des e-mails (fond sombre, bouton cyan). */
function gabarit(titre: string, contenu: string) {
  return `<!DOCTYPE html><html lang="fr"><body style="margin:0;background:#0c0b0f;font-family:Arial,Helvetica,sans-serif;color:#e7e5e4">
<div style="max-width:560px;margin:0 auto;padding:28px 20px">
<p style="margin:0 0 4px;font-size:11px;letter-spacing:3px;color:#22d3ee;font-weight:bold">AVENUE DES</p>
<p style="margin:0 0 18px;font-size:26px;font-weight:bold;color:#f472b6">Créateurs</p>
<div style="height:4px;background:linear-gradient(90deg,#22d3ee,#8b5cf6,#ec4899,#22c55e);border-radius:4px;margin-bottom:22px"></div>
<h1 style="font-size:20px;color:#ffffff;margin:0 0 14px">${echapper(titre)}</h1>
<div style="font-size:15px;line-height:1.6">${contenu}</div>
<p style="font-size:12px;color:#78716c;margin-top:30px">${NOM_SITE} · <a href="${URL_SITE}" style="color:#22d3ee">${URL_SITE.replace(/^https?:\/\//, "")}</a></p>
</div></body></html>`;
}

export const bouton = (lien: string, texte: string) =>
  `<p style="margin:22px 0"><a href="${lien}" style="background:#22d3ee;color:#0b0b0b;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:999px;display:inline-block">${echapper(texte)}</a></p>`;
