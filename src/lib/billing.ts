const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Keeps a bill on its original day, moving to the last day of months that are too short. */
export function getAnchoredDate(year: number, monthIndex: number, anchorDay: number) {
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  const day = Math.min(anchorDay, lastDay);
  return {
    day,
    clamped: day < anchorDay,
    label: `${MONTHS[monthIndex]} ${day}`,
  };
}
