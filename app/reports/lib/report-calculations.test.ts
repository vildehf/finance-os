// Importerer testverktøy fra Vitest.
// describe grupperer tester, it definerer en test,
// og expect kontrollerer at resultatet er som forventet.
import { describe, expect, it } from 'vitest'

// Importerer beregningsfunksjonene som skal testes.
import {
  calculatePercentageChange,
  calculateBarWidth,
  getPreviousMonth,
  formatMonthLabel,
  getMonthlyFinancials,
  resolveReportMonth,
  calculateBudgetVariance,
} from './report-calculations'

// Tester prosentvis endring mellom to verdier.
describe('calculatePercentageChange', () => {
  it('calculates a positive percentage change', () => {
    // En økning fra 100 til 150 tilsvarer 50 %.
    expect(calculatePercentageChange(150, 100)).toBe(50)
  })

  it('calculates a negative percentage change', () => {
    // En nedgang fra 100 til 75 tilsvarer -25 %.
    expect(calculatePercentageChange(75, 100)).toBe(-25)
  })

  it('returns zero when values are unchanged', () => {
    // Like verdier gir ingen prosentvis endring.
    expect(calculatePercentageChange(100, 100)).toBe(0)
  })

  it('returns null when the previous value is zero', () => {
    // Prosentendring fra null kan ikke beregnes.
    // Funksjonen skal derfor returnere null.
    expect(calculatePercentageChange(100, 0)).toBeNull()
  })
})

// Tester beregning av prosentvis bredde på visuelle søyler.
describe('calculateBarWidth', () => {
  it('calculates a proportional bar width', () => {
    // 50 er halvparten av 100 og gir 50 % bredde.
    expect(calculateBarWidth(50, 100)).toBe(50)
  })

  it('returns 100 when values are equal', () => {
    // Like verdier gir 100 % bredde.
    expect(calculateBarWidth(100, 100)).toBe(100)
  })

  it('returns zero when the previous value is zero', () => {
    // En tidligere verdi på null gir ingen søylebredde.
    expect(calculateBarWidth(0, 100)).toBe(0)
  })

  it('returns zero when the current value is zero', () => {
    // Hindrer divisjon med null.
    expect(calculateBarWidth(100, 0)).toBe(0)
  })
})

// Tester beregning av foregående måned.
describe('getPreviousMonth', () => {
  it('returns the previous month', () => {
    // Måneden før oktober er september.
    expect(getPreviousMonth('2026-10')).toBe('2026-09')
  })

  it('handles the transition to the previous year', () => {
    // Januar skal gå tilbake til desember året før.
    expect(getPreviousMonth('2027-01')).toBe('2026-12')
  })

  it('preserves the two-digit month format', () => {
    // Kontrollerer at måneden beholder formatet YYYY-MM.
    expect(getPreviousMonth('2026-02')).toBe('2026-01')
  })
})

// Tester formatering av månedsnavn til brukergrensesnittet.
describe('formatMonthLabel', () => {
  it('formats a month and year in English', () => {
    // Gjør et teknisk datoformat om til lesbar tekst.
    expect(formatMonthLabel('2026-10')).toBe('October 2026')
  })

  it('formats January correctly', () => {
    // Kontrollerer årets første måned.
    expect(formatMonthLabel('2027-01')).toBe('January 2027')
  })

  it('formats December correctly', () => {
    // Kontrollerer årets siste måned.
    expect(formatMonthLabel('2026-12')).toBe('December 2026')
  })
})

