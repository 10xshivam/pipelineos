"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { IconArrowDown } from "@tabler/icons-react"

interface PipelineConversionCardProps {
    data: {
        pipeline: number
        accepted: number
        real: number
    }
    symbol?: string
    formatCurrency: (value: number, symbol?: string) => string
}

export function PipelineConversionCard({ data, symbol, formatCurrency }: PipelineConversionCardProps) {
    const pipeline = data.pipeline || 0
    const accepted = data.accepted || 0
    const real = data.real || 0

    // Calculate conversion rates
    const pipelineToAccepted = pipeline > 0 ? Math.round((accepted / pipeline) * 100) : 0
    const acceptedToReal = accepted > 0 ? Math.round((real / accepted) * 100) : 0
    const overallConversion = pipeline > 0 ? Math.round((real / pipeline) * 100) : 0

    // Calculate bar widths (relative to pipeline as 100%)
    const pipelineWidth = 100
    const acceptedWidth = pipeline > 0 ? Math.max(20, (accepted / pipeline) * 100) : 20
    const realWidth = pipeline > 0 ? Math.max(15, (real / pipeline) * 100) : 15

    return (
        <Card className="shadow border-none p-6 rounded-lg gap-4">
            <CardHeader className="p-0">
                <CardTitle className="text-lg font-bold tracking-tight text-neutral-700">Pipeline Funnel</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <div className="space-y-5">
                    {/* Funnel Visualization */}
                    <div className="space-y-2.5 py-2">
                        {/* Pipeline Stage */}
                        <div className="flex items-center gap-3">
                            <div className="w-16 text-right">
                                <span className="text-sm font-medium text-neutral-500">Pipeline</span>
                            </div>
                            <div className="flex-1 relative">
                                <div
                                    className="h-10 bg-linear-to-r from-green-600 to-green-500 rounded-lg flex items-center justify-end pr-3 transition-all"
                                    style={{ width: `${pipelineWidth}%` }}
                                >
                                    <span className="text-xs font-bold text-white font-mono">
                                        {formatCurrency(pipeline, symbol)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Arrow with conversion rate */}
                        <div className="flex items-center gap-3">
                            <div className="w-16" />
                            <div className="flex items-center gap-2 pl-2">
                                <IconArrowDown className="size-5 text-neutral-300" />
                                <span className="text-sm font-semibold text-green-600 tracking-tight">{pipelineToAccepted}% converted</span>
                            </div>
                        </div>

                        {/* Accepted Stage */}
                        <div className="flex items-center gap-3">
                            <div className="w-16 text-right">
                                <span className="text-sm font-medium text-neutral-500">Accepted</span>
                            </div>
                            <div className="flex-1 relative">
                                <div
                                    className="h-10 bg-linear-to-r from-amber-500 to-amber-400 rounded-lg flex items-center justify-end pr-3 transition-all"
                                    style={{ width: `${acceptedWidth}%` }}
                                >
                                    <span className="text-xs font-bold text-white font-mono">
                                        {formatCurrency(accepted, symbol)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Arrow with conversion rate */}
                        <div className="flex items-center gap-3">
                            <div className="w-16" />
                            <div className="flex items-center gap-2 pl-2">
                                <IconArrowDown className="size-5 text-neutral-300" />
                                <span className="text-sm font-semibold text-amber-600">{acceptedToReal}% realized</span>
                            </div>
                        </div>

                        {/* Real Income Stage */}
                        <div className="flex items-center gap-3">
                            <div className="w-16 text-right">
                                <span className="text-sm font-medium text-neutral-500">Real</span>
                            </div>
                            <div className="flex-1 relative">
                                <div
                                    className="h-10 bg-linear-to-r from-teal-600 to-teal-500 rounded-lg flex items-center justify-end pr-3 transition-all"
                                    style={{ width: `${realWidth}%` }}
                                >
                                    <span className="text-xs font-bold text-white font-mono">
                                        {formatCurrency(real, symbol)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Overall Conversion Summary */}
                    <div className="flex items-center justify-between pt-4 border-t">
                        <div>
                            <p className="text-xs text-neutral-400 uppercase font-medium">Overall Conversion</p>
                            <p className="text-2xl font-bold font-mono tracking-tight text-teal-600">
                                {overallConversion}%
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-neutral-400 uppercase font-medium">Pending Pipeline</p>
                            <p className="text-lg font-semibold font-mono tracking-tight text-neutral-700">
                                {formatCurrency(pipeline - real, symbol)}
                            </p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
