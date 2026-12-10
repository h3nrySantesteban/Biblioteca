import { useEffect, useState } from "react";
import { copy, detectLang, saveLang, type Lang } from "./i18n";
import { sampleBooks } from "./data/sample";

export default function Landing() {
  const [lang, setLang] = useState<Lang>(detectLang);
  const t = copy[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const choose = (l: Lang) => {
    setLang(l);
    saveLang(l);
  };

  return (
    <div className="landing">
      <div className="lang-switch" role="group" aria-label="Language / Idioma">
        {(["es", "en"] as const).map((l) => (
          <button
            key={l}
            className={lang === l ? "lang active" : "lang"}
            onClick={() => choose(l)}
            aria-pressed={lang === l}
          >
            {l.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="landing-body">
        <p className="eyebrow">Mi Biblioteca · {t.ctaHint}</p>
        <h1 className="landing-title">{t.title}</h1>
        <p className="landing-lead">{t.lead}</p>

        <ul className="points">
          {t.points.map((p) => (
            <li key={p.heading}>
              <strong>{p.heading}</strong>
              <span>{p.text}</span>
            </li>
          ))}
        </ul>

        <a className="cta" href="#/app">
          {t.cta} →
        </a>
      </div>

      <div className="mini-shelf" aria-hidden="true">
        {sampleBooks.slice(0, 7).map((b) => (
          <img key={b.id} src={b.cover} alt="" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
        ))}
      </div>
    </div>
  );
}
