/**
 * Guard that verifies whether the given hour is inside the 24-hour window.
 */
export const isValidHour = (hour: number) => hour >= 0 && hour < 24;

/**
 * Adds seconds to the provided hour bucket when the hour is valid.
 */
export const addSecondsIfValid = (hour: number, seconds: number, hourlyTotals: number[]) => {
  if (isValidHour(hour)) {
    hourlyTotals[hour] += seconds;
  }
};
