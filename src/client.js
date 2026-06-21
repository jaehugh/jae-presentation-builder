import pptxgen from "pptxgenjs";
import { createOutline } from "./planner.js";

let deck = null;
let current = 0;
let theme = "midnight";
const themes = {
  midnight: { bg: "090C13", panel: "141B2C", ink: "F8FAFC", muted: "A9B3C3", accent: "FFCA6B", second: "FF805E" },
  signal: { bg: "080B10", panel: "10242A", ink: "F8FAFC", muted: "A9B3C3", accent: "56E1DC", second: "9B8CFF" },
  warm: { bg: "0D0908", panel: "251610", ink: "FFF7ED", muted: "D6B9A9", accent: "FFCA6B", second: "FF805E" }
};
const slidesEl = document.querySelector("#slides");
const titleEl = document.querySelector("#slide-title");
const bodyEl = document.querySelector("#slide-body");
const statusEl = document.querySelector("#status");

function safeName(value) { return (value || "presentation").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "presentation"; }
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]); }
function enableExports(enabled) { ["pptx", "markdown", "json", "print"].forEach(id => document.querySelector(`#${id}`).disabled = !enabled); }
function updateCurrentFromFields() { if (!deck) return; deck.slides[current].title = titleEl.value.trim() || "Untitled slide"; deck.slides[current].body = bodyEl.value.split("\n").map(item => item.trim()).filter(Boolean); renderThumbs(); updateStatus(); }
function renderThumbs() { if (!deck) { slidesEl.innerHTML = '<div class="muted" style="padding:12px">No slides yet.</div>'; return; } slidesEl.innerHTML = deck.slides.map((slide, index) => `<button class="slide-thumb ${index === current ? "active" : ""}" data-index="${index}"><b>${index + 1}. ${escapeHtml(slide.title)}</b><span>${escapeHtml(slide.body.join(" · "))}</span></button>`).join(""); }
function renderCurrent() { if (!deck || !deck.slides.length) return; const slide = deck.slides[current]; titleEl.value = slide.title; bodyEl.value = slide.body.join("\n"); document.querySelector("#position").textContent = `Slide ${current + 1} of ${deck.slides.length}`; document.querySelector("#canvas").className = `canvas theme-${theme}`; renderThumbs(); updateStatus(); }
function updateStatus(message) { if (!deck) { statusEl.textContent = "Build a presentation to enable exports."; return; } statusEl.textContent = message || `${deck.slides.length} editable slides · ${deck.audience} · ${theme} theme`; }
function buildFromForm() { const input = { title: document.querySelector("#deck-title").value, audience: document.querySelector("#audience").value, goal: document.querySelector("#goal").value, notes: document.querySelector("#notes").value, length: document.querySelector("#length").value }; if (!input.title.trim()) { statusEl.textContent = "Add a presentation title first."; document.querySelector("#deck-title").focus(); return; } deck = createOutline(input); current = 0; enableExports(true); renderCurrent(); }
function download(name, type, content) { const blob = new Blob([content], { type }); const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000); }
function markdown() { let output = `# ${deck.title}\n\nAudience: ${deck.audience}\n\nGoal: ${deck.goal}\n\n`; deck.slides.forEach((slide, index) => { output += `## ${index + 1}. ${slide.title}\n\n${slide.body.map(item => `- ${item}`).join("\n")}\n\n`; if (slide.speakerNotes) output += `Speaker notes: ${slide.speakerNotes}\n\n`; }); return output; }

