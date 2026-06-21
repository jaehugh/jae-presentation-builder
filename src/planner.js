const LENGTHS = { brief: 6, standard: 9, detailed: 12 };

function clean(value, fallback = "") { return String(value ?? fallback).replace(/\s+/g, " ").trim(); }
function lines(value) { return String(value ?? "").split(/\r?\n|[•]/).map(item => item.replace(/^[-*\d.)\s]+/, "").trim()).filter(Boolean); }
function sentence(value) { const text = clean(value); return text ? text.replace(/[.]+$/, "") + "." : ""; }
function chunks(items, count) {
  const output = Array.from({ length: count }, () => []);
  items.forEach((item, index) => output[index % count].push(item));
  return output;
}

export function createOutline(input = {}) {
  const title = clean(input.title, "Untitled presentation");
  const audience = clean(input.audience, "the intended audience");
  const goal = clean(input.goal, "Create shared understanding and a clear next decision");
  const source = lines(input.notes);
  const count = LENGTHS[input.length] ?? LENGTHS.standard;
  const insightsNeeded = Math.max(1, count - 5);
  const insightChunks = chunks(source.length ? source : [goal, `What ${audience} needs to understand`, "The evidence and operating implications"], insightsNeeded);
  const slides = [
    { type: "title", title, body: [sentence(goal)], speakerNotes: `Open by naming why this matters to ${audience}.` },
    { type: "context", title: "Why this matters now", body: [sentence(`Audience: ${audience}`), sentence(goal), sentence(source[0] || "The current approach leaves an important decision unresolved")], speakerNotes: "Establish relevance before detail." },
    { type: "challenge", title: "The decision in front of us", body: [sentence(source[1] || goal), sentence("The cost of waiting should be made explicit"), sentence("Success needs an observable definition")], speakerNotes: "Frame one decision, not a collection of topics." }
  ];
  insightChunks.forEach((group, index) => slides.push({ type: "insight", title: index === 0 ? "What the evidence says" : `Evidence ${index + 1}`, body: group.slice(0, 4).map(sentence), speakerNotes: "Connect each point to the decision." }));
  slides.push({ type: "approach", title: "Recommended approach", body: [sentence("Start with the smallest useful implementation"), sentence("Define ownership, approval boundaries, and measurable outcomes"), sentence("Review evidence before expanding scope")], speakerNotes: "Make the recommendation concrete and governable." });
  slides.push({ type: "next", title: "Next steps", body: [sentence("Confirm the decision owner"), sentence("Choose the first milestone and due date"), sentence("Schedule the evidence review")], speakerNotes: "End with names, dates, and a decision." });
  while (slides.length > count) slides.splice(slides.length - 2, 1);
  while (slides.length < count) slides.splice(slides.length - 2, 0, { type: "detail", title: `Implementation detail ${slides.length - 3}`, body: [sentence(source[slides.length] || "Document the operating assumption"), sentence("Name the owner and evidence"), sentence("Define the stop condition")], speakerNotes: "Use this slide only if the detail changes the decision." });
  return { title, audience, goal, length: input.length in LENGTHS ? input.length : "standard", slideCount: slides.length, slides };
}

export function validateOutlineInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return "body_must_be_object";
  if (typeof input.title !== "string" || !input.title.trim()) return "title_required";
  for (const key of ["title", "audience", "goal", "notes"]) if (input[key] != null && typeof input[key] !== "string") return `${key}_must_be_string`;
  if (String(input.notes ?? "").length > 90000) return "notes_too_large";
  if (input.length != null && !(input.length in LENGTHS)) return "invalid_length";
  return null;
}
