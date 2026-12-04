import { useState } from "react";
import { Cinema } from "./Cinema";
import "../styles/blueprint.css";

const layers = [
  {
    number: "05",
    title: "YOUR SKILLS PROFILE",
    caption: "Skills, experience & preferences",
    right: "START WITH WHAT YOU KNOW",
    rule: "skills + experience + preferred location",
    description:
      "Your profile supplies the context for every match. Add the skills you already have, your experience, and where you want to work. Change any detail and your current match scores update with it.",
    note: "Your potential is bigger than a percentage.",
    tokens: ["SKILLS", "PROFILE", "LOCATION"],
  },
  {
    number: "04",
    title: "ONE COMBINED FEED",
    caption: "Three sources. No repeated listings.",
    right: "NORMALIZE & CONNECT",
    rule: "title + company → one unique opportunity",
    description:
      "Launchpad, DevBoard, and CareerCloud contribute fictional listings to a single feed. Matching titles and companies merge into one opportunity while keeping every source label visible.",
    note: "Twelve sample listings become nine distinct roles.",
    tokens: ["LAUNCHPAD", "DEVBOARD", "CAREERCLOUD"],
  },
  {
    number: "03",
    title: "TRANSPARENT MATCHING",
    caption: "Every point has a documented reason",
    right: "FOUR SIGNALS. ONE SCORE.",
    rule: "60% required + 20% nice + 10% years + 10% location",
    description:
      "Required skills contribute 60 points, nice-to-haves 20, experience 10, and location or remote preference 10. Inspect the exact breakdown, matched requirements, and skills you could develop next.",
    note: "A learning model, never a real hiring decision.",
    tokens: ["REQUIRED", "MATCH", "PREFERENCE"],
  },
  {
    number: "02",
    title: "YOUR NEXT MOVE",
    caption: "Save, apply & follow your progress",
    right: "KEEP THE WHOLE PICTURE",
    rule: "save(role) · apply(role) · track(status)",
    description:
      "Bookmark the roles that feel right and create a demo application when you are ready. Applications retain their original score, while the recruiter workspace can review and update their status.",
    note: "Demo applications stay here; nothing is sent to a company.",
    tokens: ["SAVED", "APPLIED", "SHORTLISTED"],
  },
  {
    number: "01",
    title: "LOCAL WORKSPACE",
    caption: "Browser persistence & portable exports",
    right: "YOUR PROGRESS, PRESERVED",
    rule: "profiles + roles + applications + preferences",
    description:
      "Your browser remembers saved roles, profiles, applications, and preferences. Export visible rows as CSV or back up the workspace as JSON. If storage is unavailable, your current work stays on screen.",
    note: "Sample data only. No server accounts or cross-device sync.",
    tokens: ["LOCAL STORAGE", "CSV", "JSON"],
  },
];

export function TalentBlueprint() {
  const [selected, setSelected] = useState(0);
  const layer = layers[selected];
  return (
    <section
      className="tb-section"
      id="matching-architecture"
      aria-labelledby="tb-heading"
    >
      <Cinema />
      <div className="tb-layer-explorer">
        <div
          className="tb-layer-buttons"
          role="tablist"
          aria-label="Explore matching layers"
        >
          {layers.map((item, index) => (
            <button
              key={item.number}
              role="tab"
              id={`tb-layer-${index}`}
              aria-label={`View layer ${item.number}: ${item.title.toLowerCase()}`}
              aria-selected={selected === index}
              aria-controls="tb-layer-panel"
              tabIndex={selected === index ? 0 : -1}
              onClick={() => setSelected(index)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
                  return;
                event.preventDefault();
                const next =
                  (index +
                    (event.key === "ArrowRight" ? 1 : layers.length - 1)) %
                  layers.length;
                setSelected(next);
                document.getElementById(`tb-layer-${next}`)?.focus();
              }}
            >
              <span>0</span>
              {item.number.slice(1)}
            </button>
          ))}
        </div>
        <div
          className="tb-layer-detail"
          role="tabpanel"
          id="tb-layer-panel"
          aria-labelledby={`tb-layer-${selected}`}
          key={selected}
        >
          <div className="tb-detail-label">
            LAYER {layer.number} // {layer.title}
          </div>
          <h3>{layer.right.charAt(0) + layer.right.slice(1).toLowerCase()}</h3>
          <p>{layer.description}</p>
          <div className="tb-detail-note">{layer.note}</div>
        </div>
      </div>
    </section>
  );
}
