import { useEffect, useMemo, useState } from "react";
import DownloadSummary from "./DownloadSummary";
import type { MediaFormat, VideoInfo } from "../types/download";
import { faDownload, faCircleInfo, faCircleCheck, faCircleXmark, faRotateRight, faStop, faGaugeHigh, faClock, faHardDrive, faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as api from "../services/api";
import type { DownloadEvent } from "../services/api";

type Status = "idle" | "queued" | "downloading" | "processing" | "completed" | "error";
type Props = { videoInfo: VideoInfo; selectedFormat: MediaFormat; destinationName: string; isCustomDestination: boolean; fileName: string; url: string };

function getSizeInMb(value:string) {
  const match=value.match(/[\d.,]+/); if(!match) return 0;
  const number=Number(match[0].replace(",","."));
  return value.toUpperCase().includes("GB") ? number*1024 : number;
}
function formatSize(value:number) { return value>=1024 ? `${(value/1024).toFixed(2)} GB` : `${value.toFixed(1)} MB`; }

export default function DownloadScreen({videoInfo,selectedFormat,destinationName,isCustomDestination,fileName,url}:Props) {
  const [status,setStatus]=useState<Status>("idle");
  const [percentage,setPercentage]=useState(0);
  const [message,setMessage]=useState<string|null>(null);
  const [isSummaryVisible,setIsSummaryVisible]=useState(false);
  const [isStarting,setIsStarting]=useState(false);
  const totalSize=useMemo(()=>getSizeInMb(selectedFormat.fileSize),[selectedFormat.fileSize]);
  const downloadedSize=totalSize*percentage/100;

  useEffect(()=>()=>{ /* EventSource is closed by terminal event or component cleanup below. */ },[]);

  async function handleStart() {
    setIsStarting(true); setMessage(null); setPercentage(0); setStatus("queued");
    try {
      const {downloadId}=await api.startDownload({url,formatId:selectedFormat.id,kind:selectedFormat.kind,extension:selectedFormat.extension,fileName});
      let close=()=>{};
      close=api.subscribeToProgress(downloadId,(event:DownloadEvent)=>{
        if(event.progress!==null && event.progress!==undefined) setPercentage(event.progress);
        if(event.status==="done") {
          setStatus("completed"); setPercentage(100); close();
          if(event.fileUrl) {
            const link=document.createElement("a");
            link.href=api.getDownloadFileUrl(event.fileUrl);
            link.download=fileName;
            document.body.appendChild(link); link.click(); link.remove();
          }
        } else if(event.status==="error") { setStatus("error"); setMessage(event.message||"Le téléchargement a échoué."); close(); }
        else if(event.status==="processing") setStatus("processing");
        else if(event.status==="downloading") setStatus("downloading");
      },(error)=>{setStatus("error");setMessage(error);});
    } catch(error) {
      setStatus("error"); setMessage(error instanceof Error ? error.message : "Impossible de démarrer le téléchargement.");
    } finally { setIsStarting(false); }
  }

  const active=status==="queued"||status==="downloading"||status==="processing";
  const completed=status==="completed";
  const failed=status==="error";
  const percent=Math.min(100,Math.max(0,percentage));
  return <section className="mx-auto w-full min-w-0 max-w-5xl">
    <header className="flex items-center justify-center gap-3 text-center">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl text-primary-content"><FontAwesomeIcon icon={faDownload}/></span>
      <div><h2 className="text-xl font-bold sm:text-2xl">Prêt pour le téléchargement</h2><p className="text-sm text-base-content/60">Vérifie les informations et lance le téléchargement réel.</p></div>
    </header>
    <div className="mt-5 flex justify-end">
      <button type="button" className="btn btn-sm btn-outline gap-2" onClick={()=>setIsSummaryVisible(v=>!v)} aria-expanded={isSummaryVisible}>
        <FontAwesomeIcon icon={isSummaryVisible?faEyeSlash:faEye}/>{isSummaryVisible?"Masquer le récapitulatif":"Afficher le récapitulatif"}
      </button>
    </div>
    {isSummaryVisible&&<div className="mt-3"><DownloadSummary videoInfo={videoInfo} selectedFormat={selectedFormat} destinationName={destinationName} isCustomDestination={isCustomDestination} fileName={fileName}/></div>}
    <section className="mt-5 rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-6" aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><h3 className="font-semibold">Progression du téléchargement</h3><p className="mt-1 break-all text-sm text-base-content/60">{fileName}</p></div>
        <span className={completed?"badge badge-success":failed?"badge badge-error":active?"badge badge-info":"badge badge-ghost"}>{completed?"Terminé":failed?"Échec":status==="processing"?"Finalisation":active?"En cours":"En attente"}</span>
      </div>
      <div className="mt-5"><div className="mb-2 flex justify-between text-sm"><span className="text-base-content/60">Avancement</span><strong>{Math.round(percent)}%</strong></div><progress className={`progress w-full ${completed?"progress-success":"progress-primary"}`} value={percent} max="100"/></div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-base-200 p-3"><p className="flex items-center gap-2 text-xs text-base-content/60"><FontAwesomeIcon icon={faHardDrive}/> Taille estimée</p><p className="mt-1 font-semibold">{totalSize?formatSize(downloadedSize)+" / "+selectedFormat.fileSize:"Progression communiquée par le serveur"}</p></div>
        <div className="rounded-xl bg-base-200 p-3"><p className="flex items-center gap-2 text-xs text-base-content/60"><FontAwesomeIcon icon={faGaugeHigh}/> Vitesse</p><p className="mt-1 font-semibold">Fournie par le moteur</p></div>
        <div className="rounded-xl bg-base-200 p-3"><p className="flex items-center gap-2 text-xs text-base-content/60"><FontAwesomeIcon icon={faClock}/> Temps restant</p><p className="mt-1 font-semibold">Non estimé</p></div>
      </div>
      {status==="idle"&&<p className="mt-4 flex items-start gap-2 text-sm text-base-content/60"><FontAwesomeIcon icon={faCircleInfo}/>Le fichier sera téléchargé par le navigateur lorsque le serveur aura terminé.</p>}
      {completed&&<p className="mt-4 flex items-center gap-2 text-sm text-success"><FontAwesomeIcon icon={faCircleCheck}/>Téléchargement terminé. Le navigateur reçoit maintenant le fichier.</p>}
      {failed&&<p role="alert" className="mt-4 text-sm text-error">{message}</p>}
      {active&&<p className="mt-4 text-sm text-base-content/60">{message||"Le serveur traite le média. Ne ferme pas cette page."}</p>}
      <div className="mt-5 flex justify-center">
        <button type="button" className="btn btn-primary" onClick={handleStart} disabled={active||isStarting||completed}>
          <FontAwesomeIcon icon={completed?faCircleCheck:failed?faRotateRight:faDownload}/>{failed?"Réessayer":completed?"Téléchargement terminé":active?"Téléchargement en cours…":"Démarrer le téléchargement"}
        </button>
      </div>
    </section>
  </section>;
}
