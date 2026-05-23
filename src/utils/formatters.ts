export const formatCurrency = (amount: number, currency: string = "USD"): string => {
  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return formatter.format(amount);
};

export const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    // Reset times for comparisons
    const dateZero = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    const todayZero = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    const yesterdayZero = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate()).getTime();

    if (dateZero === todayZero) {
      return "Today";
    } else if (dateZero === yesterdayZero) {
      return "Yesterday";
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch (e) {
    return dateString;
  }
};
