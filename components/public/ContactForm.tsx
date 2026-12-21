"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { mockMode } from "@/lib/api/client";

const topics = ["General inquiry", "Coin or payment question", "Watch & Earn", "Premium plans", "Technical support", "Account & safety", "Report a title", "Accessibility feedback", "Content & creative partnerships"];
const attachmentTypes = [".png", ".jpg", ".jpeg", ".pdf", ".txt"];
const initialValues = { name: "", email: "", category: topics[0], message: "", consent: false, reference: "", title: "", issue: "" };
type Fields = typeof initialValues;
type Errors = Partial<Record<keyof Fields | "attachment", string>>;

export function ContactForm() {
  if (mockMode) return <ContactExercise/>;
  return (
    <div className="care-form">
      <p>Contact is currently unavailable. Please try again later.</p>
      <Link className="care-button secondary" href="/help">Visit the help centre</Link>
    </div>
  );
}

function ContactExercise() {
  const [values, setValues] = useState<Fields>(initialValues);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"editing" | "preparing" | "ready">("editing");
  const [attachmentName, setAttachmentName] = useState("");
  const [attachmentError, setAttachmentError] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const readyHeading = useRef<HTMLHeadingElement>(null);
  const isTitleReport = values.category === "Report a title";

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (state === "ready") readyHeading.current?.focus();
  }, [state]);

  function update<Key extends keyof Fields>(key: Key, value: Fields[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function reviewAttachment(input: HTMLInputElement) {
    const file = input.files?.[0];
    setErrors((current) => ({ ...current, attachment: undefined }));
    setAttachmentName("");
    setAttachmentError("");
    if (!file) return;
    if (file.size > 10 * 1024 * 1024 || !attachmentTypes.some((extension) => file.name.toLowerCase().endsWith(extension))) {
      setAttachmentError("Choose a PNG, JPEG, PDF or TXT file up to 10 MB.");
    } else {
      setAttachmentName(file.name);
    }
    input.value = "";
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state !== "editing") return;
    const next: Errors = {};
    if (values.name.trim().length < 2) next.name = "Enter a name with at least 2 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = "Enter a valid email address.";
    if (values.message.trim().length < 20) next.message = "Add at least 20 characters so the inquiry has context.";
    if (isTitleReport && !values.title.trim()) next.title = "Enter the film or series title.";
    if (isTitleReport && !values.issue) next.issue = "Choose the issue type.";
    if (!values.consent) next.consent = "Confirm that you understand this is a local preview.";
    if (attachmentError) next.attachment = attachmentError;
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
      return;
    }
    setState("preparing");
    timer.current = setTimeout(() => setState("ready"), 450);
  }

  if (state === "ready") {
    return (
      <div className="care-form care-contact-preview" role="status">
        <p>INQUIRY PREVIEW READY</p>
        <h2 ref={readyHeading} tabIndex={-1}>Thank you, {values.name.trim()}.</h2>
        <p>Your inquiry has not been sent or saved. This preview stays on this page until you leave or refresh.</p>
        <dl>
          <div><dt>Topic</dt><dd>{values.category}</dd></div>
          <div><dt>Reply address</dt><dd>{values.email.trim()}</dd></div>
          {values.reference.trim() && <div><dt>Reference</dt><dd>{values.reference.trim()}</dd></div>}
          {isTitleReport && <div><dt>Title report</dt><dd>{values.title.trim()} · {values.issue}</dd></div>}
          {attachmentName && <div><dt>Attachment name</dt><dd>{attachmentName}</dd></div>}
        </dl>
        <p className="care-preview-message">{values.message}</p>
        <button type="button" className="care-button secondary" onClick={() => setState("editing")}>Edit inquiry</button>
      </div>
    );
  }

  return (
    <form ref={form} className="care-form care-support-form" onSubmit={submit} noValidate aria-busy={state === "preparing"}>
      <p className="care-note">Local preview. Use fictional details and keep passwords, card numbers and one-time codes private.</p>
      <div className="care-form-row">
        <label>Your name
          <input name="name" aria-label="Your name" autoComplete="name" value={values.name} maxLength={100} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "contact-name-error" : undefined} onChange={(event) => update("name", event.target.value)} required/>
          {errors.name && <span className="care-error" id="contact-name-error">{errors.name}</span>}
        </label>
        <label>Email address
          <input name="email" aria-label="Email address" autoComplete="email" type="email" value={values.email} maxLength={254} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "contact-email-error" : undefined} onChange={(event) => update("email", event.target.value)} required/>
          {errors.email && <span className="care-error" id="contact-email-error">{errors.email}</span>}
        </label>
      </div>
      <label>Topic
        <select aria-label="Inquiry category" value={values.category} onChange={(event) => update("category", event.target.value)} required>
          {topics.map((topic) => <option key={topic}>{topic}</option>)}
        </select>
      </label>
      <label>Reference (optional)
        <input name="reference" maxLength={100} placeholder="Receipt or payment reference" value={values.reference} onChange={(event) => update("reference", event.target.value)}/>
      </label>
      {isTitleReport && (
        <div className="care-form-row">
          <label>Film or series title
            <input value={values.title} maxLength={160} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "contact-title-error" : undefined} onChange={(event) => update("title", event.target.value)} required/>
            {errors.title && <span className="care-error" id="contact-title-error">{errors.title}</span>}
          </label>
          <label>Issue type
            <select value={values.issue} aria-invalid={Boolean(errors.issue)} aria-describedby={errors.issue ? "contact-issue-error" : undefined} onChange={(event) => update("issue", event.target.value)} required>
              <option value="">Choose an issue</option>
              <option>Title or artwork details</option>
              <option>Accessibility</option>
              <option>Age rating or content concern</option>
              <option>Playback problem</option>
            </select>
            {errors.issue && <span className="care-error" id="contact-issue-error">{errors.issue}</span>}
          </label>
        </div>
      )}
      <label>Describe the issue
        <textarea aria-label="Your message" name="message" placeholder="Tell us what happened…" minLength={20} maxLength={4000} value={values.message} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "contact-message-error" : undefined} onChange={(event) => update("message", event.target.value)} required/>
        {errors.message && <span className="care-error" id="contact-message-error">{errors.message}</span>}
      </label>
      <label className="care-checkbox">
        <input type="checkbox" checked={values.consent} aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? "contact-consent-error" : undefined} onChange={(event) => update("consent", event.target.checked)}/>
        I understand this previews an inquiry locally and does not send it.
      </label>
      {errors.consent && <p className="care-error" id="contact-consent-error">{errors.consent}</p>}
      <div className="care-attachment">
        <label>Attach file (optional)
          <input type="file" accept={attachmentTypes.join(",")} aria-invalid={Boolean(attachmentError)} aria-describedby="contact-attachment-hint" onChange={(event) => reviewAttachment(event.target)}/>
        </label>
        <p id="contact-attachment-hint">{attachmentError || "PNG, JPEG, PDF or TXT up to 10 MB. The preview shows the file name only."}</p>
        {attachmentName && (
          <p>{attachmentName} <button className="care-text-button" type="button" onClick={() => setAttachmentName("")}>Remove</button></p>
        )}
        {attachmentError && <button className="care-text-button" type="button" onClick={() => { setAttachmentError(""); setErrors((current) => ({ ...current, attachment: undefined })); }}>Clear attachment</button>}
      </div>
      <button className="care-button" disabled={state === "preparing"} type="submit">{state === "preparing" ? "Preparing preview…" : "Preview inquiry"}</button>
      {state === "preparing" && <p role="status">Checking the local preview…</p>}
    </form>
  );
}
