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

import { updateAcceptedIncomeAction } from "@/actions/accepted.actions"
import { editAcceptedIncomeSchema, EditAcceptedIncomeFormValues } from "@/schema/acceptedSchema"
import { fetchCurrenciesAction } from "@/actions/currency.actions"
import { CurrencyDB } from "@/types/currency"

// Props for the edit dialog
export interface EditAcceptedIncomeDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    income: {
        id: string
        invoiceNumber: string
        amount: number
        currency: string
        dueDate: string
    } | null
    onSuccess?: () => void
}

export function EditAcceptedIncomeDialog({
    open,
    onOpenChange,
    income,
    onSuccess
}: EditAcceptedIncomeDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [currencies, setCurrencies] = useState<CurrencyDB[]>([])

    // Load currencies when dialog opens
    useEffect(() => {
        const loadCurrencies = async () => {
            try {
                const data = await fetchCurrenciesAction()
                if (data) setCurrencies(data)
            } catch (error) {
                console.error("Error fetching currencies:", error)
            }
        }
        if (open) {
            loadCurrencies()
        }
    }, [open])

    const form = useForm<EditAcceptedIncomeFormValues>({
        resolver: zodResolver(editAcceptedIncomeSchema) as any,
        defaultValues: {
            invoiceNumber: "",
            amount: 0,
            currency: "USD",
            dueDate: undefined as unknown as Date,
        },
    })

    // Reset form with income data when dialog opens
    useEffect(() => {
        if (open && income) {
            form.reset({
                invoiceNumber: income.invoiceNumber,
                amount: income.amount,
                currency: income.currency,
                dueDate: income.dueDate
                    ? parse(income.dueDate, "yyyy-MM-dd", new Date())
                    : undefined as unknown as Date,
            })
        }
    }, [open, income, form])

    const handleSubmit = async (values: EditAcceptedIncomeFormValues) => {
        if (!income) return

        try {
            setIsSubmitting(true)

            const payload = {
                id: income.id,
                invoiceNumber: values.invoiceNumber,
                amount: values.amount,
                currency: values.currency,
                dueDate: format(values.dueDate, "yyyy-MM-dd"),
            }

            await updateAcceptedIncomeAction(payload)

            onOpenChange(false)
            onSuccess?.()
        } catch (error) {
            console.error("Error updating accepted income:", error)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        Edit Accepted Income
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                    {/* Invoice Number */}
                    <Controller
                        name="invoiceNumber"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                    Invoice Number
                                </FieldLabel>
                                <Input
                                    {...field}
                                    className="bg-muted/50 border-muted"
                                    placeholder=""
                                />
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

                    {/* Due Date */}
                    <Controller
                        name="dueDate"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                    Due Date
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

                    {/* Submit Button */}
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-emerald-800 hover:bg-emerald-900 text-white"
                    >
                        {isSubmitting ? "Updating..." : "Update"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
