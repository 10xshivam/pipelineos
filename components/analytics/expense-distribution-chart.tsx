"use client"

import { Pie, PieChart, Cell } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip } from "@/components/ui/chart"
import { PIE_COLORS } from "@/constants/analytics"

interface ExpenseDistributionChartProps {
    data: {
        subscriptions: number
        oneTime: number
        salaries: number
        total: number
    }
    symbol?: string
    formatCurrency: (value: number, symbol?: string) => string
}

export function ExpenseDistributionChart({ data, symbol, formatCurrency }: ExpenseDistributionChartProps) {
    const rawData = [
        { name: "Subscriptions", value: data.subscriptions },
        { name: "One-Time", value: data.oneTime },
        { name: "Salaries", value: data.salaries },
    ].filter(d => d.value > 0)

    const total = data.total || 0
    const chartData = rawData.map(d => ({
        ...d,
        percentage: total > 0 ? Math.round((d.value / total) * 100) : 0,
    }))

    return (
        <Card className="shadow border-none p-6 rounded-lg gap-4">
            <CardHeader className="p-0">
                <CardTitle className="text-lg font-bold tracking-tight text-neutral-700">Expense Distribution</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <ChartContainer config={{}} className="h-[280px] w-full p-0">
                    <PieChart margin={{ left: 40, right: 40 }}>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={65}
                            paddingAngle={3}
                            dataKey="value"
                            label={({ name, percentage }) => `${name}: ${percentage}%`}
                            labelLine={false}
                            style={{ fontSize: 12, fontWeight: 600, letterSpacing: '-0.025em' }}
                        >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                            ))}
                        </Pie>
                        <ChartTooltip
                            formatter={(value) => formatCurrency(value as number, symbol)}
                        />
                    </PieChart>
                </ChartContainer>
                {/* Legend */}
                <div className="flex justify-center gap-4 mt-2">
                    {chartData.map((entry, index) => (
                        <div key={entry.name} className="flex items-center gap-1.5">
                            <div
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                            />
                            <span className="text-xs font-medium text-neutral-600">{entry.name}</span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
