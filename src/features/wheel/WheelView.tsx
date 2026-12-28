import { useEffect, useState } from "react";
import { draftToText } from "../../model/drafts.ts";
import { stickersOf, STICKER_BY } from "../../model/stickers.ts";
import { Story } from "../../model/story.ts";
import { CIRCLE_STAGES, DICHOTOMY_DEFAULT } from "../../model/structure.ts";
import { labelFor, point, sector, wheelLayout, type Wedge } from "../../model/wheel.ts";
import { useStory } from "../../state/useProject.ts";
import { ContextMenu } from "../../ui/ContextMenu.tsx";
import { isTyping } from "../../ui/isTyping.ts";
import { useSceneSelection } from "../scenes/useSceneSelection.ts";
import { TagFilterNote } from "../tags/TagFilterNote.tsx";
import type { ViewProps } from "../views/views.ts";
import { useShownColours } from "../workspace/useShownColours.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Wheel.module.css";

function Hub({ rotation }: { rotation: number }) {
  const data = useStory();
  const stages = data.circleStages?.length === 8 ? data.circleStages : CIRCLE_STAGES;
  const labels = data.dichotomy?.length === 8 ? data.dichotomy : DICHOTOMY_DEFAULT;
  return (
    <g className={styles.hub}>
      {!data.dichotomyHidden && (
        <path
          transform={`rotate(${rotation})`}
          d="M-150 0H150 M0 -150V150"
          stroke="currentColor"
          strokeDasharray="2 5"
        />
      )}
      {labels.map((label, i) => {
        const middle = i >= 4;
        if (middle ? (data.dichotomyMidHidden ?? data.dichotomyHidden) : data.dichotomyHidden)
          return null;
        const angle = [-90, 90, 0, 180, -45, 45, 135, 225][i] + rotation;
        const { x, y } = point(168, angle);
        return (
          <text
            key={i}
            transform={`translate(${x} ${y}) rotate(${angle + 90 + (y > 1 ? 180 : 0)})`}
            fontStyle={middle ? "italic" : "normal"}
            fontWeight={middle ? 400 : 700}
            fontSize={middle ? 10 : 12}
          >
            {middle ? label : label.toUpperCase()}
          </text>
        );
      })}
      {!data.circleStagesHidden &&
        stages.map((stage, i) => {
          const { x, y } = point(105, i * 45 - 90 + rotation);
          const width = stage.length * 8 + 20;
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect
                x={-width / 2}
                y="-11"
                width={width}
                height="22"
                rx="11"
                fill="var(--surface)"
                stroke="var(--border)"
              />
              <text fontSize="11" fontWeight="600">
                {stage}
              </text>
            </g>
          );
        })}
    </g>
  );
}

function Label({ wedge, rotation }: { wedge: Wedge; rotation: number }) {
  const { card, start, end } = wedge;
  const mid = (start + end) / 2;
  const { x, y } = point(card.act ? 319 : 501, mid);
  const angle = mid + (card.act ? 0 : 90);
  const flip = Math.cos(((angle + rotation) * Math.PI) / 180) < 0;
  const { size, rows } = labelFor(wedge);
  const stamps = stickersOf(card);
  return (
    <g pointerEvents="none">
      <g transform={`translate(${x} ${y}) rotate(${angle + (flip ? 180 : 0)})`}>
        {rows.map((line, i) => (
          <text key={i} y={(i - (rows.length - 1) / 2) * size * 1.25} fontSize={size}>
            {line}
          </text>
        ))}
      </g>
      {card.act && end - start >= 1.8 && (
        <g transform={`rotate(${mid})`} fill="var(--ink-muted)">
          {[-4, 0, 4].map((y) => (
            <g key={y}>
              <circle cx="448" cy={y} r="1.5" />
              <circle cx="454" cy={y} r="1.5" />
            </g>
          ))}
        </g>
      )}
      {card.act &&
        stamps.slice(0, 3).map(({ k }, i) => (
          <text key={k} {...point(204 + i * 17, mid)} data-stamp={k} fontSize="14">
            {STICKER_BY[k]?.g}
          </text>
        ))}
      {card.act && stamps.length > 3 && (
        <text {...point(256, mid)} fontSize="11">
          +{stamps.length - 3}
        </text>
      )}
    </g>
  );
}

