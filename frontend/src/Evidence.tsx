type Span = { start: number; end: number; id: string; explanation: string };
export type EvidenceData = { findings: Span[]; redactions: [number, number][] };

export function Evidence({
  text,
  data,
  index,
}: {
  text: string;
  data: EvidenceData;
  index: number;
}) {
  const chars = Array.from(text);
  for (const [start, end] of data.redactions) {
    chars.fill("", start, end);
    chars[start] = "••••";
  }
  // The optional model can reorder evidence. Always render the message in source order.
  const sorted = [...data.findings].sort((a, b) => a.start - b.start);
  const nodes = [];
  let cursor = 0;
  for (const f of sorted) {
    if (f.start > cursor) nodes.push(chars.slice(cursor, f.start).join(""));
    if (f.end > cursor)
      nodes.push(
        <mark key={f.id}>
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
      {data.findings.map((f) => (
        <div className="hit" key={f.id}>
          <bdi>
            {f.id === "link"
              ? ["Link", "लिंक", "Link"][index]
              : chars.slice(f.start, f.end).join("")}
          </bdi>{" "}
          {f.explanation}
        </div>
      ))}
    </>
  );
}
