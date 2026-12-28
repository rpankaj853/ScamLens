import { Evidence, type EvidenceData } from "./Evidence";
import { useState, useRef } from "react";
import {
  ScanLine,
  ShieldCheck,
  LockKeyhole,
  ArrowRight,
  Landmark,
  QrCode,
  Package,
  BriefcaseBusiness,
  Globe2,
  ChevronDown,
  MessageSquareText,
  ScanSearch,
  CircleHelp,
  X,
  Check,
  TriangleAlert,
} from "lucide-react";
import "./App.css";
const samples = [
  {
    label: "UPI refund",
    icon: QrCode,
    text: "Scan this QR code to receive your refund immediately.",
  },
  {
    label: "Bank KYC",
    icon: Landmark,
    text: "Your bank account will be blocked today. Update your KYC immediately at https://verify.example.invalid",
  },
  {
    label: "Delivery fee",
    icon: Package,
    text: "Parcel on hold. Pay ₹25 within 10 minutes to confirm delivery.",
  },
  {
    label: "Job offer",
    icon: BriefcaseBusiness,
    text: "You have been selected for a remote job! Pay a registration fee to get started.",
  },
];
const labels = {
  high_risk: ["High risk", "उच्च जोखिम", "High risk"],
  suspicious: ["Suspicious", "संदिग्ध", "Shak hai"],
  low_risk: ["Low risk", "कम जोखिम", "Kam risk"],
  inconclusive: ["Inconclusive", "अस्पष्ट", "Pakka nahi"],
};
type Assessment = EvidenceData & {
  risk: keyof typeof labels;
  summary: string;
  category: string;

  actions: string[];
  avoid: string[];
  mode: string;
  ai_status: "off" | "insufficient" | "unavailable" | "limited" | "applied";
  context: string | null;
};
const statusLabels = {
  off: ["Rules only", "नियम आधारित जाँच", "Rules only"],
  insufficient: [
    "Rules only · too few signals for AI",
    "एआई के लिए पर्याप्त संकेत नहीं हैं",
    "AI ke liye signals kam hain",
  ],
  unavailable: [
    "Rules only · AI unavailable",
    "एआई उपलब्ध नहीं है · नियम आधारित जाँच",
    "AI unavailable · rules only",
  ],
  limited: [
    "Rules only · AI limit reached",
    "एआई सीमा पूरी हुई · नियम आधारित जाँच",
    "AI limit poori hui · rules only",
  ],
  applied: [
    "AI-prioritized signals",
    "एआई ने संकेतों को प्राथमिकता दी",
    "AI ne signals prioritize kiye",
  ],
};
const languages = ["en", "hi", "hinglish"];
function Report({
  data,
  text,
  index,
}: {
  data: Assessment;
  text: string;
  index: number;
}) {
  return (
    <section
      className={"panel report " + data.risk}
      tabIndex={-1}
      id="result"
      lang={["en", "hi", "hi-Latn"][index]}
    >
      <small>
        {data.category} · {statusLabels[data.ai_status]?.[index]}
      </small>
      <h2>{labels[data.risk][index]}</h2>
      <p>{data.summary}</p>
      {data.context && (
        <p className="border-l-2 border-emerald-400 pl-4">{data.context}</p>
      )}
      <Evidence data={data} text={text} index={index} />
      <p className="flex gap-3">
        <Check />
        {data.actions[0]}
      </p>
      <p className="flex gap-3">
        <TriangleAlert />
        {data.avoid[0]}
      </p>
      <small>
        {
          [
            "Limited pattern check. Sender and links are not verified.",
            "सीमित जाँच। भेजने वाले और लिंक की पुष्टि नहीं हुई है।",
            "Limited check. Sender aur links verified nahi hain.",
          ][index]
        }
      </small>
    </section>
  );
}
export default function App() {
  const [text, set] = useState(""),
    [lang, L] = useState("en"),
    [data, D] = useState<Assessment>(),
    [busy, B] = useState(false),
    [error, E] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  function change(value: string) {
    set(value);
    D(undefined);
    E("");
  }
  const size = Array.from(text).length;
  async function run(language = lang) {
    B(true);
    E("");
    try {
      const r = await fetch("/api/v1/analyses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, explanation_language: language }),
        signal: AbortSignal.timeout(12000),
      });
      if (!r.ok) throw Error();
      D(await r.json());
      L(language);
      requestAnimationFrame(() => {
        document.getElementById("result")?.focus();
      });
    } catch {
      E(
        "Analysis unavailable. Check that the local API is running and try again.",
      );
    } finally {
      B(false);
    }
  }
  return (
    <>
      <header>
        <nav className="flex justify-between items-center">
          <strong className="flex items-center gap-2">
            <ScanLine size={32} />
            ScamLens
          </strong>
          <button
            className="flex gap-2 items-center"
            onClick={() => dialog.current?.showModal()}
          >
            <CircleHelp size={17} />
            How it works
          </button>
        </nav>
      </header>
      <main>
        <section className="hero">
          <div className="radar" aria-hidden>
            <ShieldCheck size={88} strokeWidth={1.3} />
            <i />
            <i />
            <i />
          </div>
          <div className="eyebrow">
            <span /> MESSAGE CHECKER
          </div>
          <h1>
            See beyond <br />
            the <em>message.</em>
          </h1>
          <p>
            Check a suspicious text for warning signs and learn what to do next.
          </p>
        </section>
        <section className="panel">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label className="flex gap-2 items-center" htmlFor="message">
              <MessageSquareText size={20} />
              Your message
            </label>
            <div className="language">
              <Globe2 size={16} />
              <select
                aria-label="Explanation language"
                disabled={busy}
                value={lang}
                onChange={(e) => {
                  if (data) void run(e.target.value);
                  else L(e.target.value);
                }}
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="hinglish">Hinglish</option>
              </select>
              <ChevronDown size={15} />
            </div>
          </div>
          <div className="field">
            {data ? (
              <button
                disabled={busy}
                className="edit"
                onClick={() => {
                  D(undefined);
                  requestAnimationFrame(() =>
                    document.getElementById("message")?.focus(),
                  );
                }}
              >
                Edit original message
              </button>
            ) : (
              <textarea
                id="message"
                disabled={busy}
                value={text}
                onChange={(e) => change(e.target.value)}
                placeholder="Paste an SMS, WhatsApp message or email here…"
                spellCheck={false}
                autoComplete="off"
              />
            )}
            <div className="flex justify-between">
              <button disabled={!text || busy} onClick={() => change("")}>
                Clear
              </button>
              <span className={size > 5000 ? "error" : ""}>{size} / 5,000</span>
            </div>
          </div>
          <div className="actions flex justify-between items-center gap-4">
            <small className="flex gap-2 items-center">
              <LockKeyhole size={16} />
              Remove private details before pasting.
            </small>
            <button
              className="primary"
              disabled={!!data || busy || !text.trim() || size > 5000}
              onClick={() => run()}
            >
              <ScanSearch size={19} />
              {busy
                ? "Analyzing…"
                : data
                  ? "Analysis complete"
                  : "Analyze message"}
              <ArrowRight size={18} />
            </button>
          </div>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
        </section>
        {data && (
          <Report data={data} text={text} index={languages.indexOf(lang)} />
        )}
        <aside className="flex gap-3 items-center flex-wrap">
          <small>Try an example</small>
          {samples.map((s) => (
            <button
              disabled={busy}
              key={s.label}
              onPointerMove={(e) => {
                const b = e.currentTarget;
                e.currentTarget.style.setProperty(
                  "--x",
                  String(e.clientX - b.getBoundingClientRect().left) + "px",
                );
              }}
              onClick={() => change(s.text)}
            >
              <s.icon size={16} />
              {s.label}
            </button>
          ))}
        </aside>
      </main>
      <dialog ref={dialog}>
        <button
          className="float-right"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <h2>How it works</h2>
        <p>
          Paste text without personal details. Choose an explanation language
          and select Analyze message.
        </p>
        <p>
          The local API checks for phrases such as payment demands and threats.
          It does not open links or save messages. If enabled, OpenAI receives
          only warning categories to select two related signals. Risk levels and
          guidance come from local rules.
        </p>
        <p>
          Results can miss scams or flag genuine messages. Verify important
          requests independently.
        </p>
      </dialog>
    </>
  );
}
