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
import {
    editPipelineSchema,
    EditPipelineFormValues,
} from "@/schema/pipelineSchema"
import { updatePipelineAction } from "@/actions/pipeline.actions"
import { PipelineProjectDB, AddPipelineInput } from "@/types/pipeline"
import { fetchCurrenciesAction } from "@/actions/currency.actions"
import { CurrencyDB } from "@/types/currency"

interface EditPipelineDialogProps {
    project: PipelineProjectDB
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: () => void
}

export function EditPipelineDialog({
    project,
    open,
    onOpenChange,
    onSuccess
}: EditPipelineDialogProps) {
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

    // Parse date string to Date object
    const parseDate = (dateStr: string): Date => {
        if (!dateStr) return new Date()
        try {
            return parse(dateStr, "yyyy-MM-dd", new Date())
        } catch {
            return new Date()
        }
    }

    const form = useForm<EditPipelineFormValues>({
        resolver: zodResolver(editPipelineSchema) as any,
        defaultValues: {
            projectName: project.project_name,
            clientName: project.client_name,
            totalAmount: project.total_amount,
            currency: project.currency,
            description: project.description || "",
            expectedDate: parseDate(project.expected_date),
        },
    })

    // Reset form when project changes
    useEffect(() => {
        form.reset({
            projectName: project.project_name,
            clientName: project.client_name,
            totalAmount: project.total_amount,
            currency: project.currency,
            description: project.description || "",
            expectedDate: parseDate(project.expected_date),
        })
    }, [project, form])

    const handleSubmit = async (values: EditPipelineFormValues) => {
        try {
            setIsSubmitting(true)

            // Convert form values to update payload
            const payload: Partial<AddPipelineInput> = {
                projectName: values.projectName,
                clientName: values.clientName,
                totalAmount: values.totalAmount,
                currency: values.currency,
                description: values.description || "",
                expectedDate: values.expectedDate ? format(values.expectedDate, "yyyy-MM-dd") : "",
            }

            // Call the server action to update
            await updatePipelineAction(project.id, payload)

            onOpenChange(false)
            onSuccess?.()
        } catch (error) {
            console.error("Error updating pipeline:", error)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        Edit Pipeline Project
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                    {/* Project Name */}
                    <Controller
                        name="projectName"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-sm font-medium">
                                    Project Name
                                </FieldLabel>
                                <Input
                                    {...field}
                                    className="bg-muted/50 border-muted"
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    {/* Client Name */}
                    <Controller
                        name="clientName"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-sm font-medium">
                                    Client Name
                                </FieldLabel>
                                <Input
                                    {...field}
                                    className="bg-muted/50 border-muted"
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
                            name="totalAmount"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel className="text-sm font-medium">
                                        Amount
                                    </FieldLabel>
                                    <Input
                                        {...field}
                                        type="number"
                                        className="bg-muted/50 border-muted"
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
                                    <FieldLabel className="text-sm font-medium">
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

                    {/* Description */}
                    <Controller
                        name="description"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-sm font-medium">
                                    Description
                                </FieldLabel>
                                <textarea
                                    {...field}
                                    className="flex min-h-[80px] w-full rounded-md border border-muted bg-muted/50 px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    {/* Expected Date */}
                    <Controller
                        name="expectedDate"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-sm font-medium">
                                    Expected Date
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
