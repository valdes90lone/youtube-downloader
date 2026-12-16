import { useState } from "react";
import Stepper from "../components/Stepper";
import { type StepId } from "../types/download";
import DownloadForm from "../components/DownloadForm";

function Downloader() {
  const [activeStep, setActiveStep] = useState<StepId>("url");
  const [url, setUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
 
  return (
    <main className="flex flex-col pt-16 w-full  gap-8  items-center">
      <Stepper currentStep={activeStep} />
      <DownloadForm url={url} onUrlChange={setUrl} isAnalyzing={isAnalyzing} onAnalyzing={setIsAnalyzing} error={""}/>
    </main>
  );
}
export default Downloader;
