import { Awareness } from "./Awareness";
import { BookOpen } from "lucide-react";
import { ShareReport } from "./ShareReport";
import { Recovery } from "./Recovery";
import { Screenshot } from "./Screenshot";
import { Evidence, type EvidenceData } from "./Evidence";
import { useEffect, useState, useRef } from "react";
import {
  ScanLine,
  Pause,
  Play,
  Link2,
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
  Check,
  TriangleAlert,
} from "lucide-react";
import "./App.css";
import "./language.css";
import { HowItWorks } from "./HowItWorks";
const samples = [
  {
    label: "Misleading link",
    icon: Link2,
    text: "Update your KYC at https://paytm-login.example.invalid or visit http://192.0.2.15/verify",
  },
  {
    label: "Secret payment",
    icon: LockKeyhole,
    text: "Keep this secret. Pay ₹500 to release the reward.",
  },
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
  analysis_id: string;
  risk: keyof typeof labels;
  summary: string;
  category: string;

  actions: string[];
  avoid: string[];
  mode: string;
  contextual: boolean;
  classified: boolean;
  ai_status:
    | "uncertain"
    | "off"
    | "insufficient"
    | "unavailable"
    | "limited"
    | "applied";
  context: string | null;
};
const statusLabels = {
  uncertain: [
    "Rules only · context unclear",
    "संदर्भ स्पष्ट नहीं है · स्थानीय जाँच",
    "Context clear nahi hai · rules only",
  ],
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
  recoverySite,
  data,
  text,
  index,
}: {
  recoverySite?: string;
  data: Assessment;
  text: string;
  index: number;
}) {
  const [lookups, setLookups] = useState<Record<number, string>>({});
  const lookup = lookups[0];
  const singleLink =
    data.link_count === 1 &&
    data.risk === "inconclusive" &&
    !data.findings.length;
  const checked =
    singleLink && (lookup === "no_match" || lookup === "possible_threat");
  const danger = lookup === "possible_threat";
  const title = danger
    ? ["Possible threat", "संभावित खतरा", "Khatra ho sakta hai"]
    : [
        "No known threat found",
        "कोई ज्ञात खतरा नहीं मिला",
        "Koi known threat nahi mila",
      ];
  const explanation = danger
    ? [
        "Google Safe Browsing flagged this URL. Avoid opening it.",
        "Google Safe Browsing ने इस लिंक पर चेतावनी दी है। इसे न खोलें।",
        "Google Safe Browsing ne is URL par warning di hai. Ise na kholein.",
      ]
    : [
        "Google Safe Browsing found no match for this URL. New or unreported threats can still be missed.",
        "Google Safe Browsing में इस लिंक के लिए कोई खतरा नहीं मिला। नए खतरों का पता छूट सकता है।",
        "Google Safe Browsing ko is URL ke liye koi match nahi mila. Naye threats miss ho sakte hain.",
      ];
  return (
    <section
      className={"panel report " + data.risk}
      tabIndex={-1}
      id="result"
      lang={["en", "hi", "hi-Latn"][index]}
    >
      <div
        className="verdict"
        aria-live="polite"
        data-reputation={checked ? lookup : undefined}
      >
        <div className="badgeIcon">
          {checked ? (
            danger ? (
              <TriangleAlert />
            ) : (
              <Check />
            )
          ) : data.risk === "low_risk" ? (
            <ShieldCheck />
          ) : data.risk === "inconclusive" ? (
            <CircleHelp />
          ) : (
            <TriangleAlert />
          )}
        </div>
        <div>
          {checked ? (
            <>
              <small>
                {
                  ["Website reputation", "वेबसाइट की जाँच", "Website reputation"][
                    index
                  ]
                }{" "}
                · Google Safe Browsing
              </small>
              <h2>{title[index]}</h2>
              <p>{explanation[index]}</p>
              {danger && (
                <a
                  className="underline"
                  href="https://developers.google.com/safe-browsing/v4/advisory"
                  target="_blank"
                  rel="noreferrer"
                >
                  Advisory provided by Google
                </a>
              )}
            </>
          ) : (
            <>
              <small>
                {data.category} ·{" "}
                {data.classified
                  ? [
                      "Hybrid check · rules + AI",
                      "संयुक्त जाँच · नियम और एआई",
                      "Hybrid check · rules aur AI",
                    ][index]
                  : data.contextual
                    ? ["AI context check", "एआई संदर्भ जाँच", "AI context check"][
                        index
                      ]
                    : statusLabels[data.ai_status]?.[index]}
              </small>
              <h2>{labels[data.risk][index]}</h2>
              <p>{data.summary}</p>
            </>
          )}
        </div>
      </div>
      {data.context &&
        !data.findings.some((f) => f.explanation === data.context) && (
          <p className="border-l-2 border-emerald-400 pl-4">{data.context}</p>
        )}
      <Evidence
        onLookup={(n, status) =>
          setLookups((previous) => ({ ...previous, [n]: status }))
        }
        key={data.analysis_id}
        data={data}
        text={text}
        index={index}
      />
      <div className="advice">
        <div>
          <h3>
            <Check size={18} />
            {["Next step", "अगला कदम", "Agla step"][index]}
          </h3>
          <p>{data.actions[0]}</p>
        </div>
        <div>
          <h3>
            <TriangleAlert size={18} />
            {["Avoid", "इनसे बचें", "Kya na karein"][index]}
          </h3>
          <p>{data.avoid[0]}</p>
        </div>
      </div>
      <ShareReport
        key={"share-" + data.analysis_id}
        index={index}
        report={{
          reputation: data.links.flatMap((_, n) => {
            const status = lookups[n];
            if (status !== "possible_threat" && status !== "no_match")
              return [];
            const result =
              status === "possible_threat"
                ? ["Possible threat", "संभावित खतरा", "Khatra ho sakta hai"]
                : [
                    "No known threat found",
                    "कोई ज्ञात खतरा नहीं मिला",
                    "Koi known threat nahi mila",
                  ];
            return [
              ["Link", "लिंक", "Link"][index] +
                " " +
                (n + 1) +
                " — " +
                result[index],
            ];
          }),
          googleWarning: Object.values(lookups).includes("possible_threat"),
          risk: labels[data.risk][index],
          category: data.category,
          summary: data.summary,
          warnings: [
            ...data.findings.map((f) => f.explanation),
            ...data.links.flatMap((link) =>
              link.indicators.map((item) => item.detail),
            ),
            ...(data.context ? [data.context] : []),
          ],
          actions: data.actions,
          precautions: data.avoid,
        }}
      />
      {recoverySite && (
        <Recovery site={recoverySite} key={"help-" + data.analysis_id} index={index} />
      )}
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
  const [paused, setPaused] = useState(false);
  const [site, setSite] = useState(() => {
    try {
      const saved = localStorage.getItem("scamlens.language");
      if (saved && languages.includes(saved)) return saved;
    } catch {
      /* storage unavailable */
    }
    return "en";
  });
  const i = languages.indexOf(site);
  const t = (en: string, hi: string, hg: string) => [en, hi, hg][i];
  useEffect(() => {
    document.documentElement.lang = ["en", "hi", "hi-Latn"][i];
    document.title =
      "ScamLens · " + ["Message checker", "संदेश की जाँच", "Message check"][i];
    try {
      localStorage.setItem("scamlens.language", site);
    } catch {
      /* optional preference */
    }
  }, [i, site]);
  const [text, set] = useState(""),
    [lang, L] = useState(site),
    [reports, D] = useState<Record<string, Assessment>>(),
    [busy, B] = useState(false),
    [error, E] = useState("");
  const data = reports?.[lang];
  const [keepRecoveryAbove, setKeepRecoveryAbove] = useState(false);
  const [available, setAvailable] = useState<"hybrid" | "context" | null>(null);
  const [consent, setConsent] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/v1/features", { signal: controller.signal })
      .then((r) => r.json())
      .then((f) =>
        setAvailable(
          f.hybrid === true ? "hybrid" : f.context === true ? "context" : null,
        ),
      )
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const dialog = useRef<HTMLDialogElement>(null);
  function change(value: string) {
    set(value);
    D(undefined);
    setConsent(false);
    E("");
  }
  const size = Array.from(text).length;
  async function run(language = lang) {
    B(true);
    E("");
    try {
      const r = await fetch("/api/v1/analyses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(consent ? { "X-ScamLens-AI": "1" } : {}),
        },
        body: JSON.stringify({
          text,
          allow_hybrid: available === "hybrid" && consent,
          allow_context: available === "context" && consent,
          explanation_language: language,
        }),
        signal: AbortSignal.timeout(12000),
      });
      if (!r.ok) throw Error();
      const { translations, ...current } = await r.json();
      // Keep an open plan mounted so a slow response cannot erase private choices.
      const openPlan = document.querySelector("details.recovery[open]");
      setKeepRecoveryAbove(!!openPlan);
      D({ ...translations, [language]: current });
      L(language);
      requestAnimationFrame(() => {
        if (openPlan?.contains(document.activeElement)) return;
        const report = document.getElementById("result");
        report?.focus({ preventScroll: true });
        report?.scrollIntoView({ block: "start" });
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
          <div className="navTools">
            <a
              href="#awareness"
              aria-label={t(
                "Scam awareness",
                "धोखाधड़ी से बचाव",
                "Scam awareness",
              )}
            >
              <BookOpen size={18} />
              <span>
                {t("Scam awareness", "धोखाधड़ी से बचाव", "Scam awareness")}
              </span>
            </a>
            <button
              aria-label={t(
                "How it works",
                "यह कैसे काम करता है",
                "Kaise kaam karta hai",
              )}
              className="flex gap-2 items-center"
              onClick={() => dialog.current?.showModal()}
            >
              <CircleHelp size={17} />
              <span>
                {t("How it works", "यह कैसे काम करता है", "Kaise kaam karta hai")}
              </span>
            </button>
            <div className="language">
              <Globe2 size={16} />
              <select
                aria-label={t(
                  "Site language",
                  "वेबसाइट की भाषा",
                  "Site ki language",
                )}
                value={site}
                disabled={busy}
                onChange={(e) => {
                  setSite(e.target.value);
                  L(e.target.value);
                }}
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="hinglish">Hinglish</option>
              </select>
              <ChevronDown size={15} />
            </div>
          </div>
        </nav>
      </header>
      <main>
        <section className="hero">
          <div className="radar" data-paused={paused}>
            <div className="radarFace" aria-hidden="true">
              <ShieldCheck size={88} strokeWidth={1.3} />
              <i />
              <i />
              <i />
            </div>
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-label={
                paused
                  ? t(
                      "Resume radar animation",
                      "रडार फिर चलाएँ",
                      "Radar phir chalayein",
                    )
                  : t("Pause radar animation", "रडार रोकें", "Radar rokein")
              }
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          </div>
          <div className="eyebrow">
            <span /> {t("MESSAGE CHECKER", "संदेश की जाँच", "MESSAGE CHECK")}
          </div>
          <h1>
            {t("See beyond", "संदेश को", "Message ko")} <br />
            {t("the ", "", "")}
            <em>{t("message.", "परखें।", "parkhein.")}</em>
          </h1>
          <p>
            {t(
              "Check a suspicious text for warning signs and learn what to do next.",
              "संदिग्ध संदेश में खतरे के संकेत पहचानें और जानें कि आगे क्या करें।",
              "Suspicious message ke warning signs pehchanein aur jaanein ab kya karein.",
            )}
          </p>
        </section>
        {(!data || keepRecoveryAbove) && (
          <Recovery site={site} index={languages.indexOf(lang)} />
        )}
        <section className="panel">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label className="flex gap-2 items-center" htmlFor="message">
              <MessageSquareText size={20} />
              {t("Your message", "आपका संदेश", "Aapka message")}
            </label>
            <div className="language">
              <Globe2 size={16} />
              <select
                aria-label={t(
                  "Explanation language",
                  "नतीजे की भाषा",
                  "Result ki language",
                )}
                disabled={busy}
                value={lang}
                onChange={(e) => {
                  L(e.target.value);
                }}
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="hinglish">Hinglish</option>
              </select>
              <ChevronDown size={15} />
            </div>
          </div>
          {!data && (
            <Screenshot
              index={i}
              apply={change}
              hasText={!!text}
              disabled={busy}
            />
          )}
          <div className="field">
            {data ? (
              <button
                disabled={busy}
                className="edit"
                onClick={() => {
                  D(undefined);
                  setConsent(false);
                  requestAnimationFrame(() =>
                    document.getElementById("message")?.focus(),
                  );
                }}
              >
                {t(
                  "Edit original message",
                  "मूल संदेश बदलें",
                  "Original message badlein",
                )}
              </button>
            ) : (
              <textarea
                id="message"
                disabled={busy}
                value={text}
                onChange={(e) => change(e.target.value)}
                placeholder={t(
                  "Paste an SMS, WhatsApp message or email here…",
                  "एसएमएस, WhatsApp संदेश या ईमेल यहाँ पेस्ट करें…",
                  "SMS, WhatsApp message ya email yahan paste karein…",
                )}
                spellCheck={false}
                autoComplete="off"
              />
            )}
            <div className="flex justify-between">
              <button disabled={!text || busy} onClick={() => change("")}>
                {t("Clear", "हटाएँ", "Hataayein")}
              </button>
              <span className={size > 5000 ? "error" : ""}>{size} / 5,000</span>
            </div>
          </div>
          {available && !data && (
            <label className="mb-4 flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                className="mt-1 size-5 shrink-0"
                disabled={busy || !text.trim()}
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                {available === "hybrid"
                  ? t(
                      "Use hybrid analysis for this message",
                      "इस संदेश को नियमों और एआई से जाँचें",
                      "Is message ko rules aur AI se check karein",
                    )
                  : t(
                      "Use AI context for this message",
                      "इस संदेश का संदर्भ एआई से जाँचें",
                      "AI se message ka context check karein",
                    )}{" "}
                <small className="block">
                  {t(
                    "Optional paid check. Send selected words and warning labels in message order to OpenAI. Remove private details first. Context may still be inferred.",
                    "वैकल्पिक सशुल्क जाँच। चुने हुए शब्द और चेतावनी के संकेत संदेश के क्रम में OpenAI को भेजें। पहले निजी जानकारी हटाएँ। कुछ संदर्भ का अनुमान लग सकता है।",
                    "Optional paid check. Chune hue words aur warning labels OpenAI ko bhejein. Pehle private details hatayein. Kuch context ka andaaza lag sakta hai.",
                  )}
                </small>
              </span>
            </label>
          )}
          <div className="actions flex justify-between items-center gap-4">
            <small className="flex gap-2 items-center">
              <LockKeyhole size={16} />
              {t(
                "Remove private details before pasting.",
                "पेस्ट करने से पहले निजी जानकारी हटाएँ।",
                "Paste karne se pehle private details hatayein.",
              )}
            </small>
            <button
              className="primary"
              disabled={!!data || busy || !text.trim() || size > 5000}
              onClick={() => run()}
            >
              <ScanSearch size={19} />
              {busy
                ? t("Analyzing…", "जाँच जारी है…", "Check ho raha hai…")
                : data
                  ? t("Analysis complete", "जाँच पूरी हुई", "Check ho gaya")
                  : t("Analyze message", "संदेश जाँचें", "Message check karein")}
              <ArrowRight size={18} />
            </button>
          </div>
          {error && (
            <p role="alert" className="error">
              {t(
                error,
                "जाँच उपलब्ध नहीं है। स्थानीय सेवा जाँचकर दोबारा कोशिश करें।",
                "Analysis abhi available nahi hai. Local API check karke phir try karein.",
              )}
            </p>
          )}
        </section>
        {data && (
          <Report
            key={data.analysis_id}
            recoverySite={keepRecoveryAbove ? undefined : site}
            data={data}
            text={text}
            index={languages.indexOf(lang)}
          />
        )}
        <aside className="flex gap-3 items-center flex-wrap">
          <small>
            {t("Try an example", "उदाहरण आज़माएँ", "Example dekhein")}
          </small>
          {samples.map((s, n) => (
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
              {
                [
                  s.label,
                  [
                    "भ्रामक लिंक",
                    "गुप्त भुगतान",
                    "यूपीआई रिफ़ंड",
                    "बैंक केवाईसी",
                    "डिलीवरी शुल्क",
                    "नौकरी का प्रस्ताव",
                  ][n],
                  [
                    "Bhatkane wala link",
                    "Chhupkar payment",
                    "UPI refund",
                    "Bank KYC",
                    "Delivery charge",
                    "Job ka offer",
                  ][n],
                ][i]
              }
            </button>
          ))}
        </aside>
        <Awareness
          index={i}
          occupied={!!text || busy}
          load={(message) => {
            change(message);
            const box = document.getElementById("message");
            box?.focus();
            box?.scrollIntoView({ block: "center" });
          }}
        />
      </main>
      <HowItWorks dialog={dialog} t={t} />
    </>
  );
}
