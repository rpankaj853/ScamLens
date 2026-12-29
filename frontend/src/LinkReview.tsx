import { Reputation } from "./Reputation";
import { Link2, Info } from "lucide-react";
import "./LinkReview.css";
export type LinkData = {
  link_count: number;
  links: {
    reputation_check?: string;
    start: number;
    end: number;
    indicators: { code: string; detail: string }[];
  }[];
};
export function LinkReview({
  onLookup,
  text,
  data,
  index,
  active,
  select,
}: {
  text: string;
  data: LinkData;
  index: number;
  onLookup?: (link: number, state: string) => void;
  active: string;
  select: (key: string) => void;
}) {
  if (!data.link_count) return null;
  const name = ["Link", "लिंक", "Link"][index];
  return (
    <section className="links" aria-labelledby="links-title">
      <h3 id="links-title">
        <Link2 size={18} />
        {["Link review", "लिंक जाँच", "Link check"][index]} · {data.link_count}
      </h3>
      <small>
        {
          [
            "Message risk uses local address checks. Website reputation is separate. Links are never opened.",
            "पते की बनावट स्थानीय रूप से जाँची गई। वेबसाइट की जाँच अलग है। लिंक नहीं खोले गए।",
            "Address locally check hua. Website reputation alag hai. Links nahi khole gaye.",
          ][index]
        }
      </small>
      {data.links.map((link, n) => {
        const key = n === 0 ? "link" : "link" + n;
        return (
          <article key={link.start}>
            <button
              type="button"
              aria-pressed={active === key}
              onClick={() => select(key)}
            >
              {name} {n + 1}{" "}
              <span>
                {
                  ["Locate in message", "संदेश में देखें", "Message mein dekhein"][
                    index
                  ]
                }
              </span>
            </button>
            {link.indicators.length ? (
              <ul>
                {link.indicators.map((item) => (
                  <li key={item.code}>{item.detail}</li>
                ))}
              </ul>
            ) : (
              <p>
                <Info size={16} />
                {
                  [
                    "No warning signs found in the URL structure.",
                    "पते की बनावट में खतरे का कोई संकेत नहीं मिला।",
                    "URL ke format mein koi warning sign nahi mila.",
                  ][index]
                }
              </p>
            )}
            <Reputation
              onLookup={(state) => onLookup?.(n, state)}
              index={index}
              availability={link.reputation_check}
              url={Array.from(text).slice(link.start, link.end).join("")}
            />
          </article>
        );
      })}
      {data.link_count > 10 && (
        <small>
          {
            [
              "Only the first 10 links are reviewed.",
              "सिर्फ़ पहले 10 लिंक की जाँच हुई।",
              "Sirf pehle 10 links check hue.",
            ][index]
          }
        </small>
      )}
    </section>
  );
}
