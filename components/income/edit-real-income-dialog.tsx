"use client"

import { useState, useEffect } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { format, parse } from "date-fns"
import { CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Field,
    FieldError,
    FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

import { updateRealIncomeAction, fetchAccountsAction } from "@/actions/real-income.actions"
import { editRealIncomeSchema, EditRealIncomeFormValues } from "@/schema/realIncomeSchema"
import { Account } from "@/types/real-income"
import { fetchCurrenciesAction } from "@/actions/currency.actions"
import { CurrencyDB } from "@/types/currency"

// Props for the edit dialog
export interface EditRealIncomeDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    income: {
        id: string
        amount: number
        currency: string
        receivedDate: string
        paymentMethod: string | null
        accountId?: string
    } | null
    onSuccess?: () => void
}

export function EditRealIncomeDialog({
    open,
    onOpenChange,
    income,
    onSuccess
}: EditRealIncomeDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [accounts, setAccounts] = useState<Account[]>([])
    const [currencies, setCurrencies] = useState<CurrencyDB[]>([])

    const form = useForm<EditRealIncomeFormValues>({
        resolver: zodResolver(editRealIncomeSchema) as any,
        defaultValues: {
            accountId: "",
            amount: 0,
            currency: "USD",
            receivedDate: undefined as unknown as Date,
            paymentMethod: "",
        },
    })

    // Load accounts when dialog opens
    useEffect(() => {
        if (open) {
            loadAccounts()
        }
    }, [open])

    // Reset form with income data when dialog opens
    useEffect(() => {
        if (open && income) {
            form.reset({
                accountId: income.accountId || "",
                amount: income.amount,
                currency: income.currency,
                receivedDate: income.receivedDate
                    ? parse(income.receivedDate, "yyyy-MM-dd", new Date())
                    : undefined as unknown as Date,
                paymentMethod: income.paymentMethod || "",
            })
        }
    }, [open, income, form])

    const loadAccounts = async () => {
        try {
            setIsLoading(true)
            const [accountsData, currenciesData] = await Promise.all([
                fetchAccountsAction(),
                fetchCurrenciesAction(),
            ])
            setAccounts(accountsData as Account[])
            setCurrencies(currenciesData)
        } catch (error) {
            console.error("Error loading accounts/currencies:", error)
        } finally {
            setIsLoading(false)
        }
    }

    const handleSubmit = async (values: EditRealIncomeFormValues) => {
        if (!income) return

        try {
            setIsSubmitting(true)

            const payload = {
                id: income.id,
                accountId: values.accountId,
                amount: values.amount,
                currency: values.currency,
                receivedDate: format(values.receivedDate, "yyyy-MM-dd"),
                paymentMethod: values.paymentMethod || undefined,
            }

            await updateRealIncomeAction(payload)

            onOpenChange(false)
            onSuccess?.()
        } catch (error) {
            console.error("Error updating real income:", error)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        Edit Real Income
                    </DialogTitle>
                </DialogHeader>

                {isLoading ? (
                    <div className="py-8 text-center text-muted-foreground">
                        Loading...
                    </div>
                ) : (
                    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                        {/* Amount & Currency */}
                        <div className="grid grid-cols-2 gap-4">
                            <Controller
                                name="amount"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                            Amount
                                        </FieldLabel>
                                        <Input
                                            {...field}
                                            type="number"
                                            className="bg-muted/50 border-muted"
                                            placeholder=""
                                        />
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="currency"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                            Currency
                                        </FieldLabel>
                                        <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                        >
                                            <SelectTrigger className="w-full bg-muted/50 border-muted">
                                                <SelectValue placeholder="Select currency" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {currencies.map((currency) => (
                                                    <SelectItem key={currency.id} value={currency.code}>
                                                        {currency.code}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </Field>
                                )}
                            />
                        </div>

                        {/* Received Date */}
                        <Controller
                            name="receivedDate"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                        Received Date
                                    </FieldLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className={cn(
                                                    "w-full justify-start text-left font-normal bg-muted/50 border-muted",
                                                    !field.value && "text-muted-foreground"
                                                )}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {field.value ? (
                                                    format(field.value, "dd-MM-yyyy")
                                                ) : (
                                                    <span>dd-mm-yyyy</span>
                                                )}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={field.value}
                                                onSelect={field.onChange}
                                                initialFocus
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    {fieldState.invalid && (
                                        <FieldError errors={[fieldState.error]} />
                                    )}
                                </Field>
                            )}
                        />

                        {/* Payment Method */}
                        <Controller
                            name="paymentMethod"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                        Payment Method
                                    </FieldLabel>
                                    <Input
                                        {...field}
                                        className="bg-muted/50 border-muted"
                                        placeholder="e.g. Bank Transfer, Credit Card"
                                    />
                                    {fieldState.invalid && (
                                        <FieldError errors={[fieldState.error]} />
                                    )}
                                </Field>
                            )}
                        />

                        {/* Account Selection */}
                        <Controller
                            name="accountId"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                        Account
                                    </FieldLabel>
                                    <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                    >
                                        <SelectTrigger className="w-full bg-muted/50 border-muted">
                                            <SelectValue placeholder="Select account" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {accounts.map((account) => (
                                                <SelectItem key={account.id} value={account.id}>
                                                    {account.name} ({account.currency})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {fieldState.invalid && (
                                        <FieldError errors={[fieldState.error]} />
                                    )}
                                </Field>
                            )}
                        />

                        {/* Submit Button */}
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-emerald-800 hover:bg-emerald-900 text-white"
                        >
                            {isSubmitting ? "Updating..." : "Update"}
                        </Button>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    )
}
