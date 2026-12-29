import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Copy, Download, FileText, Printer, Share2, X } from "lucide-react";
import "./ShareReport.css";

// Only local descriptions and labels. Never pass the input, screenshot, URL,
// recovery choices, analysis ID or evidence offsets to an export function.
type Summary = {
  reputation: string[];
  googleWarning: boolean;
  risk: string;
  category: string;
  summary: string;
  warnings: string[];
  precautions: string[];
  actions: string[];
};
export function ShareReport({
  report,
  index,
}: {
  report: Summary;
  index: number;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const [notice, setNotice] = useState("");
  const t = (en: string, hi: string, hg: string) => [en, hi, hg][index];
  const title = t("ScamLens report", "ScamLens रिपोर्ट", "ScamLens report");
  const intro =
    (report.reputation.length
      ? t("Message risk", "संदेश का जोखिम", "Message risk") + " — "
      : "") +
    report.risk +
    " · " +
    report.category;
  const advisory = "https://developers.google.com/safe-browsing/v4/advisory";
  const sections = [
    { heading: "Google Safe Browsing", lines: report.reputation },
    {
      heading: t("Warning signs", "चेतावनी के संकेत", "Warning signs"),
      lines: [...new Set(report.warnings)],
    },
    { heading: t("What to do", "क्या करें", "Kya karein"), lines: report.actions },
    {
      heading: t("What to avoid", "इनसे बचें", "Kya na karein"),
      lines: report.precautions,
    },
  ].filter((s) => s.lines.length);
  const disclaimer = t(
    "This check can miss scams. It does not verify the sender or links. The original message is omitted.",
    "जाँच में धोखाधड़ी छूट सकती है। भेजने वाले या लिंक की पुष्टि नहीं हुई है। मूल संदेश शामिल नहीं है।",
    "Check mein scam miss ho sakta hai. Sender aur links verify nahi hue. Original message shaamil nahi hai.",
  );
  const content = [
    title,
    intro,
    report.summary,
    ...sections.map((s) =>
      [s.heading, ...s.lines.map((line) => "• " + line)].join("\n"),
    ),
    ...(report.googleWarning
      ? ["Advisory provided by Google — " + advisory]
      : []),
    disclaimer,
  ].join("\n\n");
  const shareAvailable = typeof navigator.share === "function";
  async function copy() {
    try {
      await navigator.clipboard.writeText(content);
      setNotice(
        t("Report copied.", "रिपोर्ट कॉपी हो गई।", "Report copy ho gayi."),
      );
    } catch {
      setNotice(
        t(
          "Copy unavailable. Select the preview text or download it.",
          "कॉपी नहीं कर सके। पाठ चुनें या डाउनलोड करें।",
          "Copy nahi hua. Text select ya download karein.",
        ),
      );
    }
  }
  async function share() {
    try {
      setNotice("");
      await navigator.share({ text: content });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        setNotice(
          t(
            "Sharing unavailable. Copy or download instead.",
            "साझा नहीं कर सके। कॉपी या डाउनलोड करें।",
            "Share nahi hua. Copy ya download karein.",
          ),
        );
    }
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([content], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "ScamLens-" + ["en", "hi", "hinglish"][index] + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  return (
    <>
      <button
        className="openReport"
        onClick={() => {
          setNotice("");
          modal.current?.showModal();
        }}
      >
        <FileText size={18} />
        {t(
          "Preview & share report",
          "रिपोर्ट देखें और साझा करें",
          "Report dekhein aur share karein",
        )}
      </button>
      {createPortal(
        <dialog
          className="shareReport"
          lang={["en", "hi", "hi-Latn"][index]}
          ref={modal}
          aria-labelledby="shareTitle"
        >
          <div className="reportTools">
            <button
              className="dismiss"
              aria-label={t(
                "Close report",
                "रिपोर्ट बंद करें",
                "Report band karein",
              )}
              onClick={() => modal.current?.close()}
            >
              <X size={20} />
            </button>
            <h2 id="shareTitle">
              {t(
                "Review before sharing",
                "साझा करने से पहले जाँचें",
                "Share karne se pehle dekhein",
              )}
            </h2>
            <small>
              {t(
                "Includes the assessment and advice only. The message, links, screenshots and recovery choices stay out.",
                "केवल नतीजा और सलाह शामिल हैं। संदेश, लिंक, स्क्रीनशॉट और सहायता के विकल्प शामिल नहीं हैं।",
                "Sirf result aur advice hai. Message, links, screenshots aur recovery choices shaamil nahi hain.",
              )}
            </small>
          </div>
          <article className="reportSheet" tabIndex={0}>
            <div className="reportBrand">{title}</div>
            <h3>{intro}</h3>
            <p>{report.summary}</p>
            {sections.map((section) => (
              <section key={section.heading}>
                <h4>{section.heading}</h4>
                <ul>
                  {section.lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </section>
            ))}
            {report.googleWarning && (
              <a
                href={advisory}
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                Advisory provided by Google
              </a>
            )}
            <footer>{disclaimer}</footer>
          </article>
          <div className="reportTools">
            <div className="exportActions">
              {shareAvailable && (
                <button onClick={share}>
                  <Share2 size={16} />
                  {t("Share", "साझा करें", "Share karein")}
                </button>
              )}
              <button onClick={copy}>
                <Copy size={16} />
                {t("Copy", "कॉपी करें", "Copy karein")}
              </button>
              <button onClick={download}>
                <Download size={16} />
                {t("Download .txt", "डाउनलोड .txt", "Download .txt")}
              </button>
              <button onClick={() => window.print()}>
                <Printer size={16} />
                {t(
                  "Print / Save PDF",
                  "प्रिंट / PDF सहेजें",
                  "Print / PDF save karein",
                )}
              </button>
            </div>
            <div role="status">{notice}</div>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}
