"use client"

import { useState, useEffect } from "react"
import { Controller, useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { CalendarIcon, Plus, Trash2 } from "lucide-react"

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
    addPipelineSchema,
    AddPipelineFormValues,
} from "@/schema/pipelineSchema"
import { addPipelineAction } from "@/actions/pipeline.actions"
import { AddPipelineInput } from "@/types/pipeline"
import { fetchCurrenciesAction } from "@/actions/currency.actions"
import { CurrencyDB } from "@/types/currency"
import { IconTrashFilled } from "@tabler/icons-react"

interface AddPipelineDialogProps {
    children?: React.ReactNode
    onSuccess?: () => void
}

export function AddPipelineDialog({ children, onSuccess }: AddPipelineDialogProps) {
    const [open, setOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [currencies, setCurrencies] = useState<CurrencyDB[]>([])

    // Load currencies when dialog opens
    useEffect(() => {
        const loadCurrencies = async () => {
            try {
                const data = await fetchCurrenciesAction()
                if (data && data.length > 0) {
                    setCurrencies(data)
                    // Only set default if it's currently at the initial default
                    if (form.getValues("currency") === "USD" && !data.some(c => c.code === "USD")) {
                        form.setValue("currency", data[0].code)
                    }
                }
            } catch (error) {
                console.error("Error fetching currencies:", error)
            }
        }

        if (open) {
            loadCurrencies()
        }
    }, [open])

    const form = useForm<AddPipelineFormValues>({
        resolver: zodResolver(addPipelineSchema) as any,
        defaultValues: {
            projectName: "",
            clientName: "",
            totalAmount: 0,
            currency: "USD",
            description: "",
            expectedDate: undefined as unknown as Date,
            milestones: [],
        },
    })

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "milestones",
    })

    const handleSubmit = async (values: AddPipelineFormValues) => {
        try {
            setIsSubmitting(true)

            // Convert form values to AddPipelineInput format (dates to strings)
            const payload: AddPipelineInput = {
                projectName: values.projectName,
                clientName: values.clientName,
                totalAmount: values.totalAmount,
                currency: values.currency,
                description: values.description || "",
                expectedDate: values.expectedDate ? format(values.expectedDate, "yyyy-MM-dd") : new Date().toISOString().split('T')[0],
                milestones: values.milestones?.filter(m => m.name).map((m) => ({
                    name: m.name,
                    amount: m.amount,
                    date: m.date ? format(m.date, "yyyy-MM-dd") : new Date().toISOString().split('T')[0],
                })),
            }

            // Call the server action to save to database
            await addPipelineAction(payload)

            form.reset()
            setOpen(false)
            onSuccess?.()
        } catch (error) {
            console.error("Error submitting pipeline:", error)
        } finally {
            setIsSubmitting(false)
        }
    }

    const addMilestone = () => {
        append({ name: "", amount: 0, date: new Date() })
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild className="ml-auto">
                {children || (
                    <Button
                        size="sm"
                        className="
                                flex items-center justify-center gap-2 py-2 font-sans text-xs font-semibold text-emerald-100 hover:text-white tracking-tight rounded-md bg-gradient-to-b from-emerald-600 to-emerald-700 shadow-[inset_0_4px_6px_rgba(255,255,255,0.4),inset_0_-4px_6px_rgba(255,255,255,0.2),inset_0_0_0_1px_rgba(255,255,255,0.1)]
                            "
                    >
                        <Plus className="h-4 w-4" />
                        Add Pipeline Project
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold tracking-tight">
                        Add Pipeline Project
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                    {/* Project Name */}
                    <Controller
                        name="projectName"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                    Project Name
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

                    {/* Client Name */}
                    <Controller
                        name="clientName"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                    Client Name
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

                    {/* Total Amount & Currency */}
                    <div className="grid grid-cols-2 gap-4">
                        <Controller
                            name="totalAmount"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                        Total Amount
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

                    {/* Description */}
                    <Controller
                        name="description"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                    Description
                                </FieldLabel>
                                <textarea
                                    {...field}
                                    className="flex min-h-[80px] w-full rounded-md border border-muted bg-muted/50 px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder=""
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
                                <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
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

                    {/* Milestones Section */}
                    <div className="space-y-3">
                        <h3 className="text-base font-semibold tracking-tight text-neutral-700">Add Milestones</h3>

                        {/* Milestone rows */}
                        {fields.map((milestone, index) => (
                            <div key={milestone.id} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-end">
                                <Controller
                                    name={`milestones.${index}.name`}
                                    control={form.control}
                                    render={({ field }) => (
                                        <Input
                                            {...field}
                                            className="bg-muted/50 border-muted"
                                            placeholder="Milestone name"
                                        />
                                    )}
                                />
                                <Controller
                                    name={`milestones.${index}.amount`}
                                    control={form.control}
                                    render={({ field }) => (
                                        <Input
                                            {...field}
                                            type="number"
                                            className="bg-muted/50 border-muted"
                                            placeholder="Amount"
                                        />
                                    )}
                                />
                                <Controller
                                    name={`milestones.${index}.date`}
                                    control={form.control}
                                    render={({ field }) => (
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
                                    )}
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive hover:text-destructive"
                                    onClick={() => remove(index)}
                                >
                                    <IconTrashFilled className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}

                        {/* Add Milestone Button */}
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full border-dashed text-neutral-500"
                            onClick={addMilestone}
                        >
                            <Plus className="h-4 w-4" />
                            Add Milestone
                        </Button>
                    </div>

                    {/* Submit Button */}
                    <Button
                        type="submit"
                        className="w-full bg-emerald-800 hover:bg-emerald-900 text-white"
                    >
                        Add Pipeline Project
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
