"use client"

import { useState } from "react"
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
    addCurrencySchema,
    AddCurrencyFormValues,
} from "@/schema/currencySchema"
import { addCurrencyAction } from "@/actions/currency.actions"

interface AddCurrencyDialogProps {
    children?: React.ReactNode
    onSuccess?: () => void
}

export function AddCurrencyDialog({ children, onSuccess }: AddCurrencyDialogProps) {
    const [open, setOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const form = useForm<AddCurrencyFormValues>({
        resolver: zodResolver(addCurrencySchema) as any,
        defaultValues: {
            code: "",
            name: "",
            symbol: "",
            rate: 1,
        },
    })

    const handleSubmit = async (values: AddCurrencyFormValues) => {
        try {
            setIsSubmitting(true)

            await addCurrencyAction({
                code: values.code.toUpperCase(),
                name: values.name,
                symbol: values.symbol,
                rate: values.rate,
            })

            form.reset()
            setOpen(false)
            onSuccess?.()
        } catch (error) {
            console.error("Error adding currency:", error)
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
                        Add Currency
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[400px] rounded-lg">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold tracking-tight text-neutral-800">
                        Add Currency
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                    {/* Currency Code */}
                    <Controller
                        name="code"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid} className="gap-1.5">
                                <FieldLabel className="text-[10px] font-medium text-neutral-600 uppercase tracking-wide">
                                    Currency Code
                                </FieldLabel>
                                <Input
                                    {...field}
                                    className="border-muted shadow-none rounded-md bg-neutral-100"
                                    placeholder="e.g. USD, EUR"
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    {/* Currency Name */}
                    <Controller
                        name="name"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid} className="gap-1.5">
                                <FieldLabel className="text-[10px] font-medium text-neutral-500 uppercase">
                                    Currency Name
                                </FieldLabel>
                                <Input
                                    {...field}
                                    className="bg-muted/50 border-muted"
                                    placeholder="e.g. US Dollar"
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    {/* Symbol */}
                    <Controller
                        name="symbol"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid} className="gap-1.5">
                                <FieldLabel className="text-[10px] font-medium text-neutral-500 uppercase">
                                    Symbol
                                </FieldLabel>
                                <Input
                                    {...field}
                                    className="bg-muted/50 border-muted"
                                    placeholder="e.g. $, €"
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    {/* Rate */}
                    <Controller
                        name="rate"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid} className="gap-1.5">
                                <FieldLabel className="text-[10px] font-medium text-neutral-500 uppercase">
                                    Rate (relative to base currency)
                                </FieldLabel>
                                <Input
                                    {...field}
                                    type="number"
                                    step="0.0001"
                                    className="bg-muted/50 border-muted"
                                    placeholder="e.g. 1.00"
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
                        className="w-full bg-emerald-800 hover:bg-emerald-900 text-white "
                    >
                        {isSubmitting ? "Adding..." : "Add Currency"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
