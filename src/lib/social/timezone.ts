const BERLIN_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "Europe/Berlin",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

function readBerlinParts(date: Date): { year: number; month: number; day: number; hour: number; minute: number; second: number } {
  const parts = BERLIN_FORMATTER.formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
    second: get("second"),
  };
}

// Berlin'de görünen wall-clock'u UTC olarak varsayıp, o anın Berlin'de hangi offset'e denk
// geldiğini ölçüp düzeltiyoruz (iki geçişli offset hesaplama — DST sınırında da çökmez).
function berlinOffsetMinutesAt(utcMillis: number): number {
  const asIfUtc = new Date(utcMillis);
  const berlin = readBerlinParts(asIfUtc);
  const berlinAsUtcMillis = Date.UTC(berlin.year, berlin.month - 1, berlin.day, berlin.hour, berlin.minute, berlin.second);
  return (berlinAsUtcMillis - utcMillis) / 60000;
}

export function berlinWallClockToUtc(dateStr: string, timeStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hour, minute] = timeStr.split(":").map(Number);
  const candidateUtcMillis = Date.UTC(year, month - 1, day, hour, minute, 0);

  const offset1 = berlinOffsetMinutesAt(candidateUtcMillis);
  const corrected1 = candidateUtcMillis - offset1 * 60000;

  const offset2 = berlinOffsetMinutesAt(corrected1);
  const corrected2 = candidateUtcMillis - offset2 * 60000;

  return new Date(corrected2);
}

export function utcToBerlinWallClock(date: Date): { date: string; time: string } {
  const { year, month, day, hour, minute } = readBerlinParts(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    date: `${year}-${pad(month)}-${pad(day)}`,
    time: `${pad(hour)}:${pad(minute)}`,
  };
}
