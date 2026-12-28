import { useState } from "react";
import { ShieldQuestion } from "lucide-react";
export function Reputation({
  onLookup,
  index,
  availability,
  url,
}: {
  index: number;
  onLookup?: (state: string) => void;
  availability?: string;
  url: string;
}) {
  const t = (en: string, hi: string, hg: string) => [en, hi, hg][index];
  const [status, update] = useState("idle");
  function setStatus(value: string) {
    update(value);
    onLookup?.(value);
  }
  const available = availability === "available";
  const labels: Record<string, string> = {
    disabled: t(
      "Not checked. Google Safe Browsing is not configured.",
      "जाँच नहीं हुई। Google Safe Browsing सक्रिय नहीं है।",
      "Check nahi hua. Google Safe Browsing active nahi hai.",
    ),
    unsupported: t(
      "Local check only. Use a public HTTPS or HTTP address without login details, query, port or fragment.",
      "केवल स्थानीय जाँच। बिना लॉगिन, क्वेरी, पोर्ट या फ़्रैगमेंट वाला सार्वजनिक HTTPS या HTTP पता दें।",
      "Sirf local check. Public HTTPS ya HTTP address dein, bina login, query, port ya fragment ke.",
    ),
    idle: t(
      "This optional check sends the full address, including its path, to Google Safe Browsing. Skip private links.",
      "यह वैकल्पिक जाँच पूरा पता और पाथ Google Safe Browsing को भेजती है। निजी लिंक न भेजें।",
      "Is optional check mein poora address aur path Google Safe Browsing ko jaata hai. Private links skip karein.",
    ),
    busy: t(
      "Checking Google Safe Browsing…",
      "Google Safe Browsing से जाँच जारी है…",
      "Google Safe Browsing par check ho raha hai…",
    ),
    possible_threat: t(
      "Possible threat detected. Avoid this link.",
      "संभावित खतरा मिला। लिंक न खोलें।",
      "Khatra ho sakta hai. Link na kholein.",
    ),
    no_match: t(
      "Google Safe Browsing found no known threat for this URL. This does not guarantee safety.",
      "Google Safe Browsing में कोई मिलान नहीं मिला। साइट फिर भी असुरक्षित हो सकती है।",
      "Google Safe Browsing mein match nahi mila. Site phir bhi unsafe ho sakti hai.",
    ),
    limited: t(
      "Check limit reached. Try again later.",
      "जाँच की सीमा पूरी हुई। बाद में कोशिश करें।",
      "Limit poori hui. Baad mein try karein.",
    ),
    unavailable: t(
      "Check unavailable. Reputation unknown.",
      "जाँच उपलब्ध नहीं है। स्थिति अज्ञात है।",
      "Check available nahi hai. Status unknown hai.",
    ),
  };
  const state = available
    ? status
    : availability === "unsupported"
      ? "unsupported"
      : "disabled";
  async function check() {
    setStatus("busy");
    try {
      const response = await fetch("/api/v1/reputation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, consent: true }),
        signal: AbortSignal.timeout(8000),
      });
      const value = response.ok
        ? (await response.json()).status
        : "unavailable";
      setStatus(
        [
          "possible_threat",
          "no_match",
          "disabled",
          "unsupported",
          "limited",
        ].includes(value)
          ? value
          : "unavailable",
      );
    } catch {
      setStatus("unavailable");
    }
  }
  return (
    <div className="reputation" data-status={state}>
      <b>
        <ShieldQuestion size={17} />
        {t("Website reputation", "वेबसाइट की जाँच", "Website reputation")}
      </b>
      <div role="status">{labels[state]}</div>
      {available && ["idle", "limited", "unavailable"].includes(state) && (
        <button type="button" onClick={check}>
          {t(
            "Send this URL to Google for checking",
            "जाँच के लिए यह लिंक Google को भेजें",
            "Check ke liye ye URL Google ko bhejein",
          )}
        </button>
      )}
      {state === "possible_threat" && (
        <div>
          <a
            target="_blank"
            rel="noreferrer"
            href="https://developers.google.com/safe-browsing/v4/advisory"
          >
            Advisory provided by Google
          </a>{" "}
          ·{" "}
          <a
            target="_blank"
            rel="noreferrer"
            href="https://developers.google.com/search/docs/monitor-debug/security/social-engineering"
          >
            {t("Deceptive sites", "भ्रामक साइटें", "Deceptive sites")}
          </a>{" "}
          ·{" "}
          <a
            target="_blank"
            rel="noreferrer"
            href="https://developers.google.com/search/docs/monitor-debug/security/malware"
          >
            Malware
          </a>
        </div>
      )}
    </div>
  );
}
