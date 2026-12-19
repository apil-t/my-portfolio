/* Survey spot-height triangle. data-peak raises a hill in the contour field beneath it. */
export function SpotMark({ peak, radius }: { peak?: number; radius?: number }) {
  return (
    <svg
      className="spot-mark"
      viewBox="0 0 18 16"
      aria-hidden="true"
      data-peak={peak}
      data-peak-radius={radius}
    >
      <path d="M9 0 18 16H0z" />
    </svg>
  );
}
