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

import { addAcceptedIncomeAction, fetchEligibleForAcceptanceAction } from "@/actions/accepted.actions"
import { addAcceptedIncomeSchema, AddAcceptedIncomeFormValues } from "@/schema/acceptedSchema"
import { Milestone, ProjectWithMilestones, AddAcceptedIncomeDialogProps } from "@/types/accepted"
import { fetchCurrenciesAction } from "@/actions/currency.actions"
import { CurrencyDB } from "@/types/currency"

// Helper to normalize milestones (handles array or single object)
function normalizeMilestones(data: Milestone[] | Milestone | null | undefined): Milestone[] {
    if (!data) return []
    if (Array.isArray(data)) return data
    return [data]
}

export function AddAcceptedIncomeDialog({ children, onSuccess }: AddAcceptedIncomeDialogProps) {
    const [open, setOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [projects, setProjects] = useState<ProjectWithMilestones[]>([])
    const [currencies, setCurrencies] = useState<CurrencyDB[]>([])
    const [selectedProject, setSelectedProject] = useState<ProjectWithMilestones | null>(null)

    const form = useForm<AddAcceptedIncomeFormValues>({
        resolver: zodResolver(addAcceptedIncomeSchema) as any,
        defaultValues: {
            projectId: "",
            milestoneId: "",
            invoiceNumber: "",
            amount: 0,
            currency: "USD",
            dueDate: undefined as unknown as Date,
        },
    })

    // Load projects when dialog opens
    useEffect(() => {
        if (open) {
            loadProjects()
        }
    }, [open])

    // Reset form when dialog closes
    useEffect(() => {
        if (!open) {
            form.reset()
            setSelectedProject(null)
        }
    }, [open, form])

    const loadProjects = async () => {
        try {
            setIsLoading(true)
            const [projectsData, currenciesData] = await Promise.all([
                fetchEligibleForAcceptanceAction(),
                fetchCurrenciesAction(),
            ])
            setProjects((projectsData.projects || []) as ProjectWithMilestones[])
            setCurrencies(currenciesData)

            // Set default currency if currently default is not in available currencies
            if (form.getValues("currency") === "USD" && currenciesData.length > 0 && !currenciesData.some(c => c.code === "USD")) {
                form.setValue("currency", currenciesData[0].code)
            }
        } catch (error) {
            console.error("Error loading projects/currencies:", error)
        } finally {
            setIsLoading(false)
        }
    }

    // Handle project selection
    const handleProjectChange = (projectId: string) => {
        form.setValue("projectId", projectId)
        form.setValue("milestoneId", "") // Reset milestone selection

        const project = projects.find(p => p.id === projectId)
        setSelectedProject(project || null)

        if (project) {
            // Set default currency from project
            form.setValue("currency", project.currency)

            // Get normalized milestones
            const milestones = normalizeMilestones(project.pipeline_milestones)

            // If no milestones, set amount to project total
            if (milestones.length === 0) {
                form.setValue("amount", project.total_amount)
            }
        }
    }

    // Handle milestone selection
    const handleMilestoneChange = (milestoneId: string) => {
        form.setValue("milestoneId", milestoneId)

        if (!selectedProject) return

        if (milestoneId === "full_project") {
            // Full project selection - use total amount
            form.setValue("amount", selectedProject.total_amount)
        } else {
            // Individual milestone - find and use its amount
            const milestones = normalizeMilestones(selectedProject.pipeline_milestones)
            const milestone = milestones.find(m => m.id === milestoneId)
            if (milestone) {
                form.setValue("amount", milestone.amount)
            }
        }
    }

    // Get pipeline milestones for selected project (only those with status = 'pipeline')
    const getAvailableMilestones = (): Milestone[] => {
        if (!selectedProject) return []
        const milestones = normalizeMilestones(selectedProject.pipeline_milestones)
        return milestones.filter(m => m.status === "pipeline")
    }

    // Check if Full Project option should be available
    // Full Project is only available if:
    // 1. Project has no milestones, OR
    // 2. Project has milestones but NONE have been accepted yet (all are still 'pipeline')
    const canAcceptFullProject = (): boolean => {
        if (!selectedProject) return false
        const milestones = normalizeMilestones(selectedProject.pipeline_milestones)

        // No milestones = can accept full project
        if (milestones.length === 0) return true

        // Check if all milestones are still in pipeline status
        // If any milestone is already accepted, cannot do full project
        const allMilestonesInPipeline = milestones.every(m => m.status === "pipeline")
        // Also check if project itself is already partially accepted
        const hasAcceptedMilestones = milestones.some(m => m.status === "accepted")

        return allMilestonesInPipeline && !hasAcceptedMilestones
    }

    const handleSubmit = async (values: AddAcceptedIncomeFormValues) => {
        try {
            setIsSubmitting(true)

            // Determine the milestoneId to submit
            let milestoneIdToSubmit: string | undefined = undefined

            if (values.milestoneId && values.milestoneId !== "full_project" && values.milestoneId !== "") {
                // User explicitly selected a milestone
                milestoneIdToSubmit = values.milestoneId
            }
            // If milestoneId is "full_project", "", or undefined, submit as whole project (milestoneId = undefined)

            const payload = {
                projectId: values.projectId,
                milestoneId: milestoneIdToSubmit,
                invoiceNumber: values.invoiceNumber,
                amount: values.amount,
                currency: values.currency,
                dueDate: format(values.dueDate, "yyyy-MM-dd"),
            }

            await addAcceptedIncomeAction(payload)

            form.reset()
            setOpen(false)
            onSuccess?.()
        } catch (error) {
            console.error("Error submitting accepted income:", error)
        } finally {
            setIsSubmitting(false)
        }
    }

    // Check if selected project has milestones that can be accepted
    const projectHasMilestones = selectedProject && getAvailableMilestones().length > 0
    const showFullProjectOption = canAcceptFullProject()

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
                        Add Accepted Income
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[400px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        Add Accepted Income
                    </DialogTitle>
                </DialogHeader>

                {isLoading ? (
                    <div className="py-8 text-center text-muted-foreground">
                        Loading projects...
                    </div>
                ) : projects.length === 0 ? (
                    <div className="py-8 text-center text-muted-foreground">
                        No pipeline projects available for acceptance.
                        Create a pipeline project first.
                    </div>
                ) : (
                    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                        {/* Select Project */}
                        <Controller
                            name="projectId"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                        Select Project
                                    </FieldLabel>
                                    <Select
                                        value={field.value}
                                        onValueChange={handleProjectChange}
                                    >
                                        <SelectTrigger className="w-full bg-muted/50 border-muted">
                                            <SelectValue placeholder="Select a project" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {projects.map((project) => (
                                                <SelectItem
                                                    key={project.id}
                                                    value={project.id}
                                                >
                                                    {project.project_name} - {project.client_name}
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

                        {/* Select Milestone - Only shown if project has milestones */}
                        {projectHasMilestones && (
                            <Controller
                                name="milestoneId"
                                control={form.control}
                                render={({ field }) => (
                                    <Field>
                                        <FieldLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                            {showFullProjectOption ? "Select Milestone (Optional)" : "Select Milestone"}
                                        </FieldLabel>
                                        <Select
                                            value={field.value}
                                            onValueChange={handleMilestoneChange}
                                        >
                                            <SelectTrigger className="w-full bg-muted/50 border-muted">
                                                <SelectValue placeholder={showFullProjectOption ? "Full Project" : "Select a milestone"} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {showFullProjectOption && (
                                                    <SelectItem value="full_project">
                                                        Full Project
                                                    </SelectItem>
                                                )}
                                                {getAvailableMilestones().map((milestone) => (
                                                    <SelectItem
                                                        key={milestone.id}
                                                        value={milestone.id}
                                                    >
                                                        {milestone.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                )}
                            />
                        )}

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
                            {isSubmitting ? "Adding..." : "Add to Accepted"}
                        </Button>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    )
}
