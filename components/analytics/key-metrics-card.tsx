"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface KeyMetricsCardProps {
    data: {
        netIncome: number
        totalIncome: number
        totalExpenses: number
        profitMargin: number
    }
    symbol?: string
    formatCurrency: (value: number, symbol?: string) => string
}

export function KeyMetricsCard({ data, symbol, formatCurrency }: KeyMetricsCardProps) {
    const totalIncome = data.totalIncome || 0
    const totalExpenses = data.totalExpenses || 0
    const netIncome = data.netIncome || 0
    const profitMarginVal = data.profitMargin || 0

    // Calculate total for percentage (use absolute values for sizing)
    const total = totalIncome + totalExpenses + Math.abs(netIncome)
    const incomePercent = total > 0 ? Math.round((totalIncome / total) * 100) : 0
    const expensePercent = total > 0 ? Math.round((totalExpenses / total) * 100) : 0
    // Keep the sign for net income percentage
    const netPercentValue = total > 0 ? Math.round((netIncome / total) * 100) : 0
    // Keep the sign for profit margin
    const marginPercentValue = Math.round(profitMarginVal)

    // Check if values are negative
    const isNetNegative = netIncome < 0
    const isMarginNegative = profitMarginVal < 0

    return (
        <Card className="shadow border-none p-6 rounded-lg gap-4">
            <CardHeader className="p-0">
                <CardTitle className="text-lg font-bold tracking-tight text-neutral-700">Key Metrics Overview</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                {/* Bubble Chart Visualization */}
                <div className="relative h-[190px] flex items-center justify-center">
                    <div className="relative w-full h-full">
                        {/* Net Income bubble */}
                        <div
                            className={cn(
                                "absolute flex items-center justify-center rounded-full transition-transform hover:scale-105 cursor-pointer",
                                isNetNegative ? "bg-red-100" : "bg-violet-100"
                            )}
                            style={{
                                width: 75,
                                height: 75,
                                left: '5%',
                                top: '50%',
                                transform: 'translateY(-50%)'
                            }}
                        >
                            <span className={cn(
                                "text-lg font-semibold font-mono tracking-tight",
                                isNetNegative ? "text-red-600" : "text-violet-600"
                            )}>
                                {netPercentValue}%
                            </span>
                        </div>

                        {/* Total Income - Second bubble */}
                        <div
                            className="absolute flex items-center justify-center rounded-full bg-emerald-100 transition-transform hover:scale-105 cursor-pointer"
                            style={{
                                width: 75,
                                height: 75,
                                left: '28%',
                                top: '5%'
                            }}
                        >
                            <span className="text-lg font-semibold font-mono text-emerald-600 tracking-tight">
                                {incomePercent}%
                            </span>
                        </div>

                        {/* Total Expenses - Third bubble */}
                        <div
                            className="absolute flex items-center justify-center rounded-full bg-sky-100 transition-transform hover:scale-105 cursor-pointer"
                            style={{
                                width: 75,
                                height: 75,
                                left: '52%',
                                top: '45%'
                            }}
                        >
                            <span className="text-lg font-semibold font-mono text-sky-600 tracking-tight">
                                {expensePercent}%
                            </span>
                        </div>

                        {/* Profit Margin bubble */}
                        <div
                            className={cn(
                                "absolute flex items-center justify-center rounded-full transition-transform hover:scale-105 cursor-pointer",
                                isMarginNegative ? "bg-red-100" : "bg-amber-100"
                            )}
                            style={{
                                width: 75,
                                height: 75,
                                right: '5%',
                                top: '10%'
                            }}
                        >
                            <span className={cn(
                                "text-lg font-semibold font-mono tracking-tight",
                                isMarginNegative ? "text-red-600" : "text-amber-600"
                            )}>
                                {marginPercentValue}%
                            </span>
                        </div>
                    </div>
                </div>

                {/* Legend */}
                <div className="flex justify-between pt-4 border-t">
                    <div className="flex flex-col gap-3.5">
                        <div className="flex gap-2">
                            <div className={cn(
                                "w-3 h-3 rounded-full mt-1.5",
                                isNetNegative ? "bg-red-400" : "bg-violet-400"
                            )} />
                            <div>
                                <p className={cn(
                                    "text-sm font-semibold",
                                    isNetNegative ? "text-red-600" : "text-violet-600"
                                )}>Net Income</p>
                                <p className={cn(
                                    "text-sm font-mono",
                                    isNetNegative ? "text-red-500" : "text-neutral-500"
                                )}>
                                    {formatCurrency(netIncome, symbol)}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <div className="w-3 h-3 rounded-full bg-emerald-400 mt-1.5" />
                            <div>
                                <p className="text-sm font-semibold text-emerald-600">Total Income</p>
                                <p className="text-sm text-neutral-500 font-mono">
                                    {formatCurrency(totalIncome, symbol)}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col gap-3.5">
                        <div className="flex gap-2">
                            <div className="w-3 h-3 rounded-full bg-sky-400 mt-1.5" />
                            <div>
                                <p className="text-sm font-semibold text-sky-600">Total Expenses</p>
                                <p className="text-sm text-neutral-500 font-mono">
                                    {formatCurrency(totalExpenses, symbol)}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <div className={cn(
                                "w-3 h-3 rounded-full mt-1.5",
                                isMarginNegative ? "bg-red-400" : "bg-amber-400"
                            )} />
                            <div>
                                <p className={cn(
                                    "text-sm font-semibold",
                                    isMarginNegative ? "text-red-600" : "text-amber-600"
                                )}>Profit Margin</p>
                                <p className={cn(
                                    "text-sm font-mono",
                                    isMarginNegative ? "text-red-500" : "text-neutral-500"
                                )}>
                                    {profitMarginVal.toFixed(1)}%
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
