"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { siteConfig } from "@/lib/site";
import { isEmail, sendInquiry } from "@/lib/send";
import type { Mood } from "@/lib/punkt/play-form";
import { link, topics } from "./content";

type Field = "name" | "email" | "message";
const ORDER: Field[] = ["name", "email", "message"];
/** functions/api/contact.js cuts off what is longer, with some room for the topics above the message. */
const LONGEST = 5000;

export function Form() {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  // A page that links here with ?thema=... has its topic ticked already.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("thema");
    const box = id && form.current?.querySelector<HTMLInputElement>(`input[value="${CSS.escape(topics.find((t) => t.id === id)?.name ?? "")}"]`);
    if (box) box.checked = true;
  }, []);

  const tell = (mood: Mood) => form.current?.dispatchEvent(new CustomEvent<Mood>("punkt", { detail: mood, bubbles: true }));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const el = e.currentTarget;
    const data = new FormData(el);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const next: Partial<Record<Field, string>> = {};
    if (!get("name")) next.name = "Bitte tragen Sie Ihren Namen ein.";
    if (!isEmail(get("email"))) next.email = "Diese E-Mail-Adresse ist nicht vollständig. Beispiel: name@firma.de";
    if (get("message").length < 10) next.message = "Bitte schreiben Sie uns kurz, worum es geht.";
    if (get("message").length > LONGEST) next.message = `Das sind ${get("message").length.toLocaleString("de-DE")} Zeichen, möglich sind ${LONGEST.toLocaleString("de-DE")}. Bitte kürzen Sie den Text oder schreiben Sie uns eine E-Mail.`;
    setErrors(next);
    const first = ORDER.find((k) => next[k]);
    if (first) {
      el.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      tell("no");
      return;
    }
    setState("sending");
    tell("send");
    const picked = data.getAll("topic").join(", ");
    const result = await sendInquiry({
      name: get("name"), email: get("email"), company: get("company"),
      message: picked ? `Thema: ${picked}\n\n${get("message")}` : get("message"),
    });
    if (result === "ok") {
      (document.activeElement as HTMLElement | null)?.blur();
      el.reset();
      setState("sent");
      tell("yes");
    } else {
      setState("failed");
      tell("fail");
    }
  }

  const props = (name: Field) => ({
    name, required: true, "aria-invalid": Boolean(errors[name]), "aria-describedby": errors[name] ? `f-${name}-e` : undefined,
    onChange: () => errors[name] && setErrors((x) => ({ ...x, [name]: undefined })),
  });
  const error = (name: Field) => errors[name] && <p id={`f-${name}-e`} className="err">{errors[name]}</p>;

  return (
    <form ref={form} className="form" onSubmit={onSubmit} noValidate>
      <div className="form__two">
        <div className="field">
          <label htmlFor="f-name">Ihr Name</label>
          <input id="f-name" autoComplete="name" {...props("name")} />
          {error("name")}
        </div>
        <div className="field">
          <label htmlFor="f-email">Ihre E-Mail</label>
          <input id="f-email" type="email" inputMode="email" autoComplete="email" {...props("email")} />
          {error("email")}
        </div>
      </div>
      <div className="field">
        <label htmlFor="f-company">Firma (freiwillig)</label>
        <input id="f-company" name="company" autoComplete="organization" />
      </div>
      <fieldset>
        <legend>Worum geht es?</legend>
        <div className="chips">
          {topics.map((t) => (
            <label key={t.id}>
              <input type="checkbox" name="topic" value={t.name} />
              <span>{t.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor="f-message">Ihre Nachricht</label>
        <textarea id="f-message" rows={4} {...props("message")} />
        {error("message")}
      </div>
      <div className="form__end">
        <button className="btn" type="submit" aria-disabled={state === "sending"}>{state === "sending" ? "Wird gesendet" : "Nachricht senden"}</button>
        <p className="small">Was mit Ihren Angaben passiert, steht im <a href={link.privacy}>Datenschutz</a>.</p>
      </div>
      <p className="status" role="status">
        {state === "sent" && "Danke! Ihre Nachricht ist angekommen. Wir melden uns per E-Mail."}
        {state === "failed" && <>Das Senden hat gerade nicht geklappt. Bitte schreiben Sie uns direkt an <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.</>}
      </p>
    </form>
  );
}
