import { useState } from "react";
import { LifeBuoy, Phone, ExternalLink, ChevronDown } from "lucide-react";
import { topics, steps, sources, type Topic } from "./recoveryGuide";
import "./Recovery.css";

export function Recovery({ index, site }: { index: number; site: string }) {
  const [selected, setSelected] = useState<Topic[]>([]);
  const [language, choose] = useState<number | null>(null);
  const [previousSite, rememberSite] = useState(site);
  if (previousSite !== site) {
    rememberSite(site);
    choose(null);
  }
  const i = language ?? index;
  const plan = steps.filter((step) =>
    step.when.some((key) => selected.includes(key)),
  );
  function toggle(key: Topic) {
    setSelected((current) =>
      current.includes(key)
        ? current.filter((k) => k !== key)
        : [...current, key],
    );
  }
  return (
    <details
      className="recovery"
      lang={["en", "hi", "hi-Latn"][i]}
      onToggle={(e) => {
        if (!e.currentTarget.open) {
          setSelected([]);
          choose(null);
        }
      }}
    >
      <summary>
        <LifeBuoy size={20} />
        <span>
          {
            [
              "Already acted? Get recovery help",
              "कुछ कर चुके हैं? यहाँ मदद लें",
              "Action le chuke hain? Help lein",
            ][i]
          }
        </span>
        <select
          aria-label={
            ["Recovery language", "सहायता की भाषा", "Help ki language"][i]
          }
          value={i}
          onChange={(e) => choose(Number(e.target.value))}
        >
          <option value={0}>English</option>
          <option value={1}>हिन्दी</option>
          <option value={2}>Hinglish</option>
        </select>
        <ChevronDown size={18} />
      </summary>
      <section className="recoveryBody">
        <div className="urgentHelp">
          <strong>
            {
              [
                "Lost money to fraud in India? Call 1930 now and alert your bank immediately.",
                "भारत में धोखाधड़ी से पैसे गए? अभी 1930 पर कॉल करें और बैंक को तुरंत बताएँ।",
                "India mein fraud se paise gaye? Abhi 1930 call karein aur bank ko turant batayein.",
              ][i]
            }
          </strong>
          <div>
            <a href="tel:1930">
              <Phone size={16} />
              1930
            </a>
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noreferrer"
            >
              cybercrime.gov.in <ExternalLink size={15} />
            </a>
          </div>
        </div>
        <fieldset>
          <legend>
            {
              [
                "What happened? Select all that apply.",
                "क्या हुआ? सभी लागू विकल्प चुनें।",
                "Kya hua? Sabhi applicable options chunein.",
              ][i]
            }
          </legend>
          <small>
            {
              [
                "Choices stay on this device and clear when you close this panel. Never share actual codes here.",
                "विकल्प इसी डिवाइस पर रहते हैं और पैनल बंद करने पर हट जाते हैं। यहाँ कोड न दें।",
                "Choices device par hi rehti hain aur panel band karne par hat jaati hain. Yahan code na dein.",
              ][i]
            }
          </small>
          <div className="choices">
            {(Object.keys(topics) as Topic[]).map((key) => (
              <label key={key}>
                <input
                  type="checkbox"
                  checked={selected.includes(key)}
                  onChange={() => toggle(key)}
                />
                {topics[key][i]}
              </label>
            ))}
          </div>
        </fieldset>
        <div aria-live="polite">
          {plan.length > 0 && (
            <>
              <div className="planHeader">
                <h3>{["What to do now", "अभी क्या करें", "Ab kya karein"][i]}</h3>
                <button type="button" onClick={() => setSelected([])}>
                  {["Reset", "चयन हटाएँ", "Reset"][i]}
                </button>
              </div>
              <ol>
                {plan.map((step) => (
                  <li key={step.copy[0]}>
                    {step.copy[i]}{" "}
                    <a
                      href={sources[step.source][1]}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {sources[step.source][0]} ↗
                    </a>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </section>
    </details>
  );
}
