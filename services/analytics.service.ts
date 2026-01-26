import { supabaseServer } from "@/services/supabase/server";
import { AnalyticsPeriod, resolveDateRange } from "@/lib/date-range";

/* ---------------- CURRENCY CONTEXT ---------------- */

type CurrencyRow = {
  code: string;
  rate: number;
  symbol: string;
};

async function getCurrencyContext() {
  const [{ data: currencies }, { data: settings }] = await Promise.all([
    supabaseServer
      .from("currencies")
      .select("code, rate, symbol")
      .returns<CurrencyRow[]>(),

    supabaseServer
      .from("settings")
      .select("default_currency")
      .single<{ default_currency: string }>(),
  ]);

  if (!currencies || currencies.length === 0) {
    return {
      currencyMap: new Map<string, CurrencyRow>(),
      defaultRate: 1,
      symbol: "$",
    };
  }

  const map = new Map(currencies.map((c) => [c.code, c]));

  const base =
    (settings?.default_currency
      ? map.get(settings.default_currency)
      : undefined) ?? currencies[0];

  return {
    currencyMap: map,
    defaultRate: base.rate,
    symbol: base.symbol,
  };
}

/* ---------------- INCOME ---------------- */

type PipelineRow = {
  total_amount: number;
  currency: string;
};

type AmountRow = {
  amount: number;
  currency: string;
};

async function getIncomeAnalytics(from?: Date, to?: Date) {
  const { currencyMap, defaultRate } = await getCurrencyContext();

  const convert = (amt: number, cur: string) => {
    const c = currencyMap.get(cur);
    if (!c || !amt) return amt || 0;
    return (amt / c.rate) * defaultRate;
  };

  // 1. Get Pipeline Projects
  let pipelineQ = supabaseServer
    .from("pipeline_projects")
    .select("total_amount, currency");

  // 2. Get Accepted Income
  let acceptedQ = supabaseServer
    .from("accepted_income")
    .select("amount, currency, created_at");

  // 3. Get Real Income
  let realQ = supabaseServer
    .from("real_income")
    .select("amount, currency, received_date");

  if (from) {
    const fromIso = from.toISOString();
    pipelineQ = pipelineQ.gte("created_at", fromIso);
    acceptedQ = acceptedQ.gte("created_at", fromIso);
    realQ = realQ.gte("received_date", fromIso.split("T")[0]);
  }

  if (to) {
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    const toIso = end.toISOString();
    pipelineQ = pipelineQ.lte("created_at", toIso);
    acceptedQ = acceptedQ.lte("created_at", toIso);
    realQ = realQ.lte("received_date", toIso);
  }

  const [{ data: pipelineData }, { data: acceptedData }, { data: realData }] =
    await Promise.all([
      pipelineQ.returns<any[]>(),
      acceptedQ.returns<AmountRow[]>(),
      realQ.returns<AmountRow[]>(),
    ]);

  return {
    pipeline: (pipelineData || []).reduce((s, p) => s + convert(p.total_amount, p.currency), 0),
    accepted: (acceptedData || []).reduce((s, r) => s + convert(r.amount, r.currency), 0),
    real: (realData || []).reduce((s, r) => s + convert(r.amount, r.currency), 0),
  };
}

/* ---------------- EXPENSES ---------------- */

async function getExpenseAnalytics(from?: Date, to?: Date) {
  const { currencyMap, defaultRate } = await getCurrencyContext();

  const convert = (amt: number, cur: string) => {
    const c = currencyMap.get(cur);
    if (!c || !amt) return amt || 0;
    return (amt / c.rate) * defaultRate;
  };

  let subsQ = supabaseServer.from("subscriptions").select("amount, currency");
  let oneTimeQ = supabaseServer.from("one_time_expenses").select("amount, currency, expense_date");
  let salariesQ = supabaseServer.from("salaries").select("amount, currency, payment_date").eq("status", "paid");

  if (from) {
    const fromIso = from.toISOString();
    subsQ = subsQ.gte("created_at", fromIso);
    oneTimeQ = oneTimeQ.gte("expense_date", fromIso.split("T")[0]);
    salariesQ = salariesQ.gte("payment_date", fromIso.split("T")[0]);
  }

  if (to) {
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    const toIso = end.toISOString();
    subsQ = subsQ.lte("created_at", toIso);
    oneTimeQ = oneTimeQ.lte("expense_date", toIso);
    salariesQ = salariesQ.lte("payment_date", toIso);
  }

  const [{ data: subs }, { data: oneTime }, { data: salaries }] =
    await Promise.all([
      subsQ.returns<AmountRow[]>(),
      oneTimeQ.returns<AmountRow[]>(),
      salariesQ.returns<AmountRow[]>(),
    ]);

  const subscriptions = (subs ?? []).reduce((s, r) => s + convert(r.amount, r.currency), 0);
  const oneTimeTotal = (oneTime ?? []).reduce((s, r) => s + convert(r.amount, r.currency), 0);
  const salariesTotal = (salaries ?? []).reduce((s, r) => s + convert(r.amount, r.currency), 0);

  return {
    subscriptions,
    oneTime: oneTimeTotal,
    salaries: salariesTotal,
    total: subscriptions + oneTimeTotal + salariesTotal,
  };
}

/* ---------------- FINAL ANALYTICS ---------------- */

export async function getAnalyticsData(
  period: AnalyticsPeriod,
  customRange?: { from: string; to: string },
) {
  const { from, to } = resolveDateRange(period, customRange);

  const [income, expenses, currency] = await Promise.all([
    getIncomeAnalytics(from, to),
    getExpenseAnalytics(from, to),
    getCurrencyContext(),
  ]);

  const totalIncome = income.real;
  const netIncome = totalIncome - expenses.total;
  const profitMargin = totalIncome === 0 ? 0 : (netIncome / totalIncome) * 100;

  return {
    incomeBreakdown: income,
    expenseDistribution: expenses,
    summary: {
      netIncome,
      totalIncome,
      totalExpenses: expenses.total,
      profitMargin,
      symbol: currency.symbol,
    },
  };
}
