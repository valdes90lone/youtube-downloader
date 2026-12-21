import type { AppSettings } from "../types/download";

type Props = {
  settings: AppSettings;
  onChange: (settings: AppSettings) => void;
};

export default function Settings({ settings, onChange }: Props) {
  const update = (patch: Partial<AppSettings>) => onChange({ ...settings, ...patch });

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-10">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Préférences</p>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Paramètres</h1>
        <p className="mt-2 text-sm text-base-content/60">Configure le comportement par défaut de VIDEO DOWNLOADER.</p>
      </header>

      <section className="mt-8 space-y-6">
        <div className="rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6">
          <h2 className="font-semibold">Préférences de téléchargement</h2>
          <p className="mt-1 text-sm text-base-content/60">Ces choix seront appliqués par défaut lors de la préparation d'un nouveau téléchargement.</p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <label className="form-control gap-2">
              <span className="text-sm font-medium">Type de média préféré</span>
              <select className="select select-bordered w-full" value={settings.preferredMediaType} onChange={(e) => update({ preferredMediaType: e.target.value as AppSettings["preferredMediaType"] })}>
                <option value="video">Vidéo</option>
                <option value="audio">Audio</option>
              </select>
            </label>
            <label className="form-control gap-2">
              <span className="text-sm font-medium">Qualité vidéo par défaut</span>
              <select className="select select-bordered w-full" value={settings.defaultQuality} onChange={(e) => update({ defaultQuality: e.target.value as AppSettings["defaultQuality"] })}>
                <option value="360p">360p</option>
                <option value="480p">480p</option>
                <option value="720p">720p HD</option>
                <option value="1080p">1080p Full HD</option>
              </select>
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6">
          <h2 className="font-semibold">Étapes du téléchargement</h2>
          <label className="mt-4 flex cursor-pointer items-start justify-between gap-4">
            <span>
              <span className="block text-sm font-medium">Ignorer automatiquement l'étape 2 (choix du format)</span>
              <span className="mt-1 block text-xs text-base-content/60">Après l'analyse, l'application sélectionne le format correspondant à tes préférences et passe directement à l'étape 3. Tu peux désactiver cette option pour choisir manuellement.</span>
            </span>
            <input type="checkbox" className="toggle toggle-primary shrink-0" checked={settings.skipFormatStep} onChange={(e) => update({ skipFormatStep: e.target.checked })} />
          </label>
        </div>

        <div className="rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6">
          <h2 className="font-semibold">Après le téléchargement</h2>
          <label className="mt-4 flex cursor-pointer items-start justify-between gap-4">
            <span>
              <span className="block text-sm font-medium">Télécharger automatiquement le fichier</span>
              <span className="mt-1 block text-xs text-base-content/60">Le navigateur récupère le fichier dès que le backend a terminé.</span>
            </span>
            <input type="checkbox" className="toggle toggle-primary shrink-0" checked={settings.autoDownload} onChange={(e) => update({ autoDownload: e.target.checked })} />
          </label>
        </div>

        <div className="rounded-2xl border border-base-300 bg-base-200/60 p-5">
          <h2 className="text-sm font-semibold">Dossier de destination</h2>
          <p className="mt-2 text-sm leading-relaxed text-base-content/70">Les fichiers sont enregistrés dans le dossier configuré par le backend. Le navigateur ne peut pas modifier directement un dossier du serveur. La sélection du dossier local dépend des permissions du navigateur et sera proposée séparément si elle est prise en charge.</p>
        </div>
      </section>
    </main>
  );
}
