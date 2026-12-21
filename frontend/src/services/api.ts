import type { MediaFormat, VideoInfo } from "../types/download";
const API_BASE_URL=import.meta.env.VITE_API_BASE_URL||"http://127.0.0.1:5000";
export class ApiError extends Error {status:number;constructor(message:string,status:number){super(message);this.name="ApiError";this.status=status;}}
async function request<T>(path:string,init:RequestInit={}):Promise<T>{
 let response:Response;
 try{response=await fetch(`${API_BASE_URL}${path}`,{...init,headers:{"Content-Type":"application/json",...init.headers}});}
 catch{throw new ApiError("Backend inaccessible. Vérifie qu'il est démarré.",0);}
 if(!response.ok){const body=await response.json().catch(()=>null) as {message?:string}|null;throw new ApiError(body?.message||`Erreur HTTP ${response.status}`,response.status);}
 return response.json() as Promise<T>;
}
function formatDuration(seconds?:number|null):string{
 if(seconds==null)return "Durée inconnue";
 const h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),s=Math.floor(seconds%60);
 return h?`${h}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`:`${m}:${String(s).padStart(2,"0")}`;
}
type AnalyzeResponse=Omit<VideoInfo,"duration">&{duration:number|null};
export async function analyzeUrl(url:string):Promise<VideoInfo>{const r=await request<AnalyzeResponse>("/api/analyze",{method:"POST",body:JSON.stringify({url})});return {...r,duration:formatDuration(r.duration)};}
export async function startDownload(payload:{url:string;formatId:string;kind:"video"|"audio";extension:string;fileName:string}){return request<{downloadId:string;status:string}>("/api/download",{method:"POST",body:JSON.stringify(payload)});}
export type PlaylistEntry={id:string;title:string;url:string;duration:number|null;thumbnailUrl?:string};
export type PlaylistInfo={title:string;thumbnailUrl?:string;uploader:string;videoCount:number;truncated:boolean;entries:PlaylistEntry[]};
export async function analyzePlaylist(url:string){return request<PlaylistInfo>("/api/playlist/analyze",{method:"POST",body:JSON.stringify({url})});}
export async function startPlaylistDownload(payload:{url:string;quality:string;title:string;videoCount:number}){return request<{downloadId:string;status:string}>("/api/playlist/download",{method:"POST",body:JSON.stringify(payload)});}
export type DownloadEvent={status:string;progress:number;message?:string|null;fileUrl?:string;downloadedBytes?:number;totalBytes?:number;speed?:number;eta?:number;filename?:string;currentTitle?:string;currentVideo?:number;totalVideos?:number;completedVideos?:number;failedVideos?:number};
export function subscribeToProgress(id:string,callback:(event:DownloadEvent)=>void,onError:(message:string)=>void){
 const source=new EventSource(`${API_BASE_URL}/api/download/${id}/events`);
 source.onmessage=e=>{try{callback(JSON.parse(e.data) as DownloadEvent);}catch{/* ignore malformed SSE */}};
 source.onerror=()=>{source.close();onError("La connexion de suivi a été interrompue. Le serveur peut continuer le téléchargement.");};
 return ()=>source.close();
}
export function getDownloadFileUrl(path:string){return new URL(path,API_BASE_URL).toString();}
export async function checkHealth(){return request<{status:string}>("/api/health");}
export function formatBytes(bytes?:number|null){if(bytes==null||!Number.isFinite(bytes))return "—";const units=["o","Ko","Mo","Go","To"];let n=bytes,i=0;while(n>=1024&&i<units.length-1){n/=1024;i++;}return `${n.toFixed(i===0?0:2)} ${units[i]}`;}
export function formatSpeed(speed?:number|null){return speed?formatBytes(speed)+"/s":"—";}
export function formatEta(seconds?:number|null){if(seconds==null||!Number.isFinite(seconds))return "—";const s=Math.max(0,Math.round(seconds));return s>=3600?`${Math.floor(s/3600)} h ${Math.floor(s%3600/60)} min`:s>=60?`${Math.floor(s/60)} min ${s%60} s`:`${s} s`;}
