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
    addSalarySchema,
    AddSalaryFormValues,
} from "@/schema/salarySchema"
import { addSalaryAction } from "@/actions/salary.actions"
import { fetchAccountsAction } from "@/actions/real-income.actions"
import { fetchCurrenciesAction } from "@/actions/currency.actions"
import { CurrencyDB } from "@/types/currency"



const statuses = [
    { value: "pending", label: "Pending" },
    { value: "paid", label: "Paid" },
]

type Account = {
    id: string
    name: string
}

interface AddSalaryDialogProps {
    children?: React.ReactNode
    onSuccess?: () => void
}

export function AddSalaryDialog({ children, onSuccess }: AddSalaryDialogProps) {
    const [open, setOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [accounts, setAccounts] = useState<Account[]>([])
    const [currencies, setCurrencies] = useState<CurrencyDB[]>([])

    const form = useForm<AddSalaryFormValues>({
        resolver: zodResolver(addSalarySchema) as any,
        defaultValues: {
            employeeName: "",
            amount: 0,
            currency: "",
            salaryMonth: undefined as unknown as Date,
            paymentDate: undefined,
            status: "pending",
            accountId: undefined,
        },
    })

    useEffect(() => {
        const loadData = async () => {
            try {
                const [accountsData, currenciesData] = await Promise.all([
                    fetchAccountsAction(),
                    fetchCurrenciesAction(),
                ])
                setAccounts(accountsData || [])
                setCurrencies(currenciesData || [])
                // Set default currency if available
                if (currenciesData && currenciesData.length > 0) {
                    form.setValue("currency", currenciesData[0].code)
                }
            } catch (error) {
                console.error("Error fetching data:", error)
            }
        }
        if (open) {
            loadData()
        }
    }, [open, form])

    const handleSubmit = async (values: AddSalaryFormValues) => {
        try {
            setIsSubmitting(true)

            await addSalaryAction({
                employeeName: values.employeeName,
                amount: values.amount,
                currency: values.currency,
                salaryMonth: format(values.salaryMonth, "yyyy-MM"),
                paymentDate: values.paymentDate ? format(values.paymentDate, "yyyy-MM-dd") : undefined,
                status: values.status,
                accountId: values.accountId,
            })

            form.reset()
            setOpen(false)
            onSuccess?.()
        } catch (error) {
            console.error("Error submitting salary:", error)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children || (
                    <Button
                        size="sm"
                        className="
                                flex items-center justify-center gap-2 py-2 font-sans text-xs font-semibold text-emerald-100 hover:text-white tracking-tight rounded-md bg-gradient-to-b from-emerald-600 to-emerald-700 shadow-[inset_0_4px_6px_rgba(255,255,255,0.4),inset_0_-4px_6px_rgba(255,255,255,0.2),inset_0_0_0_1px_rgba(255,255,255,0.1)]
                            "
                    >
                        <Plus className="h-4 w-4" />
                        Add Salary
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        Add Salary Record
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                    {/* Employee Name */}
                    <Controller
                        name="employeeName"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                    Employee Name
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
                                        step="0.01"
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

                    {/* Month */}
                    <Controller
                        name="salaryMonth"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                    Month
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
                                                format(field.value, "MMMM, yyyy")
                                            ) : (
                                                <span>Select month</span>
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

                    {/* Payment Date */}
                    <Controller
                        name="paymentDate"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                    Payment Date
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

                    {/* Status */}
                    <Controller
                        name="status"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                    Status
                                </FieldLabel>
                                <Select
                                    value={field.value}
                                    onValueChange={field.onChange}
                                >
                                    <SelectTrigger className="w-full bg-muted/50 border-muted">
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {statuses.map((status) => (
                                            <SelectItem key={status.value} value={status.value}>
                                                {status.label}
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

                    {/* Account (Optional) */}
                    <Controller
                        name="accountId"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                    Account (Optional)
                                </FieldLabel>
                                <Select
                                    value={field.value || ""}
                                    onValueChange={(value) => field.onChange(value || undefined)}
                                >
                                    <SelectTrigger className="w-full bg-muted/50 border-muted">
                                        <SelectValue placeholder="Select account" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {accounts.map((account) => (
                                            <SelectItem key={account.id} value={account.id}>
                                                {account.name}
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
                        {isSubmitting ? "Adding..." : "Add Salary Record"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
