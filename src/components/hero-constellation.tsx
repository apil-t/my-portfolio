import styles from "./hero-constellation.module.css";

const points = [
  [19, 69, "anchor"],
  [48, 46, "junction"],
  [77, 21, "anchor"],
  [11, 30, "point"],
  [35, 16, "point"],
  [90, 43, "point"],
  [68, 66, "point"],
  [80, 81, "point"],
] as const;

const connections = [
  [0, 1], [1, 2], [0, 3], [3, 4], [4, 2], [4, 1],
  [2, 5], [2, 6], [5, 6], [6, 1], [6, 0], [6, 7], [7, 0],
] as const;

function position([x, y]: (typeof points)[number]) {
  return { left: `${x}%`, top: `${y}%` };
}

export function HeroConstellation() {
  return (
    <div className={styles.constellation} aria-hidden="true">
      {connections.map(([start, end]) => {
        const from = points[start];
        const to = points[end];
        const dx = to[0] - from[0];
        const dy = to[1] - from[1];

        return (
          <span
            className={styles.connection}
            key={`${start}-${end}`}
            style={{
              ...position(from),
              width: `${Math.hypot(dx, dy)}%`,
              rotate: `${Math.atan2(dy, dx)}rad`,
            }}
          />
        );
      })}
      {points.map(([x, y, kind]) => (
        <span
          className={styles.point}
          data-node={kind}
          key={`${x},${y}`}
          style={{ left: `${x}%`, top: `${y}%` }}
        />
      ))}
    </div>
  );
}
