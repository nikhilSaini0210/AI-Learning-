export const formatDate = (date: Date): string => {
  return date.toISOString().split("T")[0];
};

export const getToday = (): string => {
  return formatDate(new Date());
};

export const getDaysAgo = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return formatDate(date);
};

export const getLast30DaysRange = () => {
  return {
    startDate: getDaysAgo(30),
    endDate: getToday(),
  };
};

export const getLast7DaysRange = () => {
  return {
    startDate: getDaysAgo(7),
    endDate: getToday(),
  };
};

export const toISOStringWithTZ = (value: string) => {
  if (!value) return undefined;
  const date = new Date(value);
  return date.toISOString();
};
