export const formatBalance = (balance: number, currency: string) => {
    try {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: currency || "USD",
            currencyDisplay: "narrowSymbol",
            minimumFractionDigits: 2,
        }).format(balance)
    } catch (error) {
        return `${currency || ""} ${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`.trim();
    }
}