export function WheelView({ scope }: ViewProps) {
  const data = useStory();
  const wedges = wheelLayout(data, scope);
  const cards = wedges.map((w) => w.card);
  const placed = cards.filter((c) => c.act);
  const quarters = new Story(data).colours.quarters();
  const colours = useShownColours();
  const { selection, sceneWindow, focus, filters } = useWorkspace();
  const scenes = useSceneSelection(cards);
  const [hover, setHover] = useState("");
  const [pinned, pin] = useState<string[]>([]);
  const [rotation, turn] = useState(0);
  const [dismissed, dismiss] = useState("");
  const details = cards.filter(
    (c) => pinned.includes(c.id) || (hover === c.id && dismissed !== c.id),
  );
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.defaultPrevented || isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") {
        pin([]);
        dismiss(hover);
        return;
      }
      if (e.target instanceof HTMLButtonElement) return;
      if (e.key === " " && scenes.chosen.length) {
        e.preventDefault();
        pin(pinned.length ? [] : scenes.chosen.map((c) => c.id));
        dismiss(hover);
      }
      if (!placed.length || e.shiftKey || !["ArrowRight", "ArrowLeft"].includes(e.key)) return;
      e.preventDefault();
      const index = placed.findIndex((c) => c.id === selection.ids.at(-1));
      const next =
        e.key === "ArrowRight"
          ? Math.min(index + 1, placed.length - 1)
          : index < 0
            ? placed.length - 1
            : Math.max(0, index - 1);
      const { id } = placed[next];
      selection.select({ ids: [id], anchor: id });
      focus.focusOn(id);
    }
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  });
  return (
    <section aria-label="Wheel" className={styles.view}>
      <TagFilterNote />
      <div className={styles.bar}>
        <label>
          Rotate{" "}
          <input
            type="range"
            min="0"
            max="360"
            value={rotation}
            onChange={(e) => turn(Number(e.target.value))}
          />
        </label>
        <button onClick={() => turn(0)}>Reset</button>
      </div>
      <div className={styles.canvas}>
        <svg
          viewBox="-550 -550 1100 1100"
          aria-label="Story wheel"
          onPointerDown={(e) => {
            if (e.target instanceof Element && e.target.closest("[data-scene]")) return;
            scenes.clear();
            pin([]);
          }}
        >
          <circle
            r="501"
            fill="none"
            stroke="var(--border)"
            strokeWidth="54"
            strokeDasharray="3 6"
            opacity=".55"
          />
          <g transform={`rotate(${rotation})`}>
            {[190, 460].map((r) => (
              <circle key={r} r={r} stroke="var(--border)" fill="none" />
            ))}
            {Array.from({ length: 8 }, (_, i) => (
              <path
                key={i}
                d="M190 0H460"
                transform={`rotate(${i * 45})`}
                stroke="var(--border)"
                strokeDasharray="4 4"
              />
            ))}
          </g>
          <Hub rotation={rotation} />
          {wedges.map((w) => {
            const { card } = w;
            const { id } = card;
            const props = scenes.propsFor(id);
            const selected = scenes.has(id);
            return (
              <g
                key={id}
                {...props}
                // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- SVG paths cannot be children of an HTML button.
                role="button"
                aria-label={card.title || "Untitled"}
                aria-pressed={selected}
                tabIndex={0}
                data-scene={id}
                className={styles.wedge}
                transform={`rotate(${card.act ? rotation : 0})`}
                style={{ ...colours(card), opacity: filters.dims(card) ? 0.15 : 1 }}
                onMouseEnter={() => {
                  setHover(id);
                  dismiss("");
                }}
                onMouseLeave={() => setHover("")}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    sceneWindow.open(selection.ids.at(-1) ?? id);
                  } else if (e.key === " " && !selected) {
                    e.preventDefault();
                    props.onClick(e);
                  }
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (e.altKey) {
                    pin(pinned.includes(id) ? pinned.filter((k) => k !== id) : [...pinned, id]);
                    dismiss(id);
                    return;
                  }
                  props.onClick(e);
                  focus.focusOn(id);
                }}
                onDoubleClick={() => sceneWindow.open(id)}
              >
                <path
                  d={sector(w)}
                  fill="var(--own)"
                  stroke={selected ? "var(--select)" : "var(--own-edge)"}
                  strokeWidth={selected ? 4 : 1}
                />
                <Label wedge={w} rotation={card.act ? rotation : 0} />
              </g>
            );
          })}
        </svg>
        <div className={styles.details}>
          {details.map((card) => {
            const quarter = quarters.get(card.id);
            return (
              <button
                key={card.id}
                className={pinned.includes(card.id) ? styles.pinned : undefined}
                onClick={() => {
                  pin(pinned.filter((id) => id !== card.id));
                  dismiss(card.id);
                }}
              >
                <strong>{card.title}</strong>
                <span>
                  {data.chapters.find((ch) => ch.id === card.chapterId)?.title} ·{" "}
                  {quarter === undefined ? "Unplaced" : `Quarter ${quarter + 1}`}
                </span>
                <span>{draftToText(card.text)}</span>
                <span>
                  {card.words ?? 0} words · Target {card.wordTarget ?? "—"}
                </span>
                <span>
                  {card.tags
                    .filter((t) => t.type === "Thread")
                    .map((t) => t.note)
                    .join(", ")}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      {scenes.menu && (
        <ContextMenu
          {...scenes.menu}
          label="Scene menu"
          items={[...scenes.items.open, ...scenes.items.unplace, ...scenes.items.remove]}
        />
      )}
    </section>
  );
}
