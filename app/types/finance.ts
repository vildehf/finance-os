/**
 * Felles domenetyper for finansielle beregninger i FinanceOS.
 * Brukes på tvers av Dashboard, Reports og finansielle komponenter.
 */

// Definerer de tre sentrale finansielle nøkkeltallene.
export type FinancialSummary = {
  revenue: number
  expenses: number
  profit: number
}

// Utleder gyldige finansielle nøkkeltall fra FinancialSummary.
export type FinancialMetric = keyof FinancialSummary

// Representerer finansielle nøkkeltall for en navngitt periode.
export type FinancialPeriod = FinancialSummary & {
  label: string
}

// Representerer prosentvis endring for hvert finansielt nøkkeltall.
// Null betyr at en sammenligning ikke kan beregnes.
export type FinancialChanges = Record<FinancialMetric, number | null>

// Representerer relative stolpebredder for finansielle nøkkeltall.
export type FinancialWidths = Record<FinancialMetric, number>

// Representerer månedlige inntekter og utgifter i trendgrafen.
export type FinancialTrendPoint = Pick<FinancialSummary, 'revenue' | 'expenses'> & {
  month: string
}
