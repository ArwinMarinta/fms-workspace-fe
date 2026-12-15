export const calculateAvailable = (
  total: number,
  used: number
) => total - used;

export const calculateUsage = (
  total: number,
  used: number
) => {
  if (total <= 0) return 0;

  return (used / total) * 100;
};

export const calculateGrowth = (
  current: number,
  previous: number
) => current - previous;

export const getStorageStatus = (
  percentage: number,
  warning = 80,
  critical = 90
) => {
  if (percentage >= critical) return "CRITICAL";
  if (percentage >= warning) return "WARNING";

  return "AMAN";
};

export const formatNumber = (value: number) => {
  return value.toLocaleString("id-ID", {
    maximumFractionDigits: 2,
  });
};