import { LinkReview, type LinkData } from "./LinkReview";
import { useState } from "react";
type Span = {
  start: number;
  end: number;
  id: string;
  explanation: string;
  technique?: string;
};
export type EvidenceData = LinkData & {
  findings: Span[];
  redactions: [number, number][];
};

export function Evidence({
  onLookup,
  text,
  data,
  index,
}: {
  text: string;
  data: EvidenceData;
  index: number;
  onLookup?: (link: number, state: string) => void;
}) {
  const [active, activate] = useState("");
  const chars = Array.from(text);
  for (const [start, end] of data.redactions) {
    chars.fill("", start, end);
    chars[start] = "••••";
  }
  // The optional model can reorder evidence. Always render the message in source order.
  function select(key: string) {
    activate(active === key ? "" : key);
    document
      .getElementById("phrase-" + key)
      ?.scrollIntoView({ block: "nearest" });
  }
  const linkId = (n: number) => (n > 0 ? "link" + n : "link");
  function target(f: Span) {
    return f.id === "link"
      ? linkId(data.links.findIndex((l) => l.start === f.start))
      : f.id;
  }
  const sorted = [
    ...data.findings.filter((f) => f.id !== "link"),
    ...data.links.map((link, n) => ({ ...link, id: linkId(n) })),
  ].sort((a, b) => a.start - b.start);
  const nodes = [];
  let cursor = 0;
  for (const f of sorted) {
    if (f.start > cursor) nodes.push(chars.slice(cursor, f.start).join(""));
    if (f.end > cursor)
      nodes.push(
        <mark
          key={f.id}
          className={active === f.id ? "selected" : ""}
          style={
            !data.findings.length && active !== f.id
              ? { background: "transparent", color: "inherit" }
              : undefined
          }
          id={"phrase-" + f.id}
        >
          {chars.slice(Math.max(f.start, cursor), f.end).join("")}
        </mark>,
      );
    cursor = Math.max(cursor, f.end);
  }
  nodes.push(chars.slice(cursor).join(""));
  return (
    <>
      <h3>{["Message review", "संदेश की जाँच", "Message review"][index]}</h3>
      <blockquote dir="auto">{nodes}</blockquote>
      {data.redactions.length > 0 && (
        <small>
          {
            [
              "Detected details and links hidden. Some private information may remain.",
              "पहचाने गए विवरण और लिंक छिपाए गए हैं। कुछ निजी जानकारी दिख सकती है।",
              "Detected details aur links hidden hain. Kuch private information dikh sakti hai.",
            ][index]
          }
        </small>
      )}
      <LinkReview
        onLookup={onLookup}
        text={text}
        data={data}
        index={index}
        active={active}
        select={select}
      />
      {data.findings.length > 0 && (
        <h3>
          {["Warning signs", "चेतावनी के संकेत", "Warning signs"][index]} ·{" "}
          {data.findings.length}
        </h3>
      )}
      <div className="signals">
        {data.findings.map((f, n) => (
          <button
            type="button"
            className="signal"
            key={f.id}
            aria-pressed={active === target(f)}
            onClick={() => select(target(f))}
          >
            <span>{String(n + 1).padStart(2, "0")}</span>
            <div>
              <bdi>
                {f.technique
                  ? f.technique
                  : f.id === "link"
                    ? ["Link", "लिंक", "Link"][index]
                    : chars.slice(f.start, f.end).join("")}
              </bdi>{" "}
              {f.explanation}
            </div>
          </button>
        ))}
      </div>
    </>
  );
}
