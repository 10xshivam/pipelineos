"use client"

import { useState, useEffect } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    addAccountSchema,
    AddAccountFormValues,
} from "@/schema/accountSchema"
import { addAccountAction } from "@/actions/account.actions"
import { fetchCurrenciesAction } from "@/actions/currency.actions"
import { CurrencyDB } from "@/types/currency"

const accountTypes = [
    { value: "bank", label: "Bank Account" },
    { value: "cash", label: "Cash" },
    { value: "credit_card", label: "Credit Card" },
]

interface AddAccountDialogProps {
    children?: React.ReactNode
    onSuccess?: () => void
}

export function AddAccountDialog({ children, onSuccess }: AddAccountDialogProps) {
    const [open, setOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [currencies, setCurrencies] = useState<CurrencyDB[]>([])

    const form = useForm<AddAccountFormValues>({
        resolver: zodResolver(addAccountSchema) as any,
        defaultValues: {
            name: "",
            type: "bank",
            currency: "USD",
            initialBalance: 0,
        },
    })

    useEffect(() => {
        const loadCurrencies = async () => {
            try {
                const data = await fetchCurrenciesAction()
                setCurrencies(data || [])
            } catch (error) {
                console.error("Error fetching currencies:", error)
            }
        }
        if (open) {
            loadCurrencies()
        }
    }, [open])

    const handleSubmit = async (values: AddAccountFormValues) => {
        try {
            setIsSubmitting(true)

            await addAccountAction({
                name: values.name,
                type: values.type,
                currency: values.currency,
                initialBalance: values.initialBalance,
            })

            form.reset()
            setOpen(false)
            onSuccess?.()
        } catch (error) {
            console.error("Error adding account:", error)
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
                        <Plus className="" />
                        Add Account
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[400px] rounded-lg">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold tracking-tight text-neutral-800">
                        Add Account
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                    {/* Account Name */}
                    <Controller
                        name="name"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid} className="gap-1.5">
                                <FieldLabel className="text-[10px] font-medium text-neutral-600 uppercase tracking-wide">
                                    Account Name
                                </FieldLabel>
                                <Input
                                    {...field}
                                    className="bg-muted/50 border-muted"
                                    placeholder="e.g. Main Business Account"
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    {/* Account Type */}
                    <Controller
                        name="type"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid} className="gap-1.5">
                                <FieldLabel className="text-[10px] font-medium text-neutral-600 uppercase tracking-wide">
                                    Account Type
                                </FieldLabel>
                                <Select
                                    value={field.value}
                                    onValueChange={field.onChange}
                                >
                                    <SelectTrigger className="w-full bg-muted/50 border-muted">
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {accountTypes.map((type) => (
                                            <SelectItem key={type.value} value={type.value}>
                                                {type.label}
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

                    {/* Currency */}
                    <Controller
                        name="currency"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid} className="gap-1.5">
                                <FieldLabel className="text-[10px] font-medium text-neutral-600 uppercase tracking-wide">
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

                    {/* Initial Balance */}
                    <Controller
                        name="initialBalance"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid} className="gap-1.5">
                                <FieldLabel className="text-[10px] font-medium text-neutral-600 uppercase tracking-wide">
                                    Initial Balance
                                </FieldLabel>
                                <Input
                                    {...field}
                                    type="number"
                                    step="0.01"
                                    className="bg-muted/50 border-muted"
                                    placeholder="0"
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
                        {isSubmitting ? "Adding..." : "Add Account"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
