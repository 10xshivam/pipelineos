"use client"

import { useState, useEffect } from "react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Button } from "@/components/ui/button"
import { CalendarIcon } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

import { fetchAnalyticsAction } from "@/actions/analytics.actions"
import { AnalyticsPeriod } from "@/lib/date-range"
import { AnalyticsData } from "@/types/analytics"
import { periodOptions } from "@/constants/analytics"

import {
  IncomeBreakdownChart,
  ExpenseDistributionChart,
  IncomeVsExpensesChart,
  PipelineConversionCard,
  KeyMetricsCard,
} from "@/components/analytics"


export default function AnalyticsPageView() {
  const [period, setPeriod] = useState<AnalyticsPeriod>("THIS_WEEK")
  const [customRange, setCustomRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  })
  // Temporary state for dialog inputs (before confirmation)
  const [tempCustomRange, setTempCustomRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  })
  const [isCustomDialogOpen, setIsCustomDialogOpen] = useState(false)
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Only load analytics when period changes (but not for CUSTOM_RANGE until confirmed)
  useEffect(() => {
    if (period !== "CUSTOM_RANGE") {
      loadAnalytics()
    }
  }, [period])

  // Load analytics when custom range is confirmed
  useEffect(() => {
    if (period === "CUSTOM_RANGE" && customRange.from && customRange.to) {
      loadAnalytics()
    }
  }, [customRange])

  const loadAnalytics = async () => {
    try {
      setIsLoading(true)
      const customRangePayload = period === "CUSTOM_RANGE" && customRange.from && customRange.to
        ? { from: format(customRange.from, "yyyy-MM-dd"), to: format(customRange.to, "yyyy-MM-dd") }
        : undefined

      const result = await fetchAnalyticsAction(period, customRangePayload)
      setData(result)
    } catch (error) {
      console.error("Error loading analytics:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Handle period change - open dialog for custom range
  const handlePeriodChange = (value: string) => {
    if (value === "CUSTOM_RANGE") {
      // Open the dialog instead of immediately selecting
      setTempCustomRange({ from: undefined, to: undefined })
      setIsCustomDialogOpen(true)
    } else {
      setPeriod(value as AnalyticsPeriod)
    }
  }

  // Handle custom range confirmation
  const handleCustomRangeConfirm = () => {
    if (tempCustomRange.from && tempCustomRange.to) {
      setCustomRange(tempCustomRange)
      setPeriod("CUSTOM_RANGE")
      setIsCustomDialogOpen(false)
    }
  }

  const formatCurrency = (value: number, symbol: string = "$") => {
    return `${symbol}${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  return (
    <div className="px-4 flex flex-col min-h-screen bg-muted/30">
      {/* Header with Filter */}
      <div className="flex flex-col md:flex-row gap-4 border-b-[1.5px] min-h-16 items-start md:items-center pl-0.5 justify-between py-4 md:py-2">
        <div>
          <h2 className="text-[1.4rem] font-semibold tracking-tighter text-neutral-500">Analytics</h2>
        </div>

        <div className="flex items-center gap-1.5 border px-2 py-1 rounded-sm bg-neutral-100 h-8 w-fit">
          <span className="text-neutral-500 font-medium tracking-tight text-sm leading-none whitespace-nowrap">Filter Period :</span>
          <Select value={period} onValueChange={handlePeriodChange}>
            <SelectTrigger size="sm" className="w-fit bg-transparent text-xs font-semibold tracking-tight rounded-sm border-none shadow-none h-auto focus-visible:ring-0 focus-visible:border-transparent p-0 gap-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="overflow-y-auto">
              {periodOptions.map((option) => (
                <SelectItem key={option.value} value={option.value} className="text-xs font-semibold tracking-tight">
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Custom Range Dialog */}
      <Dialog open={isCustomDialogOpen} onOpenChange={setIsCustomDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="tracking-tight">Select Custom Date Range</DialogTitle>
          </DialogHeader>

          <div className="flex items-center gap-4 py-4">
            <div className="flex flex-col gap-2 flex-1">
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                From
              </span>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-between text-left font-normal h-10",
                      !tempCustomRange.from && "text-muted-foreground"
                    )}
                  >
                    {tempCustomRange.from ? format(tempCustomRange.from, "dd-MM-yyyy") : "dd-mm-yyyy"}
                    <CalendarIcon className="h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={tempCustomRange.from}
                    onSelect={(date) => setTempCustomRange(prev => ({ ...prev, from: date }))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="flex flex-col gap-2 flex-1">
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                To
              </span>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-between text-left font-normal h-10",
                      !tempCustomRange.to && "text-muted-foreground"
                    )}
                  >
                    {tempCustomRange.to ? format(tempCustomRange.to, "dd-MM-yyyy") : "dd-mm-yyyy"}
                    <CalendarIcon className="h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar
                    mode="single"
                    selected={tempCustomRange.to}
                    onSelect={(date) => setTempCustomRange(prev => ({ ...prev, to: date }))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsCustomDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCustomRangeConfirm}
              disabled={!tempCustomRange.from || !tempCustomRange.to}
              className="bg-emerald-800 hover:bg-emerald-900"
            >
              Confirm
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex-1 py-5">
        {isLoading ? (
          <div className="p-8 text-center text-neutral-500 animate-pulse text-sm tracking-tight">
            Loading Analytics...
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {/* Main Charts Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {data && (
                <>
                  <IncomeBreakdownChart
                    data={data.incomeBreakdown}
                    symbol={data.summary.symbol}
                    formatCurrency={formatCurrency}
                  />
                  <ExpenseDistributionChart
                    data={data.expenseDistribution}
                    symbol={data.summary.symbol}
                    formatCurrency={formatCurrency}
                  />
                  <IncomeVsExpensesChart
                    data={data.summary}
                    symbol={data.summary.symbol}
                    formatCurrency={formatCurrency}
                  />
                </>
              )}
            </div>

            {/* Bottom Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {data && (
                <>
                  <PipelineConversionCard
                    data={data.incomeBreakdown}
                    symbol={data.summary.symbol}
                    formatCurrency={formatCurrency}
                  />
                  <KeyMetricsCard
                    data={data.summary}
                    symbol={data.summary.symbol}
                    formatCurrency={formatCurrency}
                  />
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
