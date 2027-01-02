// Importerer den felles finansielle domenetypen.
import type { FinancialSummary } from '@/app/types/finance'

// Representerer summerte transaksjonsdata fra databasen.
type MonthlyTotal = {
  month: string
  type: string | null
  total: string
}

// Beregner prosentvis endring mellom to perioder.
// Returnerer null dersom sammenligningen ikke kan beregnes.
export function calculatePercentageChange(current: number, previous: number): number | null {
  if (previous === 0) {
    return null
  }

  return ((current - previous) / previous) * 100
}

// Beregner forrige periodes stolpebredde relativt til valgt periode.
export function calculateBarWidth(previous: number, current: number): number {
  if (current === 0) {
    return 0
  }

  return (previous / current) * 100
}

// Finner måneden før en rapportmåned på formatet YYYY-MM.
export function getPreviousMonth(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number)
  const previousDate = new Date(year, monthNumber - 2)

  return `${previousDate.getFullYear()}-${String(previousDate.getMonth() + 1).padStart(2, '0')}`
}

// Formaterer rapportmåneden til en lesbar måned og år.
export function formatMonthLabel(month: string): string {
  return new Date(`${month}-01`).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  })
}

// Henter finansielle nøkkeltall for én måned.
// Bruker FinancialSummary som eksplisitt returtype.
export function getMonthlyFinancials(totals: MonthlyTotal[], month: string): FinancialSummary {
  const revenue = Number(
    totals.find((row) => row.month === month && row.type === 'revenue')?.total ?? 0,
  )

  const expenses = Number(
    totals.find((row) => row.month === month && row.type === 'expense')?.total ?? 0,
  )

  return {
    revenue,
    expenses,
    profit: revenue - expenses,
  }
}

// Velger ønsket rapportmåned dersom den finnes i datagrunnlaget.
// Bruker ellers den siste tilgjengelige måneden.
export function resolveReportMonth(
  requestedMonth: string | undefined,
  availableMonths: string[],
): string {
  const latestMonth = availableMonths.at(-1) ?? '2026-09'

  return requestedMonth && availableMonths.includes(requestedMonth) ? requestedMonth : latestMonth
}

// Beregner avvik mellom faktiske og budsjetterte nøkkeltall.
// Gjenbruker FinancialSummary for parametere og returverdi.
export function calculateBudgetVariance(
  actual: FinancialSummary,
  budget: FinancialSummary,
): FinancialSummary {
  return {
    revenue: actual.revenue - budget.revenue,
    expenses: actual.expenses - budget.expenses,
    profit: actual.profit - budget.profit,
  }
}
