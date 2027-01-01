import { getTotalsByMonthAndType } from "./report-data";
import { resolveReportMonth } from "./report-calculations";
import { getMonthlyFinancials, getPreviousMonth } from "./report-calculations";

export async function getReportPeriodData(requestedMonth?: string) {
  const totalsByMonthAndType = await getTotalsByMonthAndType();

  const availableMonths = [
    ...new Set(totalsByMonthAndType.map((row) => row.month)),
  ].sort();

  const selectedMonth = resolveReportMonth(requestedMonth, availableMonths);

  const previousMonth = getPreviousMonth(selectedMonth);

  const hasPreviousMonthData = availableMonths.includes(previousMonth);

  const selectedFinancials = getMonthlyFinancials(
    totalsByMonthAndType,
    selectedMonth,
  );

  const previousFinancials = getMonthlyFinancials(
    totalsByMonthAndType,
    previousMonth,
  );

  return {
    totalsByMonthAndType,
    availableMonths,
    selectedMonth,
    previousMonth,
    hasPreviousMonthData,
    selectedFinancials,
    previousFinancials,
  };
}
