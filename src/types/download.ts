import { type IconDefinition} from "@fortawesome/free-solid-svg-icons";


export type Props = {
  open: boolean;
  onToggleSidebar: (open : boolean) => void;
};

export type StepId = "url" | "formats" | "folder" | "download"; 
  
export type WorkflowStep = { 
  id: StepId; 
  number: number; 
  label: string; 
  description: string; 
  icon : IconDefinition
}; 
  
export type VideoInfo = { 
  title: string; 
  platform: string; 
  duration: string; 
  thumbnailUrl: string; 
  author: string; 
}; 