export const TIMES = ["day", "dusk", "night"] as const;
export type Time = (typeof TIMES)[number];

/** What continues above the garden picture. */
export const SKY: Record<Time, string> = { day: "#5aa5e6", dusk: "#40306e", night: "#0f1230" };

/** The window shows the time of day where Youssef lives. */
export function cairoTime(now = new Date()): Time {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Africa/Cairo" }).format(now));
  if (hour >= 7 && hour < 17) return "day";
  return hour >= 19 || hour < 5 ? "night" : "dusk";
}
