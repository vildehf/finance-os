import type { FinancialSummary, FinancialChanges, FinancialWidths } from '@/app/types/finance'
import { getBudgetByMonth, getTotalsByMonthAndType, getExpensesByCategory } from './report-data'
import {
  calculateBudgetVariance,
  getMonthlyFinancials,
  getPreviousMonth,
  resolveReportMonth,
  formatMonthLabel,
  calculatePercentageChange,
  calculateBarWidth,
} from './report-calculations'
import { generateFinancialInsights } from './insights'
import { calculateForecast } from './forecast'

export async function getReportPeriodData(requestedMonth?: string) {
  const totalsByMonthAndType = await getTotalsByMonthAndType()

  const availableMonths = [...new Set(totalsByMonthAndType.map((row) => row.month))].sort()

  const selectedMonth = resolveReportMonth(requestedMonth, availableMonths)

  const previousMonth = getPreviousMonth(selectedMonth)

  const hasPreviousMonthData = availableMonths.includes(previousMonth)

  const selectedFinancials = getMonthlyFinancials(totalsByMonthAndType, selectedMonth)

  const previousFinancials = getMonthlyFinancials(totalsByMonthAndType, previousMonth)

  // Henter budsjett og beregner budsjettavvik.
  const selectedBudget = await getBudgetByMonth(selectedMonth)

  const budgetRevenue = Number(selectedBudget?.revenue ?? 0)
  const budgetExpenses = Number(selectedBudget?.expenses ?? 0)

  // Samler budsjetterte nøkkeltall i den felles finansielle domenetypen.
  const budget: FinancialSummary = {
    revenue: budgetRevenue,
    expenses: budgetExpenses,
    profit: budgetRevenue - budgetExpenses,
  }

  const budgetVariance = calculateBudgetVariance(selectedFinancials, budget)

  const expensesByCategory = await getExpensesByCategory(selectedMonth)

  const categoryExpenses = expensesByCategory.map((item) => ({
    category: item.category,
    total: Number(item.total),
  }))

  const selectedMonthLabel = formatMonthLabel(selectedMonth)
  const previousMonthLabel = formatMonthLabel(previousMonth)

  // Beregner prosentvise endringer mellom rapportperiodene.
  const changes: FinancialChanges = {
    revenue: calculatePercentageChange(selectedFinancials.revenue, previousFinancials.revenue),
    expenses: calculatePercentageChange(selectedFinancials.expenses, previousFinancials.expenses),
    profit: calculatePercentageChange(selectedFinancials.profit, previousFinancials.profit),
  }

  // Beregner relative stolpebredder for den visuelle periodesammenligningen.
  const widths: FinancialWidths = {
    revenue: calculateBarWidth(previousFinancials.revenue, selectedFinancials.revenue),
    expenses: calculateBarWidth(previousFinancials.expenses, selectedFinancials.expenses),
    profit: calculateBarWidth(previousFinancials.profit, selectedFinancials.profit),
  }

  const insights = generateFinancialInsights({
    month: selectedMonth,
    revenue: selectedFinancials.revenue,
    expenses: selectedFinancials.expenses,
    profit: selectedFinancials.profit,
    previousMonth: hasPreviousMonthData ? previousMonthLabel : null,
    previousRevenue: hasPreviousMonthData ? previousFinancials.revenue : null,
    previousExpenses: hasPreviousMonthData ? previousFinancials.expenses : null,
    budgetProfit: selectedBudget ? budget.profit : null,
  })

  const forecast = await calculateForecast(selectedMonth)

  return {
    totalsByMonthAndType,
    availableMonths,
    selectedMonth,
    previousMonth,
    hasPreviousMonthData,
    selectedFinancials,
    previousFinancials,
    selectedBudget,
    budget,
    budgetVariance,
    categoryExpenses,
    selectedMonthLabel,
    previousMonthLabel,
    changes,
    widths,
    insights,
    forecast,
  }
}
