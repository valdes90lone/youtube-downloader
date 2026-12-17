
import type { SubmitEventHandler } from "react";

import {
  faArrowRight,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

type DownloadFormProps = {
  url: string;
  onUrlChange: (value: string) => void;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  isAnalyzing: boolean;
  error: string | null;
};

function DownloadForm({
  url,
  onUrlChange,
  onSubmit,
  isAnalyzing,
  error,
}: DownloadFormProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-200 p-5 shadow-2xl lg:mx-10">

      <div className="flex flex-col gap-1">
        <label
          htmlFor="video-url"
          className="font-semibold"
        >
          Coller le lien de la vidéo
        </label>

        <p className="text-sm text-base-content/70">
          Collez l'URL d'une vidéo pour en récupérer les
          informations et les formats disponibles.
        </p>
      </div>

      <form
        className="flex flex-col gap-2 lg:flex-row"
        onSubmit={onSubmit}
      >
        <input
          id="video-url"
          type="url"
          name="url"
          value={url}
          onChange={(event) => onUrlChange(event.target.value)}
          disabled={isAnalyzing}
          className="input w-full"
          placeholder="https://exemple.com/regarder/ma-video"
          autoComplete="off"
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "url-error" : undefined}
        />

        <button
          type="submit"
          className="btn btn-primary shrink-0"
          disabled={!url.trim() || isAnalyzing}
        >
          {isAnalyzing ? "Analyse en cours..." : "Analyser le lien"}

          <FontAwesomeIcon
            icon={isAnalyzing ? faSpinner : faArrowRight}
            spin={isAnalyzing}
          />
        </button>
      </form>

      {error && (
        <div
          id="url-error"
          role="alert"
          className="alert alert-error alert-soft"
        >
          {error}
        </div>
      )}

    </div>
  );
}

export default DownloadForm;
