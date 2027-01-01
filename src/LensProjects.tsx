const copy = {
  fr: [
    ["Support IT · macOS", "Un site ne s’ouvre plus sur un Mac. Par où commencer ?", "J’ai conçu SupLens pour guider le premier diagnostic. Le pilote macOS regroupe les interfaces réseau, les réglages DNS et la route par défaut, puis prépare un résumé des observations à joindre au ticket."],
    ["SOC · Investigation", "Une connexion réussit après plusieurs échecs. Faut-il escalader ?", "Je développe BlueLens pour aider les analystes SOC à comprendre leurs outils et à qualifier les alertes. Dans ce scénario, l’analyste compare le compte, l’adresse source et les horaires avant de décider si la connexion mérite une investigation."]
  ],
  en: [
    ["IT support · macOS", "A website won’t load on a Mac. Where do you start?", "I built SupLens to guide the first troubleshooting steps. The macOS pilot brings together network interfaces, DNS settings and the default route, then prepares a summary of the findings for the support ticket."],
    ["SOC · Investigation", "A login succeeds after several failed attempts. Should you escalate?", "I’m developing BlueLens to help SOC analysts understand their tools and triage alerts. In this scenario, the analyst compares the account, source address and timestamps to decide whether the login warrants further investigation."]
  ]
};

function BlueLensArt() {
  const accent = "#76dcff";
  const id = "blue-glow";
  return <svg className="lens-art" viewBox="0 0 560 400" aria-hidden="true">
    <defs>
      <radialGradient id={id} cy="35%" r="70%">
        <stop stopColor="#175678" />
        <stop offset="1" stopColor="#0b101c" />
      </radialGradient>
    </defs>
    <rect width="560" height="400" fill={`url(#${id})`} />
    <g fill="none" stroke={accent}>
      {[86,110,136,166,200,238,280].map(r =>
        <circle key={r} cx="280" cy="200" r={r} opacity={45/r} />)}
      <g strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M280 144l46 18v34q0 37-46 62-46-25-46-62v-34Z" />
          <path stroke="white" d="M259 199l15 15 28-31" />

      </g>
    </g>
    <g fill={accent}>
      <circle cx="170" cy="200" r="5" /><circle cx="416" cy="200" r="5" />
      <circle cx="280" cy="34" r="4" /><circle cx="280" cy="366" r="4" />
    </g>
  </svg>;
}

export default function LensProjects({ lang }: { lang: keyof typeof copy }) {
  return <>{copy[lang].map(([tag, question, description], index) => {
    const title = index === 0 ? "SupLens" : "BlueLens";
    const demo = lang === "fr" ? "Démonstration de SupLens" : "SupLens demo in French";
    return <article className="project-card lens-project" key={title}>
      {index === 0 && (
        <video className="suplens-demo" controls playsInline preload="none"
          poster="/labs/suplens.webp" src="/labs/suplens.mp4" aria-label={demo}>
          <a href="/labs/suplens.mp4">{demo}</a>
        </video>
      )}
      <details>
        <summary>
          {index === 1 && <BlueLensArt />}
          <span><strong>{title}</strong><small>{tag}</small></span>
        </summary>
        <div className="lens-copy"><b>{question}</b><p>{description}</p></div>
      </details>
    </article>;
  })}</>;
}
