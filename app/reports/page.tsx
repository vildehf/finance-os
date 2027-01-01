import MonthSelector from './components/MonthSelector'
import MonthlyPerformance from './components/MonthlyPerformance'
import BudgetVsActual from './components/BudgetVsActual'
import Forecast from './components/Forecast'
import FinancialInsights from './components/FinancialInsights'
import FinancialOverview from './components/FinancialOverview'
import Link from 'next/link'
import { Download } from 'lucide-react'
import ReportMetricCard from './components/ReportMetricCard'
import CategoryBreakdown from './components/CategoryBreakdown'
import { getReportPeriodData } from './lib/report-page-data'

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>
}) {
  const params = await searchParams

  // Henter transaksjonstall som brukes i rapportberegningene.
  const {
    availableMonths,
    selectedMonth,
    selectedMonthLabel,
    previousMonthLabel,
    hasPreviousMonthData,
    selectedFinancials,
    previousFinancials,
    selectedBudget,
    budget,
    budgetVariance,
    categoryExpenses,
    changes,
    widths,
    insights,
    forecast,
  } = await getReportPeriodData(params.month)

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      {/* Sideoverskrift */}
      <header className="flex flex-col gap-4 text-center md:flex-row md:items-center md:justify-between md:text-left">
        <div>
          <h1 className="text-3xl font-semibold">Reports</h1>

          <p className="mt-2 text-gray-500">Analyze company financial performance.</p>
        </div>

        <Link
          href={`/reports/export?month=${selectedMonth}`}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800"
        >
          <Download size={18} aria-hidden="true" />
          Export CSV
        </Link>
      </header>

      <MonthSelector availableMonths={availableMonths} selectedMonth={selectedMonth} />

      {/* Nøkkeltall for valgt måned */}
      <section className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        <ReportMetricCard
          label="Revenue"
          amount={selectedFinancials.revenue}
          href={`/transactions?month=${selectedMonth}&type=revenue`}
        />

        <ReportMetricCard
          label="Expenses"
          amount={selectedFinancials.expenses}
          href={`/transactions?month=${selectedMonth}&type=expense`}
        />

        <ReportMetricCard label="Profit" amount={selectedFinancials.profit} />
      </section>

      {/* Månedssammenligning */}
      <MonthlyPerformance
        hasPreviousMonthData={hasPreviousMonthData}
        previousMonth={{
          label: previousMonthLabel,
          ...previousFinancials,
        }}
        selectedMonth={{
          label: selectedMonthLabel,
          ...selectedFinancials,
        }}
        changes={changes}
      />

      {/* Viser budsjett-sammenligning når budsjett finnes, ellers en tydelig melding. */}
      {selectedBudget ? (
        <BudgetVsActual
          monthLabel={selectedMonthLabel}
          budget={budget}
          actual={selectedFinancials}
          variance={budgetVariance}
        />
      ) : (
        <section className="mt-10 rounded-lg border p-5">
          <h2 className="text-xl font-semibold">Budget vs actual</h2>
          <p className="mt-2 text-sm text-gray-500">
            No budget available for {selectedMonthLabel}.
          </p>
        </section>
      )}

      {/* Viser nøkkelinnsikter basert på rapportdataene for valgt periode. */}
      <FinancialInsights insights={insights} />

      {/* Viser hvordan utgiftene fordeler seg mellom kategorier. */}
      <CategoryBreakdown expenses={categoryExpenses} />

      {/* Viser forecast når nok historikk finnes, ellers forklarer hvorfor den ikke kan beregnes. */}
      {forecast ? (
        <Forecast
          month={forecast.month}
          basedOn={forecast.basedOn}
          revenue={forecast.revenue}
          expenses={forecast.expenses}
          profit={forecast.profit}
        />
      ) : (
        <section className="mt-10 rounded-lg border p-5">
          <h2 className="text-xl font-semibold">Forecast unavailable</h2>
          <p className="mt-2 text-sm text-gray-500">
            At least 3 months of transaction history are required to calculate a forecast.
          </p>
        </section>
      )}

      {/* Viser en visuell sammenligning mellom valgt måned og måneden før. */}
      <FinancialOverview
        hasPreviousMonthData={hasPreviousMonthData}
        previousMonth={{
          label: previousMonthLabel,
          ...previousFinancials,
        }}
        selectedMonth={{
          label: selectedMonthLabel,
          ...selectedFinancials,
        }}
        widths={widths}
      />
    </main>
  )
}
