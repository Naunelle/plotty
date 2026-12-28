import { CIRCLE_STAGES, DICHOTOMY_DEFAULT } from "../../model/structure.ts";
import { point } from "../../model/wheel.ts";
import { useStory } from "../../state/useProject.ts";
import styles from "./Wheel.module.css";

/** The words in the middle: the stages of the journey, the four sides and the four quarters. */
export function Hub({ rotation }: { rotation: number }) {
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
