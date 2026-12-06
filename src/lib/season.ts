export type Season = "winter" | "spring" | "summer" | "fall";

const BY_MONTH: Season[] = [
  "winter", "winter", "spring", "spring", "spring", "summer",
  "summer", "summer", "fall", "fall", "fall", "winter",
];

/** The calendar season in Colorado (America/Denver) on the given day, wherever the visitor is. */
export function coloradoSeason(now: Date = new Date()): Season {
  const month = Number(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Denver", month: "numeric" }).format(now),
  );
  return BY_MONTH[month - 1];
}
