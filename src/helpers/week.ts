export const getWeekRange = (year: number, week: number) => {
  const januaryFourth = new Date(Date.UTC(year, 0, 4));

  const day = januaryFourth.getUTCDay() || 7;

  const firstMonday = new Date(januaryFourth);

  firstMonday.setUTCDate(
    januaryFourth.getUTCDate() - day + 1
  );

  const startDate = new Date(firstMonday);

  startDate.setUTCDate(
    firstMonday.getUTCDate() + (week - 1) * 7
  );

  const endDate = new Date(startDate);

  endDate.setUTCDate(startDate.getUTCDate() + 6);

  return {
    startDate: startDate.toISOString().split("T")[0],
    endDate: endDate.toISOString().split("T")[0],
  };
};

export const getTotalWeeks = (year: number) => {
  const lastWeek = new Date(Date.UTC(year, 11, 28));
  const { startDate } = getWeekRange(year, 1);

  return (
    Math.floor(
      (lastWeek.getTime() - new Date(startDate).getTime()) /
      (7 * 24 * 60 * 60 * 1000)
    ) + 1
  );
};

export const formatWeek = (week: number) => {
  return `W${String(week).padStart(2, "0")}`;
};

export const formatWeekDate = (date: string) => {
  if (!date) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
};