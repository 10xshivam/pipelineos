"use client"

import { useState, useEffect } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { CalendarIcon, Plus } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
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

import {
    addRealIncomeAction,
    fetchUnpaidInvoicesAction,
    fetchAccountsAction
} from "@/actions/real-income.actions"
import { addRealIncomeSchema, AddRealIncomeFormValues } from "@/schema/realIncomeSchema"
import { UnpaidAcceptedInvoice, Account } from "@/types/real-income"
import { fetchCurrenciesAction } from "@/actions/currency.actions"
import { CurrencyDB } from "@/types/currency"

interface AddRealIncomeDialogProps {
    children?: React.ReactNode
    onSuccess?: () => void
}

export function AddRealIncomeDialog({ children, onSuccess }: AddRealIncomeDialogProps) {
    const [open, setOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [invoices, setInvoices] = useState<UnpaidAcceptedInvoice[]>([])
    const [accounts, setAccounts] = useState<Account[]>([])
    const [currencies, setCurrencies] = useState<CurrencyDB[]>([])
    const [selectedInvoice, setSelectedInvoice] = useState<UnpaidAcceptedInvoice | null>(null)

    const form = useForm<AddRealIncomeFormValues>({
        resolver: zodResolver(addRealIncomeSchema) as any,
        defaultValues: {
            acceptedIncomeId: "",
            accountId: "",
            amount: 0,
            currency: "USD",
            receivedDate: undefined as unknown as Date,
            paymentMethod: "",
        },
    })

    // Load invoices and accounts when dialog opens
    useEffect(() => {
        if (open) {
            loadData()
        }
    }, [open])

    // Reset form when dialog closes
    useEffect(() => {
        if (!open) {
            form.reset()
            setSelectedInvoice(null)
        }
    }, [open, form])

    const loadData = async () => {
        try {
            setIsLoading(true)
            const [invoicesData, accountsData, currenciesData] = await Promise.all([
                fetchUnpaidInvoicesAction(),
                fetchAccountsAction(),
                fetchCurrenciesAction(),
            ])
            setInvoices(invoicesData as UnpaidAcceptedInvoice[])
            setAccounts(accountsData as Account[])
            setCurrencies(currenciesData)

            // Set default currency if currently default is not in available currencies
            if (form.getValues("currency") === "USD" && currenciesData.length > 0 && !currenciesData.some(c => c.code === "USD")) {
                form.setValue("currency", currenciesData[0].code)
            }
        } catch (error) {
            console.error("Error loading data:", error)
        } finally {
            setIsLoading(false)
        }
    }

    // Handle invoice selection - auto-fill amount and currency
    const handleInvoiceChange = (invoiceId: string) => {
        form.setValue("acceptedIncomeId", invoiceId)

        const invoice = invoices.find(inv => inv.id === invoiceId)
        setSelectedInvoice(invoice || null)

        if (invoice) {
            form.setValue("amount", invoice.amount)
            form.setValue("currency", invoice.currency)
        }
    }

    const handleSubmit = async (values: AddRealIncomeFormValues) => {
        try {
            setIsSubmitting(true)

            const payload = {
                acceptedIncomeId: values.acceptedIncomeId,
                accountId: values.accountId,
                amount: values.amount,
                currency: values.currency,
                receivedDate: format(values.receivedDate, "yyyy-MM-dd"),
                paymentMethod: values.paymentMethod || undefined,
            }

            await addRealIncomeAction(payload)

            form.reset()
            setOpen(false)
            onSuccess?.()
        } catch (error) {
            console.error("Error submitting real income:", error)
        } finally {
            setIsSubmitting(false)
        }
    }

    // Format invoice display name
    const getInvoiceDisplayName = (invoice: UnpaidAcceptedInvoice) => {
        const milestoneInfo = invoice.milestone_name ? ` - ${invoice.milestone_name}` : ""
        return `${invoice.invoice_number} (${invoice.project_name}${milestoneInfo})`
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children || (
                    <Button
                        size="sm"
                        className="
                                flex items-center justify-center gap-2 py-2 font-sans text-xs font-semibold text-emerald-100 hover:text-white tracking-tight rounded-md bg-gradient-to-b from-emerald-600 to-emerald-700 shadow-[inset_0_4px_6px_rgba(255,255,255,0.4),inset_0_-4px_6px_rgba(255,255,255,0.2),inset_0_0_0_1px_rgba(255,255,255,0.1)] ml-auto
                            "
                    >
                        <Plus className="h-4 w-4" />
                        Add Real Income
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        Add Real Income
                    </DialogTitle>
                </DialogHeader>

                {isLoading ? (
                    <div className="py-8 text-center text-muted-foreground">
                        Loading data...
                    </div>
                ) : invoices.length === 0 ? (
                    <div className="py-8 text-center text-muted-foreground">
                        No unpaid invoices available.
                        Accept an income first before recording payment.
                    </div>
                ) : (
                    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                        {/* Link to Accepted Invoice */}
                        <Controller
                            name="acceptedIncomeId"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                        Link to Accepted Invoice
                                    </FieldLabel>
                                    <Select
                                        value={field.value}
                                        onValueChange={handleInvoiceChange}
                                    >
                                        <SelectTrigger className="w-full bg-muted/50 border-muted">
                                            <SelectValue placeholder="Select accepted invoice" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {invoices.map((invoice) => (
                                                <SelectItem
                                                    key={invoice.id}
                                                    value={invoice.id}
                                                >
                                                    {getInvoiceDisplayName(invoice)}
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

                        {/* Submit Button */}
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-emerald-800 hover:bg-emerald-900 text-white"
                        >
                            {isSubmitting ? "Adding..." : "Add Real Income"}
                        </Button>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    )
}
