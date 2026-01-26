"use client"

import { useState, useEffect } from "react"
import { ChevronDown, ChevronRight, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card } from "@/components/ui/card"
import { IconTrashFilled } from "@tabler/icons-react"

import { AddAcceptedIncomeDialog } from "@/components/income/add-accepted-income-dialog"
import { EditAcceptedIncomeDialog } from "@/components/income/edit-accepted-income-dialog"
import { fetchAcceptedIncomeAction, deleteAcceptedIncomeAction } from "@/actions/accepted.actions"
import {
    AcceptedIncomeRaw,
    AcceptedIncome,
    GroupedProject
} from "@/types/accepted"

// Type for editing income data
type EditingIncome = {
    id: string
    invoiceNumber: string
    amount: number
    currency: string
    dueDate: string
} | null

// Helper to normalize Supabase relation data (handles both array and object)
function normalizeRelation<T>(data: T | T[] | null | undefined): T | null {
    if (!data) return null
    if (Array.isArray(data)) return data[0] || null
    return data
}

// Normalize raw data from API
function normalizeAcceptedIncome(raw: AcceptedIncomeRaw): AcceptedIncome {
    return {
        id: raw.id,
        invoice_number: raw.invoice_number,
        amount: raw.amount,
        currency: raw.currency,
        due_date: raw.due_date,
        pipeline_projects: normalizeRelation(raw.pipeline_projects),
        pipeline_milestones: normalizeRelation(raw.pipeline_milestones),
    }
}

// Stage colors for badges
const stageColors: Record<string, string> = {
    pipeline: "bg-emerald-100 text-emerald-700 border-emerald-200",
    accepted: "bg-blue-100 text-blue-700 border-blue-200",
    completed: "bg-purple-100 text-purple-700 border-purple-200",
}

