import { useState } from "react";
import { BookOpen, CheckCircle2, ArrowRight, ExternalLink } from "lucide-react";
import { lessons } from "./lessons";
import "./Awareness.css";
export function Awareness({
  index: i,
  occupied,
  load,
}: {
  index: number;
  occupied: boolean;
  load: (message: string) => void;
}) {
  const [current, setCurrent] = useState(0);
  const [answers, answer] = useState<Record<number, number>>({});
  const lesson = lessons[current];
  const selected = answers[current];
  const solved = selected === lesson.answer;
  const done = lessons.filter((v, n) => answers[n] === v.answer).length;
  const t = (a: string, b: string, c: string) => [a, b, c][i];
  function next() {
    const remaining = lessons.findIndex((v, n) => answers[n] !== v.answer);
    if (remaining < 0) {
      answer({});
      setCurrent(0);
    } else setCurrent(remaining);
  }
  return (
    <section
      id="awareness"
      className="learn"
      aria-labelledby="learn-title"
      tabIndex={-1}
    >
      <div className="eyebrow">
        <BookOpen size={18} />
        {t("SCAM AWARENESS", "धोखाधड़ी से बचाव", "SCAM AWARENESS")}
      </div>
      <h2 id="learn-title">
        {t(
          "Spot the warning sign",
          "खतरे का संकेत पहचानें",
          "Warning sign pehchanein",
        )}
      </h2>
      <div className="progressLine">
        <progress
          max={lessons.length}
          value={done}
          aria-label={t(
            "Practice progress",
            "अभ्यास की प्रगति",
            "Practice progress",
          )}
        />
        {done} / {lessons.length} {t("solved", "सही", "sahi")}
      </div>
      <div className="lessonGrid">
        {lessons.map((v, n) => (
          <button
            key={v.title[0]}
            aria-pressed={n === current}
            onClick={() => setCurrent(n)}
          >
            <v.icon size={18} />
            {v.title[i]}
            {answers[n] === v.answer && <CheckCircle2 size={15} />}
          </button>
        ))}
      </div>
      <div className="exercise">
        <h3>{lesson.title[i]}</h3>
        <p>
          {t(
            "Which line in this fictional message is the strongest warning?",
            "इस काल्पनिक संदेश में कौन सी पंक्ति सबसे बड़ा खतरा दिखाती है?",
            "Is fictional message mein sabse bada warning sign kaunsi line hai?",
          )}
        </p>
        <div className="options">
          {lesson.parts.map((part, n) => (
            <button
              key={n}
              aria-pressed={selected === n}
              disabled={solved}
              onClick={() => answer({ ...answers, [current]: n })}
            >
              <span>{String.fromCharCode(65 + n)}</span>
              {part[i]}
            </button>
          ))}
        </div>
        <div role="status">
          {selected !== undefined &&
            (solved ? (
              <div className="lessonAnswer">
                <h4>
                  {t(
                    "That’s the warning sign",
                    "सही संकेत पहचाना",
                    "Bilkul sahi",
                  )}
                </h4>
                <p>{lesson.reason[i]}</p>
                <h4>{t("Safer next step", "सुरक्षित कदम", "Safe agla step")}</h4>
                <p>{lesson.action[i]}</p>
              </div>
            ) : (
              <p className="retry">
                {t(
                  "That line alone is not enough. Look for a demand, threat or unrealistic promise. Try again.",
                  "सिर्फ़ यह पंक्ति काफ़ी नहीं है। माँग, धमकी या अविश्वसनीय वादा खोजें। फिर चुनें।",
                  "Sirf yeh line kaafi nahi. Demand, dhamki ya impossible vaada dekhein. Phir try karein.",
                )}
              </p>
            ))}
        </div>
        <div className="learnActions">
          <a href={lesson.url} target="_blank" rel="noreferrer">
            {t("Source", "स्रोत", "Source")} · {lesson.source}{" "}
            <ExternalLink size={14} />
          </a>
          {solved && (
            <button onClick={next}>
              {done === lessons.length
                ? t("Practice again", "फिर अभ्यास करें", "Phir practice karein")
                : t("Next example", "अगला उदाहरण", "Agla example")}{" "}
              <ArrowRight size={16} />
            </button>
          )}
        </div>
        {solved &&
          (occupied ? (
            <small>
              {t(
                "Your current message is preserved. Clear it before loading a practice message.",
                "आपका संदेश सुरक्षित है। उदाहरण डालने से पहले उसे हटाएँ।",
                "Aapka message nahi badla. Example load karne se pehle clear karein.",
              )}
            </small>
          ) : (
            <button
              className="tryLesson"
              onClick={() => load(lesson.parts.map((p) => p[i]).join(" "))}
            >
              {t(
                "Try this in the checker",
                "जाँच के लिए उदाहरण डालें",
                "Checker mein try karein",
              )}
            </button>
          ))}
      </div>
    </section>
  );
}
