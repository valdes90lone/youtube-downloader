import {useEffect,useMemo,useRef,useState} from "react";
import DownloadSummary from "./DownloadSummary";
import type {MediaFormat,VideoInfo} from "../types/download";
import {faDownload,faCircleInfo,faCircleCheck,faRotateRight,faGaugeHigh,faClock,faHardDrive,faEye,faEyeSlash} from "@fortawesome/free-solid-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import * as api from "../services/api";
import type {DownloadEvent} from "../services/api";
type Status="idle"|"queued"|"downloading"|"processing"|"completed"|"error";
type Props={videoInfo:VideoInfo;selectedFormat:MediaFormat;destinationName:string;isCustomDestination:boolean;fileName:string;url:string};
function getEstimatedBytes(value:string){const m=value.match(/[\d.,]+/);if(!m)return null;const n=Number(m[0].replace(",","."));return value.toUpperCase().includes("GB")?n*1024**3:n*1024**2;}
export default function DownloadScreen({videoInfo,selectedFormat,destinationName,isCustomDestination,fileName,url}:Props){
 const [status,setStatus]=useState<Status>("idle");const [event,setEvent]=useState<DownloadEvent|null>(null);const [message,setMessage]=useState<string|null>(null);const [summary,setSummary]=useState(false);const [starting,setStarting]=useState(false);
 const closeRef=useRef<(()=>void)|null>(null);
 useEffect(()=>()=>{closeRef.current?.();},[]);
 const estimated=useMemo(()=>getEstimatedBytes(selectedFormat.fileSize),[selectedFormat.fileSize]);
 async function start(){
  closeRef.current?.();setStarting(true);setMessage(null);setEvent(null);setStatus("queued");
  try{
   const {downloadId}=await api.startDownload({url,formatId:selectedFormat.id,kind:selectedFormat.kind,extension:selectedFormat.extension,fileName});
   closeRef.current=api.subscribeToProgress(downloadId,(e)=>{
    setEvent(e);
    if(e.status==="done"){setStatus("completed");setMessage(e.message||"Téléchargement terminé.");closeRef.current?.();if(e.fileUrl){const a=document.createElement("a");a.href=api.getDownloadFileUrl(e.fileUrl);a.download=e.filename||fileName;document.body.appendChild(a);a.click();a.remove();}}
    else if(e.status==="error"){setStatus("error");setMessage(e.message||"Le téléchargement a échoué.");closeRef.current?.();}
    else if(e.status==="processing")setStatus("processing");else if(e.status==="downloading")setStatus("downloading");
   },m=>{setMessage(m);setStatus("error");});
  }catch(e){setStatus("error");setMessage(e instanceof Error?e.message:"Impossible de démarrer.");}
  finally{setStarting(false);}
 }
 const active=["queued","downloading","processing"].includes(status);const percent=Math.max(0,Math.min(100,event?.progress||0));
 const actualTotal=event?.totalBytes??estimated;const actualDone=event?.downloadedBytes;
 return <section className="mx-auto w-full min-w-0 max-w-5xl">
 <header className="flex items-center justify-center gap-3 text-center"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl text-primary-content"><FontAwesomeIcon icon={faDownload}/></span><div><h2 className="text-xl font-bold sm:text-2xl">Prêt pour le téléchargement</h2><p className="text-sm text-base-content/60">La taille, la vitesse et le temps restant sont actualisés par yt-dlp.</p></div></header>
 <div className="mt-5 flex justify-end"><button type="button" className="btn btn-sm btn-outline gap-2" onClick={()=>setSummary(v=>!v)} aria-expanded={summary}><FontAwesomeIcon icon={summary?faEyeSlash:faEye}/>{summary?"Masquer le récapitulatif":"Afficher le récapitulatif"}</button></div>
 {summary&&<div className="mt-3"><DownloadSummary videoInfo={videoInfo} selectedFormat={selectedFormat} destinationName={destinationName} isCustomDestination={isCustomDestination} fileName={fileName}/></div>}
 <section className="mt-5 rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-6" aria-live="polite">
 <div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><h3 className="font-semibold">Progression du téléchargement</h3><p className="mt-1 break-all text-sm text-base-content/60">{fileName}</p></div><span className={status==="completed"?"badge badge-success":status==="error"?"badge badge-error":active?"badge badge-info":"badge badge-ghost"}>{status==="completed"?"Terminé":status==="error"?"Échec":status==="processing"?"Finalisation":active?"En cours":"En attente"}</span></div>
 <div className="mt-5"><div className="mb-2 flex justify-between text-sm"><span className="text-base-content/60">Avancement</span><strong>{Math.round(percent)}%</strong></div><progress className={`progress w-full ${status==="completed"?"progress-success":"progress-primary"}`} value={percent} max="100"/></div>
 <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
 <div className="rounded-xl bg-base-200 p-3"><p className="flex items-center gap-2 text-xs text-base-content/60"><FontAwesomeIcon icon={faHardDrive}/> Taille transférée</p><p className="mt-1 font-semibold">{actualDone!=null?api.formatBytes(actualDone):"En attente"} / {actualTotal!=null?api.formatBytes(actualTotal):"Estimation indisponible"}</p></div>
 <div className="rounded-xl bg-base-200 p-3"><p className="flex items-center gap-2 text-xs text-base-content/60"><FontAwesomeIcon icon={faGaugeHigh}/> Vitesse</p><p className="mt-1 font-semibold">{api.formatSpeed(event?.speed)}</p></div>
 <div className="rounded-xl bg-base-200 p-3"><p className="flex items-center gap-2 text-xs text-base-content/60"><FontAwesomeIcon icon={faClock}/> Temps restant</p><p className="mt-1 font-semibold">{api.formatEta(event?.eta)}</p></div></div>
 {status==="idle"&&<p className="mt-4 flex items-start gap-2 text-sm text-base-content/60"><FontAwesomeIcon icon={faCircleInfo}/>Le fichier sera transmis par le navigateur une fois le serveur terminé.</p>}
 {status==="completed"&&<p className="mt-4 flex items-center gap-2 text-sm text-success"><FontAwesomeIcon icon={faCircleCheck}/>Téléchargement terminé. {event?.filename||""}</p>}
 {status==="error"&&<p role="alert" className="mt-4 text-sm text-error">{message}</p>}
 {active&&<p className="mt-4 text-sm text-base-content/60">{message||event?.message||"Téléchargement en cours…"}</p>}
 <div className="mt-5 flex justify-center"><button type="button" className="btn btn-primary" onClick={start} disabled={active||starting||status==="completed"}><FontAwesomeIcon icon={status==="completed"?faCircleCheck:status==="error"?faRotateRight:faDownload}/>{status==="error"?"Réessayer":status==="completed"?"Téléchargement terminé":active?"Téléchargement en cours…":"Démarrer le téléchargement"}</button></div>
 </section></section>;
}
