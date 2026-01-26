export type CurrencyDB = {
  id: string;
  code: string;
  name: string;
  symbol: string;
  rate: number;
};

export type AddCurrencyInput = {
  code: string;
  name: string;
  symbol: string;
  rate: number;
};
