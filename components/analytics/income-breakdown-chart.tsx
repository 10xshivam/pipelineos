"use client"

import { Bar, BarChart, XAxis, YAxis, Cell, CartesianGrid } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { CHART_COLORS, incomeChartConfig } from "@/constants/analytics"

interface IncomeBreakdownChartProps {
    data: {
        pipeline: number
        accepted: number
        real: number
    }
    symbol?: string
    formatCurrency: (value: number, symbol?: string) => string
}

export function IncomeBreakdownChart({ data, symbol, formatCurrency }: IncomeBreakdownChartProps) {
    const chartData = [
        { name: "Pipeline", value: data.pipeline, fill: CHART_COLORS.pipeline },
        { name: "Accepted", value: data.accepted, fill: CHART_COLORS.accepted },
        { name: "Real", value: data.real, fill: CHART_COLORS.real },
    ]

    return (
        <Card className="shadow border-none p-6 rounded-lg gap-4">
            <CardHeader className="p-0">
                <CardTitle className="text-lg font-bold tracking-tight text-neutral-700">Income Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <ChartContainer config={incomeChartConfig} className="h-[320px] w-full">
                    <BarChart data={chartData} layout="horizontal" margin={{ left: -20, right: 0 }} barCategoryGap="25%">
                        <CartesianGrid
                            strokeDasharray="3 3"
                            horizontal={true}
                            vertical={true}
                            stroke="#e5e5e5"
                        />
                        <XAxis
                            dataKey="name"
                            tickLine={{ stroke: '#a3a3a3' }}
                            axisLine={{ stroke: '#a3a3a3' }}
                            fontSize={12}
                            tick={{ fontWeight: 550, fontFamily: 'ui-monospace, monospace', letterSpacing: '-0.025em' }}
                        />
                        <YAxis
                            tickLine={{ stroke: '#a3a3a3' }}
                            axisLine={{ stroke: '#a3a3a3' }}
                            fontSize={12}
                            tick={{ fontWeight: 550, fontFamily: 'ui-monospace, monospace', letterSpacing: '-0.025em' }}
                            tickFormatter={(value) => value.toLocaleString()}
                        />
                        <ChartTooltip
                            content={<ChartTooltipContent />}
                            formatter={(value) => formatCurrency(value as number, symbol)}
                        />
                        <Bar
                            dataKey="value"
                            radius={[4, 4, 0, 0]}
                            maxBarSize={50}
                        >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                        </Bar>
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
