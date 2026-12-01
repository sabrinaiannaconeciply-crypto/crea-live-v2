"use client";

import { useEffect, useRef, useState } from "react";

const DUREE_MAX = 120; // secondes (2 minutes)

/** Choisit le meilleur format que le navigateur sait enregistrer (MP4 si possible, sinon WebM). */
function formatEnregistrement(): { mime: string; ext: string } {
  const MR: any = typeof window !== "undefined" ? (window as any).MediaRecorder : null;
  const essais = [
    { mime: "video/mp4;codecs=avc1,mp4a.40.2", ext: "mp4" },
    { mime: "video/mp4", ext: "mp4" },
    { mime: "video/webm;codecs=vp9,opus", ext: "webm" },
    { mime: "video/webm;codecs=vp8,opus", ext: "webm" },
    { mime: "video/webm", ext: "webm" },
  ];
  for (const e of essais) if (MR?.isTypeSupported?.(e.mime)) return e;
  return { mime: "", ext: "webm" };
}

const minSec = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

type Props = { video: File | null; onVideo: (f: File | null) => void };

/** Filmer sa vidéo directement depuis le site (caméra du téléphone ou de l'ordinateur). */
export default function Enregistreur({ video, onVideo }: Props) {
  const ecran = useRef<HTMLVideoElement>(null);
  const flux = useRef<MediaStream | null>(null);
  const enregistreur = useRef<any>(null);
  const morceaux = useRef<Blob[]>([]);
  const minuterie = useRef<any>(null);

  const [etat, setEtat] = useState<"repos" | "camera" | "enregistre" | "revoir">(video ? "revoir" : "repos");
  const [camera, setCamera] = useState<"user" | "environment">("environment");
  const [secondes, setSecondes] = useState(0);
  const [apercu, setApercu] = useState<string>(video ? URL.createObjectURL(video) : "");
  const [erreur, setErreur] = useState("");

  const couperCamera = () => {
    flux.current?.getTracks().forEach((t) => t.stop());
    flux.current = null;
  };

  useEffect(() => () => {
    couperCamera();
    clearInterval(minuterie.current);
  }, []);

  const ouvrirCamera = async (sens = camera) => {
    setErreur("");
    couperCamera();
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: sens, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      });
      flux.current = s;
      setEtat("camera");
      setTimeout(() => {
        if (ecran.current) {
          ecran.current.srcObject = s;
          ecran.current.play().catch(() => {});
        }
      }, 0);
    } catch {
      setErreur("Impossible d’ouvrir la caméra. Autorise l’accès à la caméra et au micro (icône 🔒 ou 🎥 dans la barre d’adresse), puis réessaie.");
    }
  };

  const retourner = () => {
    const sens = camera === "user" ? "environment" : "user";
    setCamera(sens);
    ouvrirCamera(sens);
  };

  const demarrer = () => {
    if (!flux.current) return;
    const { mime } = formatEnregistrement();
    morceaux.current = [];
    const MR: any = (window as any).MediaRecorder;
    // Qualité réglée pour qu'une vidéo de 2 minutes pèse environ 20 Mo
    const rec = new MR(flux.current, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: 1_200_000, audioBitsPerSecond: 96_000 });
    rec.ondataavailable = (e: any) => e.data?.size && morceaux.current.push(e.data);
    rec.onstop = () => {
      const { ext } = formatEnregistrement();
      const type = rec.mimeType || mime || "video/webm";
      const blob = new Blob(morceaux.current, { type });
      const fichier = new File([blob], `video-${Date.now()}.${ext}`, { type });
      couperCamera();
      setApercu(URL.createObjectURL(blob));
      setEtat("revoir");
      onVideo(fichier);
    };
    rec.start(1000);
    enregistreur.current = rec;
    setSecondes(0);
    setEtat("enregistre");
    minuterie.current = setInterval(() => {
      setSecondes((s) => {
        if (s + 1 >= DUREE_MAX) arreter();
        return s + 1;
      });
    }, 1000);
  };

  const arreter = () => {
    clearInterval(minuterie.current);
    if (enregistreur.current?.state === "recording") enregistreur.current.stop();
  };

  const recommencer = () => {
    onVideo(null);
    setApercu("");
    ouvrirCamera();
  };

  const pasDeCamera = typeof navigator !== "undefined" && !navigator.mediaDevices?.getUserMedia;

  return (
    <div className="space-y-3">
      <p className="label">
        1. Filme ta vidéo * <span className="text-stone-500 font-normal">(2 minutes maximum)</span>
      </p>

      {etat === "repos" && (
        <button
          type="button"
          onClick={() => ouvrirCamera()}
          disabled={pasDeCamera}
          className="w-full flex flex-col items-center justify-center gap-1 border-2 border-dashed border-cyan-400/60 rounded-2xl p-6 hover:bg-cyan-400/10 transition"
        >
          <span className="text-4xl" aria-hidden="true">🎥</span>
          <span className="font-bold text-cyan-400">Ouvrir la caméra</span>
          <span className="text-xs text-stone-400">Présente ton article face caméra, comme en boutique.</span>
        </button>
      )}

      {(etat === "camera" || etat === "enregistre") && (
        <div className="relative rounded-2xl overflow-hidden bg-black">
          <video ref={ecran} muted playsInline className="w-full aspect-video object-cover" />
          {etat === "enregistre" && (
            <span className="absolute top-3 left-3 bg-red-600 text-white text-sm font-bold px-3 py-1 rounded-full">
              ● {minSec(secondes)} / {minSec(DUREE_MAX)}
            </span>
          )}
          <div className="absolute bottom-3 inset-x-3 flex justify-center gap-3">
            {etat === "camera" ? (
              <>
                <button type="button" onClick={retourner} className="btn-discret bg-black/70">↻ Retourner</button>
                <button type="button" onClick={demarrer} className="bg-red-600 hover:bg-red-500 text-white font-bold rounded-full px-5 py-2.5">
                  ● Démarrer
                </button>
              </>
            ) : (
              <button type="button" onClick={arreter} className="bg-white text-black font-bold rounded-full px-5 py-2.5">
                ■ Arrêter
              </button>
            )}
          </div>
        </div>
      )}

      {etat === "revoir" && apercu && (
        <div className="space-y-2">
          <video src={apercu} controls playsInline className="w-full aspect-video rounded-2xl bg-black" />
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-emerald-300 font-bold">
              ✓ Vidéo prête{video ? ` · ${(video.size / 1024 / 1024).toFixed(1)} Mo` : ""}
            </span>
            <button type="button" onClick={recommencer} className="btn-contour text-xs px-4 py-2">
              ↺ Recommencer
            </button>
          </div>
        </div>
      )}

      {pasDeCamera && <p className="text-xs text-stone-400">Ce navigateur ne permet pas de filmer. Utilise Chrome, Edge ou Safari à jour.</p>}
      {erreur && <div className="alerte-erreur">{erreur}</div>}
    </div>
  );
}
