import { useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";
import type { Copy } from "../i18n";

interface Props {
  t: Copy["auth"];
  onClose: () => void;
}

export function AuthModal({ t, onClose }: Props) {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  // Sin hash en la URL de retorno: Supabase agrega sus tokens en el hash.
  // El parámetro next=app hace que main.tsx lleve al usuario a la biblioteca.
  const redirectTo = `${window.location.origin}/?next=app`;

  async function google() {
    setError(null);
    setInfo(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error) setError(error.message);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);

    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else window.location.hash = "#/app";
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: redirectTo },
      });
      if (error) setError(error.message);
      else if (data.session) window.location.hash = "#/app";
      else setInfo(t.checkEmailConfirm);
    }
    setBusy(false);
  }

  async function magicLink() {
    if (!email) {
      setError(t.needEmail);
      return;
    }
    setBusy(true);
    setError(null);
    setInfo(null);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo },
    });
    if (error) setError(error.message);
    else setInfo(t.checkEmailMagic);
    setBusy(false);
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form
        className="detail auth"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label={mode === "in" ? t.titleIn : t.titleUp}
      >
        <h2>{mode === "in" ? t.titleIn : t.titleUp}</h2>

        <button className="google-btn" type="button" onClick={google} disabled={busy}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.2 5.6c4.3-3.9 6.8-9.7 6.8-16.5z" />
            <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
            <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.2-5.6c-2 1.4-4.7 2.2-8.7 2.2-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
          </svg>
          {t.google}
        </button>
        <p className="auth-or" aria-hidden="true">
          <span>{t.or}</span>
        </p>

        <label>
          {t.email}
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoFocus
          />
        </label>
        <label>
          {t.password}
          <input
            type="password"
            required
            minLength={6}
            autoComplete={mode === "in" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {error && <p className="auth-msg error">{error}</p>}
        {info && <p className="auth-msg">{info}</p>}

        <button className="cta auth-submit" type="submit" disabled={busy}>
          {busy ? t.working : mode === "in" ? t.submitIn : t.submitUp}
        </button>
        <button className="link" type="button" onClick={magicLink} disabled={busy}>
          {t.magic}
        </button>
        <button
          className="link"
          type="button"
          onClick={() => {
            setMode(mode === "in" ? "up" : "in");
            setError(null);
            setInfo(null);
          }}
        >
          {mode === "in" ? t.toUp : t.toIn}
        </button>
        <button className="link muted" type="button" onClick={onClose}>
          {t.close}
        </button>
      </form>
    </div>
  );
}
