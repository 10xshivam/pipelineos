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
import { milestoneSchema, MilestoneFormValues } from "@/schema/pipelineSchema"
import { updateMilestoneAction } from "@/actions/milestone.actions"
import { MilestoneDB } from "@/types/milestone"

interface EditMilestoneDialogProps {
    milestone: MilestoneDB
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: () => void
}

export function EditMilestoneDialog({
    milestone,
    open,
    onOpenChange,
    onSuccess,
}: EditMilestoneDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Parse date string to Date object
    const parseDate = (dateStr: string): Date => {
        if (!dateStr) return new Date()
        try {
            return parse(dateStr, "yyyy-MM-dd", new Date())
        } catch {
            return new Date()
        }
    }

    const form = useForm<MilestoneFormValues>({
        resolver: zodResolver(milestoneSchema) as any,
        defaultValues: {
            name: milestone.name,
            amount: milestone.amount,
            date: parseDate(milestone.date),
        },
    })

    // Reset form when milestone changes
    useEffect(() => {
        form.reset({
            name: milestone.name,
            amount: milestone.amount,
            date: parseDate(milestone.date),
        })
    }, [milestone, form])

    const handleSubmit = async (values: MilestoneFormValues) => {
        try {
            setIsSubmitting(true)

            // Call the server action to update
            await updateMilestoneAction(milestone.id, {
                name: values.name,
                amount: values.amount,
                date: values.date ? format(values.date, "yyyy-MM-dd") : "",
            })

            onOpenChange(false)
            onSuccess?.()
        } catch (error) {
            console.error("Error updating milestone:", error)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        Edit Milestone
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                    {/* Milestone Name */}
                    <Controller
                        name="name"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-sm font-medium">
                                    Milestone Name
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

                    {/* Amount */}
                    <Controller
                        name="amount"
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

                    {/* Due Date */}
                    <Controller
                        name="date"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel className="text-sm font-medium">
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
                        {isSubmitting ? "Updating..." : "Update Milestone"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
