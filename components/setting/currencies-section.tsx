"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { AddCurrencyDialog } from "@/components/setting/add-currency-dialog"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { fetchCurrenciesAction, deleteCurrencyAction, fetchDefaultCurrencyAction, setDefaultCurrencyAction } from "@/actions/currency.actions"
import { CurrencyDB } from "@/types/currency"
import { Card } from "../ui/card"
import { IconTrashFilled } from "@tabler/icons-react"

// Currency row component
function CurrencyRow({
    currency,
    onDelete,
}: {
    currency: CurrencyDB
    onDelete: (id: string) => Promise<void>
}) {
    const [isDeleting, setIsDeleting] = useState(false)

    const handleDelete = async () => {
        if (confirm(`Are you sure you want to delete "${currency.code}"?`)) {
            setIsDeleting(true)
            try {
                await onDelete(currency.id)
            } catch (error: any) {
                alert(error.message || "Failed to delete currency")
            } finally {
                setIsDeleting(false)
            }
        }
    }

    return (
        <TableRow className="group">
            <TableCell className="font-medium pl-4 text-sm text-neutral-600">
                <span>{currency.code}</span>
            </TableCell>
            <TableCell className="text-sm text-neutral-600">
                {currency.name}
            </TableCell>
            <TableCell className="font-mono tracking-tight pl-5 text-sm text-neutral-700">
                {currency.symbol}
            </TableCell>
            <TableCell className="font-mono tracking-tight text-sm w-[100px] text-neutral-700">
                {currency.rate.toFixed(4)}
            </TableCell>
            <TableCell className="text-right pr-4">
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={handleDelete}
                    disabled={isDeleting}
                >
                    <IconTrashFilled className="h-3.5 w-3.5" />
                </Button>
            </TableCell>
        </TableRow>
    )
}

// Currencies table component
function CurrenciesTable({
    data,
    onDelete,
}: {
    data: CurrencyDB[]
    onDelete: (id: string) => Promise<void>
}) {
    return (
        <Table>
            <TableHeader>
                <TableRow className="bg-neutral-100">
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium pl-4">CODE</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">NAME</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">SYMBOL</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">RATE</TableHead>
                    <TableHead className="text-right text-xs uppercase tracking-wide text-muted-foreground font-medium pr-4">ACTIONS</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {data.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            No currencies yet. Click "Add Currency" to create one.
                        </TableCell>
                    </TableRow>
                ) : (
                    data.map((currency) => (
                        <CurrencyRow
                            key={currency.id}
                            currency={currency}
                            onDelete={onDelete}
                        />
                    ))
                )}
            </TableBody>
        </Table>
    )
}

export function CurrenciesSection() {
    const [currencies, setCurrencies] = useState<CurrencyDB[]>([])
    const [defaultCurrency, setDefaultCurrency] = useState<string>("")
    const [isLoading, setIsLoading] = useState(true)
    const [isSettingDefault, setIsSettingDefault] = useState(false)

    const loadCurrencies = async () => {
        try {
            setIsLoading(true)
            const [currenciesData, defaultData] = await Promise.all([
                fetchCurrenciesAction(),
                fetchDefaultCurrencyAction(),
            ])
            setCurrencies(currenciesData || [])
            setDefaultCurrency(defaultData || "")
        } catch (error) {
            console.error("Error fetching currencies:", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadCurrencies()
    }, [])

    const handleSuccess = () => {
        loadCurrencies()
    }

    const handleDelete = async (id: string) => {
        try {
            await deleteCurrencyAction(id)
            loadCurrencies()
        } catch (error) {
            console.error("Error deleting currency:", error)
            throw error
        }
    }

    const handleDefaultChange = async (code: string) => {
        try {
            setIsSettingDefault(true)
            await setDefaultCurrencyAction(code)
            setDefaultCurrency(code)
        } catch (error) {
            console.error("Error setting default currency:", error)
        } finally {
            setIsSettingDefault(false)
        }
    }

    return (
        <section className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <h2 className="font-medium tracking-tight text-neutral-400">Currencies</h2>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                    {/* Default Currency Selector */}
                    <div className="flex items-center gap-1.5 border px-2 py-1 rounded-sm bg-neutral-100 h-8 w-full sm:w-auto justify-between sm:justify-start">
                        <span className="text-neutral-500 font-medium tracking-tight text-sm leading-none whitespace-nowrap">Default Currency :</span>
                        <Select
                            value={defaultCurrency}
                            onValueChange={handleDefaultChange}
                            disabled={isSettingDefault || currencies.length === 0}
                        >
                            <SelectTrigger size="sm" className="w-fit bg-transparent text-xs font-semibold tracking-tight rounded-sm border-none shadow-none h-auto focus-visible:ring-0 focus-visible:border-transparent p-0 gap-1">
                                <SelectValue placeholder="Select default" />
                            </SelectTrigger>
                            <SelectContent className="h-44 overflow-y-auto">
                                {currencies.map((currency) => (
                                    <SelectItem key={currency.id} value={currency.code} className="text-xs font-semibold tracking-tight">
                                        {currency.code} - {currency.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <AddCurrencyDialog onSuccess={handleSuccess} />
                </div>
            </div>

            {isLoading ? (
                <div className="p-8 text-center text-neutral-500 animate-pulse text-sm tracking-tight">
                    Loading currencies...
                </div>
            ) : (
                <Card className="p-0 overflow-hidden rounded-lg border-none bg-white">
                    <div className="overflow-x-auto">
                        <CurrenciesTable
                            data={currencies}
                            onDelete={handleDelete}
                        />
                    </div>
                </Card>
            )}
        </section>
    )
}
