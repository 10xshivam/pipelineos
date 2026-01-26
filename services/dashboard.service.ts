import { supabaseServer } from "@/services/supabase/server";
import { getAccounts } from "./account.service";

async function getCurrencyContext() {
  const [{ data: currencies }, { data: settings }] = await Promise.all([
    supabaseServer.from("currencies").select("code, rate, symbol"),
    supabaseServer.from("settings").select("default_currency").single(),
  ]);

  // Default fallback if no currencies exist
  if (!currencies || currencies.length === 0) {
    return {
      currencyMap: new Map(),
      defaultRate: 1,
      defaultSymbol: "$",
    };
  }

  const currencyMap = new Map(
    currencies.map((c) => [c.code, { rate: c.rate, symbol: c.symbol, code: c.code }]),
  );

  const defaultCurrencyCode = settings?.default_currency || currencies[0]?.code;
  const defaultCurrency =
    currencyMap.get(defaultCurrencyCode) ||
    currencyMap.get(currencies[0]?.code);

  return {
    currencyMap,
    defaultRate: defaultCurrency?.rate || 1,
    defaultSymbol: defaultCurrency?.symbol || "$",
    defaultCode: defaultCurrency?.code || "USD",
  };
}

export function convertAmount(
  amount: number,
  fromRate: number,
  toRate: number,
) {
  if (!amount || !fromRate || !toRate) return 0;
  return (amount / fromRate) * toRate;
}

async function getIncomeTotals() {
  const { currencyMap, defaultRate, defaultSymbol } =
    await getCurrencyContext();

  const convert = (amount: number, currency: string) => {
    const currencyData = currencyMap.get(currency);
    if (!currencyData) return amount || 0;
    return convertAmount(amount || 0, currencyData.rate, defaultRate);
  };

  const { data: pipeline } = await supabaseServer
    .from("pipeline_projects")
    .select("total_amount, currency");

  const { data: accepted } = await supabaseServer
    .from("accepted_income")
    .select("amount, currency");

  const { data: real } = await supabaseServer
    .from("real_income")
    .select("amount, currency");

  return {
    pipeline: {
      value: (pipeline || []).reduce(
        (s, p) => s + convert(p.total_amount, p.currency),
        0,
      ),
      symbol: defaultSymbol,
    },
    accepted: {
      value: (accepted || []).reduce(
        (s, a) => s + convert(a.amount, a.currency),
        0,
      ),
      symbol: defaultSymbol,
    },
    real: {
      value: (real || []).reduce(
        (s, r) => s + convert(r.amount, r.currency),
        0,
      ),
      symbol: defaultSymbol,
    },
  };
}

async function getExpenseTotals() {
  const { currencyMap, defaultRate, defaultSymbol } =
    await getCurrencyContext();

  const convert = (amount: number, currency: string) => {
    const currencyData = currencyMap.get(currency);
    if (!currencyData) return amount || 0;
    return convertAmount(amount || 0, currencyData.rate, defaultRate);
  };

  const [{ data: subs }, { data: oneTime }, { data: salaries }] =
    await Promise.all([
      supabaseServer.from("subscriptions").select("amount, currency"),
      supabaseServer.from("one_time_expenses").select("amount, currency"),
      supabaseServer
        .from("salaries")
        .select("amount, currency")
        .eq("status", "paid"),
    ]);

  const subscriptions = (subs || []).reduce(
    (s, r) => s + convert(r.amount, r.currency),
    0,
  );

  const oneTimeTotal = (oneTime || []).reduce(
    (s, r) => s + convert(r.amount, r.currency),
    0,
  );

  const salariesTotal = (salaries || []).reduce(
    (s, r) => s + convert(r.amount, r.currency),
    0,
  );

  return {
    subscriptions: {
      value: subscriptions,
      symbol: defaultSymbol,
    },
    oneTime: {
      value: oneTimeTotal,
      symbol: defaultSymbol,
    },
    salaries: {
      value: salariesTotal,
      symbol: defaultSymbol,
    },
    total: {
      value: subscriptions + oneTimeTotal + salariesTotal,
      symbol: defaultSymbol,
    },
  };
}

export async function getDashboardData() {
  const [income, expenses, accounts] = await Promise.all([
    getIncomeTotals(),
    getExpenseTotals(),
    getAccounts(),
  ]);

  return {
    income,
    expenses,
    summary: {
      netIncome: {
        value: income.real.value - expenses.total.value,
        symbol: income.real.symbol,
      },
      totalAccounts: (accounts || []).length,
    },
    accounts: accounts || [],
  };
}
