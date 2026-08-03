export const getEnv = (key: string, defaultValue?: string): string => {
  const value = process.env[key];

  if (value !== undefined && value !== "") {
    return value;
  }

  if (defaultValue !== undefined) {
    return defaultValue;
  }

  throw new Error(`Environment variable ${key} is not set`);
};

/** Parse TTL kiểu "15m" | "1h" | "7d" → milliseconds. */
export function durationToMs(duration: string, fallbackMs: number): number {
  const match = /^(\d+)([smhd])$/i.exec(duration.trim());
  if (!match?.[1] || !match[2]) return fallbackMs;

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000,
  };

  return amount * (multipliers[unit] ?? fallbackMs);
}