// Tester månedlige økonomiske nøkkeltall.
describe('getMonthlyFinancials', () => {
  // Fiktive testdata som etterligner resultatet fra databasen.
  // Beløpene er tekststrenger, slik funksjonen forventer.
  const totals = [
    { month: '2026-10', type: 'revenue', total: '48000' },
    { month: '2026-10', type: 'expense', total: '18400' },
    { month: '2026-09', type: 'revenue', total: '30000' },
  ]

  it('calculates revenue, expenses and profit', () => {
    // Kontrollerer at resultat = inntekter - utgifter.
    // 48 000 - 18 400 = 29 600.
    expect(getMonthlyFinancials(totals, '2026-10')).toEqual({
      revenue: 48000,
      expenses: 18400,
      profit: 29600,
    })
  })

  it('returns zero for missing expenses', () => {
    // Manglende utgifter skal behandles som null.
    expect(getMonthlyFinancials(totals, '2026-09')).toEqual({
      revenue: 30000,
      expenses: 0,
      profit: 30000,
    })
  })

  it('returns zero values for a month without data', () => {
    // En måned uten transaksjoner skal gi nullverdier.
    expect(getMonthlyFinancials(totals, '2026-11')).toEqual({
      revenue: 0,
      expenses: 0,
      profit: 0,
    })
  })

  it('handles a negative profit', () => {
    // Kontrollerer at utgifter uten inntekter gir underskudd.
    expect(
      getMonthlyFinancials([{ month: '2026-10', type: 'expense', total: '5000' }], '2026-10'),
    ).toEqual({
      revenue: 0,
      expenses: 5000,
      profit: -5000,
    })
  })
})

// Tester hvilken måned Reports skal vise.
describe('resolveReportMonth', () => {
  // Sortert liste over tilgjengelige rapportmåneder.
  const months = ['2026-09', '2026-10', '2026-11']

  it('returns the requested month when available', () => {
    // Bruker valgt måned dersom den finnes.
    expect(resolveReportMonth('2026-10', months)).toBe('2026-10')
  })

  it('returns the latest month when no month is requested', () => {
    // Velger siste tilgjengelige måned som standard.
    expect(resolveReportMonth(undefined, months)).toBe('2026-11')
  })

  it('returns the latest month when the requested month is unavailable', () => {
    // Bruker siste tilgjengelige måned hvis valget ikke finnes.
    expect(resolveReportMonth('2026-08', months)).toBe('2026-11')
  })

  it('returns the default month when no data is available', () => {
    // Tester den eksisterende hardkodede standardmåneden.
    expect(resolveReportMonth(undefined, [])).toBe('2026-09')
  })
})

// Tester forskjellen mellom faktiske og budsjetterte nøkkeltall.
describe('calculateBudgetVariance', () => {
  // Felles budsjett som gjenbrukes i testene.
  const budget = {
    revenue: 55000,
    expenses: 25000,
    profit: 30000,
  }

  it('calculates the variance between actual and budget', () => {
    // Faktiske økonomiske nøkkeltall.
    const actual = {
      revenue: 48000,
      expenses: 18400,
      profit: 29600,
    }

    // Budsjettavvik = faktisk verdi - budsjettert verdi.
    expect(calculateBudgetVariance(actual, budget)).toEqual({
      revenue: -7000,
      expenses: -6600,
      profit: -400,
    })
  })

  it('returns zero variance when actual matches budget', () => {
    // Identiske verdier skal ikke gi budsjettavvik.
    expect(calculateBudgetVariance(budget, budget)).toEqual({
      revenue: 0,
      expenses: 0,
      profit: 0,
    })
  })

  it('handles performance above budget', () => {
    // Simulerer høyere inntekter og lavere utgifter enn budsjettert.
    const actual = {
      revenue: 60000,
      expenses: 20000,
      profit: 40000,
    }

    // Kontrollerer at alle avvik beregnes riktig.
    expect(calculateBudgetVariance(actual, budget)).toEqual({
      revenue: 5000,
      expenses: -5000,
      profit: 10000,
    })
  })

  it('handles a period without actual financial activity', () => {
    // Simulerer en måned uten økonomisk aktivitet.
    const actual = {
      revenue: 0,
      expenses: 0,
      profit: 0,
    }

    // Kontrollerer avvik når faktiske verdier er null.
    expect(calculateBudgetVariance(actual, budget)).toEqual({
      revenue: -55000,
      expenses: -25000,
      profit: -30000,
    })
  })
})
