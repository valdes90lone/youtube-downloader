import { faArrowRight, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

type DownloadFormProps = {
  url: string;
  onUrlChange: (value: string) => void;
  isAnalyzing: boolean;
  onAnalyzing: (value: boolean) => void;
  error: string | null;
};

function DownloadForm({
  url,
  onUrlChange,
  onAnalyzing,
  isAnalyzing,
  error,
}: DownloadFormProps) {
  return (
    <div className="flex flex-col bg-base-200 rounded-2xl shadow-2xl border p-5 gap-3  lg:mx-10">
      <span className="font-semibold">Coller le lien de la vidéo</span>
      <span className="text-sm">
        Collez l'URL d'une vidéo pour en récupérer les informations et les
        formats disponibles.
      </span>
      <form
        className="flex gap-2 flex-col lg:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget as HTMLFormElement);
          const target = e.currentTarget;
          const url = form.get("url");
          console.log(url);
          target.reset();
          onAnalyzing(true);
        }}
      >
        <input
          type="url"
          value={url}
          name="url"
          onChange={(e) => onUrlChange(e.target.value)}
          disabled={isAnalyzing}
          className="input w-full"
          placeholder="https://exemple.com/regarder/ma-video"
          required
          autoComplete="off"
        />
        <button
          className="btn btn-primary"
          disabled={url.trim() === "" || isAnalyzing}
        >
          {isAnalyzing ? "Analyse en cours" : "Start Download"}
          <FontAwesomeIcon
            icon={isAnalyzing ? faSpinner : faArrowRight}
            spin={isAnalyzing}
          />
        </button>
      </form>
      {error && <div className="alert alert-error alert-soft">{error?.toString()}</div>}
    </div>
  );
}
export default DownloadForm;
