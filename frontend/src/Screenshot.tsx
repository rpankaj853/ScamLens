import { shotText } from "./shotText";
import { useRef, useState, useEffect, useEffectEvent } from "react";
import { ImagePlus, LoaderCircle } from "lucide-react";
import { validateScreenshot } from "./imageInput";
import "./Screenshot.css";

export function Screenshot({
  index,
  apply,
  hasText,
  disabled,
}: {
  index: number;
  apply: (value: string) => void;
  hasText: boolean;
  disabled: boolean;
}) {
  const t = (value: string) => shotText(value, index);
  const pick = useRef<HTMLInputElement>(null);
  const task = useRef<AbortController | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const [language, setLanguage] = useState("eng");
  useEffect(
    () => () => {
      task.current?.abort();
    },
    [],
  );
  function reset() {
    task.current?.abort();
    task.current = null;
    setDraft(null);
    setError("");
    setStatus("");
    setDrag(false);
  }
  async function scan(file: File) {
    if (disabled || task.current) return;
    reset();
    const controller = new AbortController();
    task.current = controller;
    const { signal } = controller;
    setStatus("Checking image…");
    const timeout = setTimeout(() => {
      if (task.current === controller) {
        reset();
        setError("Reading timed out. Crop the message and try again.");
      }
    }, 60000);
    let validated = false;
    try {
      const image = await validateScreenshot(file);
      validated = true;
      signal.throwIfAborted();
      setStatus("Loading local reader…");
      const { readText } = await import("./reader");
      signal.throwIfAborted();
      const result = await readText(image, language, signal, setStatus);
      signal.throwIfAborted();
      if (!result.trim())
        setError("No text found. Try a clearer crop or paste the message.");
      else setDraft(result.trim());
    } catch (e) {
      if (!signal.aborted)
        setError(
          !validated && e instanceof Error
            ? e.message
            : "Could not read this image. Try another screenshot or paste the text.",
        );
    } finally {
      clearTimeout(timeout);
      if (task.current === controller) {
        task.current = null;
        setStatus("");
      }
    }
  }
  const onPaste = useEffectEvent((event: ClipboardEvent) => {
    const file = event.clipboardData?.files[0];
    if (
      !file?.type.startsWith("image/") ||
      disabled ||
      draft !== null ||
      task.current ||
      document.querySelector("dialog[open]")
    )
      return;
    event.preventDefault();
    void scan(file);
  });
  useEffect(() => {
    const listener = (event: ClipboardEvent) => onPaste(event);
    document.addEventListener("paste", listener);
    return () => document.removeEventListener("paste", listener);
  }, []);
  const size = Array.from(draft ?? "").length;
  return (
    <div
      className={"screenshot" + (drag ? " dragging" : "")}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled && !status && draft === null) setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        if (disabled || status || draft !== null) return;
        if (e.dataTransfer.files.length !== 1) {
          setError("Drop one screenshot at a time.");
          return;
        }
        void scan(e.dataTransfer.files[0]);
      }}
    >
      <input
        ref={pick}
        type="file"
        hidden
        accept="image/png,image/jpeg"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void scan(file);
        }}
      />
      {status ? (
        <div className="shotRow">
          <span role="status">
            <LoaderCircle size={17} className="motion-safe:animate-spin" />
            {t(status)}
          </span>
          <button onClick={reset}>{t("Cancel")}</button>
        </div>
      ) : draft !== null ? (
        <div>
          <label htmlFor="review">{t("Review extracted text")}</label>
          <small>
            {t(
              "Correct errors and remove personal details. Nothing has been submitted.",
            )}
          </small>
          <textarea
            id="review"
            spellCheck={false}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="shotRow">
            <button onClick={reset}>{t("Discard")}</button>
            <button
              disabled={disabled || !draft.trim() || size > 5000}
              onClick={() => {
                apply(draft);
                reset();
                document.getElementById("message")?.focus();
              }}
            >
              {t(hasText ? "Replace message" : "Use extracted text")}
            </button>
          </div>
          {size > 5000 && (
            <small role="alert">{t("Shorten text to 5,000 characters.")}</small>
          )}
        </div>
      ) : (
        <>
          <div className="shotRow">
            <button
              type="button"
              disabled={disabled}
              onClick={() => pick.current?.click()}
            >
              <ImagePlus size={18} /> {t("Add screenshot")}
            </button>
            <select
              aria-label={t("Screenshot language")}
              disabled={disabled}
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="eng">{t("English / Hinglish")}</option>
              <option value="hin+eng">{t("Hindi + English")}</option>
            </select>
          </div>
          <small>
            {t(
              "Choose, paste or drop one PNG or JPEG · 5 MB max · Read on this device",
            )}
          </small>
        </>
      )}
      {error && (
        <p role="alert" className="error">
          {t(error)}
        </p>
      )}
    </div>
  );
}