async function exportPptx() {
  updateCurrentFromFields();
  const colors = themes[theme];
  const pptx = new pptxgen();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "Jae Hugh AI Lab";
  pptx.subject = deck.goal;
  pptx.title = deck.title;
  pptx.company = "Jae Hugh AI Lab";
  pptx.lang = "en-US";
  pptx.theme = { headFontFace: "Aptos Display", bodyFontFace: "Aptos", lang: "en-US" };
  for (const [index, item] of deck.slides.entries()) {
    const slide = pptx.addSlide();
    slide.background = { color: colors.bg };
    slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.12, h: 7.5, fill: { color: index === 0 ? colors.second : colors.accent }, line: { color: index === 0 ? colors.second : colors.accent } });
    slide.addText(String(index + 1).padStart(2, "0"), { x: 0.55, y: 0.45, w: 0.7, h: 0.3, fontFace: "Aptos", fontSize: 10, bold: true, color: colors.accent, margin: 0 });
    slide.addText(item.title, { x: 0.65, y: index === 0 ? 2.15 : 1.2, w: 11.7, h: index === 0 ? 1.3 : 0.9, fontFace: "Aptos Display", fontSize: index === 0 ? 32 : 27, bold: true, color: colors.ink, margin: 0.03, breakLine: false, fit: "shrink" });
    if (item.body.length) slide.addText(item.body.map(text => ({ text, options: { bullet: { indent: 18 }, breakLine: true } })), { x: 0.75, y: index === 0 ? 3.75 : 2.35, w: 11.2, h: index === 0 ? 1.7 : 3.6, fontFace: "Aptos", fontSize: index === 0 ? 18 : 19, color: colors.muted, breakLine: true, valign: "mid", margin: 0.06, paraSpaceAfterPt: 12, fit: "shrink" });
    slide.addText("Jae Hugh AI Lab · Presentation Builder", { x: 0.65, y: 7.02, w: 5.2, h: 0.2, fontFace: "Aptos", fontSize: 8, color: colors.muted, margin: 0 });
    slide.addText(deck.audience, { x: 8.1, y: 7.02, w: 4.55, h: 0.2, align: "right", fontFace: "Aptos", fontSize: 8, color: colors.muted, margin: 0 });
    if (item.speakerNotes) slide.addNotes(item.speakerNotes);
  }
  statusEl.textContent = "Building editable PowerPoint…";
  try { await pptx.writeFile({ fileName: `${safeName(deck.title)}.pptx` }); updateStatus("PowerPoint downloaded. Every text element remains editable."); } catch (error) { statusEl.textContent = `PowerPoint export failed: ${error.message}`; }
}

document.querySelector("#generate").addEventListener("click", buildFromForm);
document.querySelector("#sample").addEventListener("click", () => { document.querySelector("#deck-title").value = "A focused AI pilot for operations"; document.querySelector("#audience").value = "Founder and operations team"; document.querySelector("#goal").value = "Approve one 30-day pilot with a named owner"; document.querySelector("#notes").value = "The team loses six hours each week reconciling intake\nThree systems hold overlapping customer information\nThe first pilot should not write to production records\nSuccess means reducing manual reconciliation by 50%\nOperations owns approval and weekly evidence review"; document.querySelector("#length").value = "standard"; buildFromForm(); });
slidesEl.addEventListener("click", event => { const button = event.target.closest("button[data-index]"); if (!button) return; updateCurrentFromFields(); current = Number(button.dataset.index); renderCurrent(); });
titleEl.addEventListener("input", updateCurrentFromFields); bodyEl.addEventListener("input", updateCurrentFromFields);
document.querySelector("#up").addEventListener("click", () => { if (!deck || current === 0) return; updateCurrentFromFields(); [deck.slides[current - 1], deck.slides[current]] = [deck.slides[current], deck.slides[current - 1]]; current--; renderCurrent(); });
document.querySelector("#down").addEventListener("click", () => { if (!deck || current >= deck.slides.length - 1) return; updateCurrentFromFields(); [deck.slides[current + 1], deck.slides[current]] = [deck.slides[current], deck.slides[current + 1]]; current++; renderCurrent(); });
document.querySelector("#duplicate").addEventListener("click", () => { if (!deck) return; updateCurrentFromFields(); deck.slides.splice(current + 1, 0, structuredClone(deck.slides[current])); current++; renderCurrent(); });
document.querySelector("#add").addEventListener("click", () => { if (!deck) return; updateCurrentFromFields(); deck.slides.splice(current + 1, 0, { type: "custom", title: "New slide", body: ["Add the point this slide must earn."], speakerNotes: "" }); current++; renderCurrent(); });
document.querySelector("#remove").addEventListener("click", () => { if (!deck || deck.slides.length <= 1) return; deck.slides.splice(current, 1); current = Math.min(current, deck.slides.length - 1); renderCurrent(); });
document.querySelectorAll(".theme").forEach(button => button.addEventListener("click", () => { theme = button.dataset.theme; document.querySelectorAll(".theme").forEach(item => item.classList.toggle("active", item === button)); renderCurrent(); }));
document.querySelector("#pptx").addEventListener("click", exportPptx);
document.querySelector("#markdown").addEventListener("click", () => { updateCurrentFromFields(); download(`${safeName(deck.title)}.md`, "text/markdown", markdown()); updateStatus("Markdown outline downloaded."); });
document.querySelector("#json").addEventListener("click", () => { updateCurrentFromFields(); download(`${safeName(deck.title)}.json`, "application/json", JSON.stringify({ ...deck, theme }, null, 2)); updateStatus("JSON deck downloaded."); });
document.querySelector("#print").addEventListener("click", () => { updateCurrentFromFields(); window.print(); });
renderThumbs();