// Badge component for stage display
function StageBadge({ stage }: { stage: string }) {
    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${stageColors[stage] || stageColors.accepted}`}
        >
            {stage.charAt(0).toUpperCase() + stage.slice(1)}
        </span>
    )
}

// Expandable row component for projects with accepted milestones
function AcceptedRow({
    project,
    onDelete,
    onEdit,
}: {
    project: GroupedProject
    onDelete: (id: string) => Promise<void>
    onEdit: (income: EditingIncome) => void
}) {
    const [isExpanded, setIsExpanded] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

    const formatAmount = (amount: number, currency: string) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: currency,
            currencyDisplay: "narrowSymbol",
            minimumFractionDigits: 2,
        }).format(amount)
    }

    const handleDelete = async (id: string, name: string) => {
        if (confirm(`Are you sure you want to delete "${name}"?`)) {
            setIsDeleting(true)
            try {
                await onDelete(id)
            } finally {
                setIsDeleting(false)
            }
        }
    }

    // If project has milestones, show expandable row
    if (project.hasMilestones) {
        return (
            <>
                {/* Main project row */}
                <TableRow className="group">
                    <TableCell className="font-medium pl-4 text-sm text-neutral-600">
                        <div className="flex items-start gap-2">
                            <button
                                onClick={() => setIsExpanded(!isExpanded)}
                                className="mt-0.5 p-0.5 hover:bg-muted rounded text-neutral-400"
                            >
                                {isExpanded ? (
                                    <ChevronDown className="h-4 w-4" />
                                ) : (
                                    <ChevronRight className="h-4 w-4" />
                                )}
                            </button>
                            <div>
                                <div className="font-semibold text-neutral-700">{project.projectName}</div>
                                <div className="text-[10px] font-bold text-blue-600 mt-0.5 tracking-tight uppercase">
                                    {project.milestones.length} accepted milestone
                                    {project.milestones.length > 1 ? "s" : ""}
                                </div>
                            </div>
                        </div>
                    </TableCell>
                    <TableCell className="text-sm text-neutral-600">{project.clientName}</TableCell>
                    <TableCell className="font-mono tracking-tight text-sm text-neutral-700">
                        {formatAmount(project.totalAmount, project.currency)}
                    </TableCell>
                    <TableCell>
                        <StageBadge stage="accepted" />
                    </TableCell>
                    <TableCell className="text-sm text-neutral-400 tracking-tighter">—</TableCell>
                    <TableCell className="text-right pr-4"></TableCell>
                </TableRow>

                {/* Expanded milestone rows */}
                {isExpanded &&
                    project.milestones.map((milestone) => (
                        <TableRow key={milestone.id} className="bg-muted/30">
                            <TableCell className="pl-12 text-sm text-neutral-600">
                                <div className="flex items-center gap-2">
                                    <span className="text-neutral-400 text-[8px]">●</span>
                                    <span>{milestone.name}</span>
                                </div>
                            </TableCell>
                            <TableCell></TableCell>
                            <TableCell className="font-mono tracking-tight text-sm text-neutral-700">
                                {formatAmount(milestone.amount, milestone.currency)}
                            </TableCell>
                            <TableCell>
                                <StageBadge stage="accepted" />
                            </TableCell>
                            <TableCell className="text-xs font-mono text-neutral-600">
                                <div className="flex flex-col">
                                    <div>INV: {milestone.invoiceNumber}</div>
                                    <div className="text-neutral-400">Due: {milestone.dueDate}</div>
                                </div>
                            </TableCell>
                            <TableCell className="text-right pr-4">
                                <div className="flex items-center gap-1 justify-end">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7 text-neutral-500 hover:text-neutral-700"
                                        onClick={() => onEdit({
                                            id: milestone.id,
                                            invoiceNumber: milestone.invoiceNumber,
                                            amount: milestone.amount,
                                            currency: milestone.currency,
                                            dueDate: milestone.dueDate,
                                        })}
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7 text-destructive hover:text-destructive"
                                        onClick={() => handleDelete(milestone.id, milestone.name)}
                                        disabled={isDeleting}
                                    >
                                        <IconTrashFilled className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
            </>
        )
    }

    // Whole project accepted (no milestones)
    return (
        <TableRow className="group">
            <TableCell className="font-medium pl-4 text-sm text-neutral-600">
                <div className="flex items-start gap-2">
                    <div className="font-semibold text-neutral-700">{project.projectName}</div>
                </div>
            </TableCell>
            <TableCell className="text-sm text-neutral-600">{project.clientName}</TableCell>
            <TableCell className="font-mono tracking-tight text-sm text-neutral-700">
                {formatAmount(project.totalAmount, project.currency)}
            </TableCell>
            <TableCell>
                <StageBadge stage="accepted" />
            </TableCell>
            <TableCell className="text-xs font-mono text-neutral-600">
                {project.projectIncome && (
                    <div className="flex flex-col">
                        <div>INV: {project.projectIncome.invoiceNumber}</div>
                        <div className="text-neutral-400">Due: {project.projectIncome.dueDate}</div>
                    </div>
                )}
            </TableCell>
            <TableCell className="text-right pr-4">
                <div className="flex items-center gap-1 justify-end">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-neutral-500 hover:text-neutral-700"
                        onClick={() => project.projectIncome && onEdit({
                            id: project.projectIncome.id,
                            invoiceNumber: project.projectIncome.invoiceNumber,
                            amount: project.totalAmount,
                            currency: project.currency,
                            dueDate: project.projectIncome.dueDate,
                        })}
                    >
                        <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    {project.projectIncome && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => handleDelete(project.projectIncome!.id, project.projectName)}
                            disabled={isDeleting}
                        >
                            <IconTrashFilled className="h-3.5 w-3.5" />
                        </Button>
                    )}
                </div>
            </TableCell>
        </TableRow>
    )
}

// Accepted Table component
function AcceptedTable({
    data,
    onDelete,
    onEdit,
}: {
    data: GroupedProject[]
    onDelete: (id: string) => Promise<void>
    onEdit: (income: EditingIncome) => void
}) {
    return (
        <Table>
            <TableHeader>
                <TableRow className="bg-neutral-100">
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium pl-4">PROJECT / MILESTONE</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">CLIENT</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">AMOUNT</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">STAGE</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">INVOICE / DUE DATE</TableHead>
                    <TableHead className="text-right text-xs uppercase tracking-wide text-muted-foreground font-medium pr-4">ACTIONS</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {data.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            No accepted income yet. Click "Add Accepted Income" to create one.
                        </TableCell>
                    </TableRow>
                ) : (
                    data.map((project, index) => (
                        <AcceptedRow
                            key={`${project.projectName}-${index}`}
                            project={project}
                            onDelete={onDelete}
                            onEdit={onEdit}
                        />
                    ))
                )}
            </TableBody>
        </Table>
    )
}

// Helper function to group accepted income by project
function groupByProject(incomeData: AcceptedIncome[]): GroupedProject[] {
    const projectMap = new Map<string, GroupedProject>()

    for (const income of incomeData) {
        const projectName = income.pipeline_projects?.project_name || "Unknown Project"
        const clientName = income.pipeline_projects?.client_name || "Unknown Client"

        if (!projectMap.has(projectName)) {
            projectMap.set(projectName, {
                projectName,
                clientName,
                totalAmount: 0,
                currency: income.currency,
                hasMilestones: false,
                milestones: [],
            })
        }

        const project = projectMap.get(projectName)!

        if (income.pipeline_milestones) {
            // This is a milestone acceptance
            project.hasMilestones = true
            project.milestones.push({
                id: income.id,
                name: income.pipeline_milestones.name,
                amount: income.amount,
                currency: income.currency,
                invoiceNumber: income.invoice_number,
                dueDate: income.due_date,
            })
            project.totalAmount += income.amount
        } else {
            // This is a whole project acceptance
            project.projectIncome = {
                id: income.id,
                invoiceNumber: income.invoice_number,
                dueDate: income.due_date,
            }
            project.totalAmount = income.amount
        }
    }

    return Array.from(projectMap.values())
}

export function AcceptedTabContent() {
    const [acceptedIncome, setAcceptedIncome] = useState<AcceptedIncome[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [editingIncome, setEditingIncome] = useState<EditingIncome>(null)
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

    const loadAcceptedIncome = async () => {
        try {
            setIsLoading(true)
            const data = await fetchAcceptedIncomeAction()
            // Normalize raw data to handle array/object inconsistencies
            const normalized = (data || []).map((item: AcceptedIncomeRaw) => normalizeAcceptedIncome(item))
            setAcceptedIncome(normalized)
        } catch (error) {
            console.error("Error fetching accepted income:", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadAcceptedIncome()
    }, [])

    const handleSuccess = () => {
        // Refresh data after adding/editing accepted income
        loadAcceptedIncome()
    }

    const handleDelete = async (id: string) => {
        try {
            await deleteAcceptedIncomeAction(id)
            // Refresh data after deleting
            loadAcceptedIncome()
        } catch (error) {
            console.error("Error deleting accepted income:", error)
        }
    }

    const handleEdit = (income: EditingIncome) => {
        setEditingIncome(income)
        setIsEditDialogOpen(true)
    }

    const groupedData = groupByProject(acceptedIncome)

    if (isLoading) {
        return (
            <div className="flex flex-col gap-4">
                <AddAcceptedIncomeDialog onSuccess={handleSuccess} />
                <div className="p-8 text-center text-neutral-500 animate-pulse text-sm tracking-tight">
                    Loading accepted income data...
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-4">
            <AddAcceptedIncomeDialog onSuccess={handleSuccess} />
            <Card className="p-0 overflow-hidden rounded-lg border-none bg-white">
                <AcceptedTable
                    data={groupedData}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                />
            </Card>
            {/* Edit Dialog */}
            <EditAcceptedIncomeDialog
                open={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                income={editingIncome}
                onSuccess={handleSuccess}
            />
        </div>
    )
}
