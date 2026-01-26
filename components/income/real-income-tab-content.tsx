"use client"

import { useState, useEffect } from "react"
import { ChevronDown, ChevronRight, Pencil, CheckCircle } from "lucide-react"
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

import { AddRealIncomeDialog } from "@/components/income/add-real-income-dialog"
import { EditRealIncomeDialog } from "@/components/income/edit-real-income-dialog"
import { fetchRealIncomeAction, deleteRealIncomeAction } from "@/actions/real-income.actions"
import { closeRealIncomeAction } from "@/actions/pipeline-status.actions"
import {
    RealIncomeRaw,
    RealIncome,
    RealIncomeGroupedProject
} from "@/types/real-income"

// Type for editing income data
type EditingRealIncome = {
    id: string
    amount: number
    currency: string
    receivedDate: string
    paymentMethod: string | null
    accountId?: string
} | null

// Helper to normalize Supabase relation data
function normalizeRelation<T>(data: T | T[] | null | undefined): T | null {
    if (!data) return null
    if (Array.isArray(data)) return data[0] || null
    return data
}

// Normalize raw data from API
function normalizeRealIncome(raw: RealIncomeRaw): RealIncome {
    const normalizedAcceptedIncome = normalizeRelation(raw.accepted_income)
    return {
        id: raw.id,
        amount: raw.amount,
        currency: raw.currency,
        received_date: raw.received_date,
        payment_method: raw.payment_method,
        account_id: raw.account_id,
        accounts: normalizeRelation(raw.accounts),
        accepted_income: normalizedAcceptedIncome ? {
            invoice_number: normalizedAcceptedIncome.invoice_number,
            pipeline_projects: normalizeRelation(normalizedAcceptedIncome.pipeline_projects) ? {
                id: normalizeRelation(normalizedAcceptedIncome.pipeline_projects).id,
                project_name: normalizeRelation(normalizedAcceptedIncome.pipeline_projects).project_name,
                client_name: normalizeRelation(normalizedAcceptedIncome.pipeline_projects).client_name,
            } : null,
            pipeline_milestones: normalizeRelation(normalizedAcceptedIncome.pipeline_milestones) ? {
                id: normalizeRelation(normalizedAcceptedIncome.pipeline_milestones).id,
                name: normalizeRelation(normalizedAcceptedIncome.pipeline_milestones).name,
            } : null,
        } : null,
    }
}

// Stage colors for badges
const stageColors: Record<string, string> = {
    pipeline: "bg-emerald-100 text-emerald-700 border-emerald-200",
    accepted: "bg-blue-100 text-blue-700 border-blue-200",
    paid: "bg-green-100 text-green-700 border-green-200",
    closed: "bg-neutral-100 text-neutral-700 border-neutral-200",
}

// Badge component for stage display
function StageBadge({ stage }: { stage: string }) {
    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${stageColors[stage] || stageColors.paid}`}
        >
            {stage.charAt(0).toUpperCase() + stage.slice(1)}
        </span>
    )
}

// Expandable row component for projects with paid milestones
function RealIncomeRow({
    project,
    onDelete,
    onEdit,
    onClose,
}: {
    project: RealIncomeGroupedProject
    onDelete: (id: string) => Promise<void>
    onEdit: (income: EditingRealIncome) => void
    onClose: (realIncomeId: string) => Promise<void>
}) {
    const [isExpanded, setIsExpanded] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    // const [isClosing, setIsClosing] = useState(false)

    const formatAmount = (amount: number, currency: string) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: currency,
            currencyDisplay: "narrowSymbol",
            minimumFractionDigits: 2,
        }).format(amount)
    }

    const handleDelete = async (id: string, name: string) => {
        if (confirm(`Are you sure you want to delete payment for "${name}"? This will revert the accepted income status.`)) {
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
                                <div className="text-[10px] font-bold text-green-600 mt-0.5 tracking-tight uppercase">
                                    {project.milestones.length} paid milestone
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
                        <StageBadge stage="paid" />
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
                                <StageBadge stage="paid" />
                            </TableCell>
                            <TableCell className="text-xs font-mono text-neutral-600">
                                <div className="flex flex-col">
                                    <div>Date: {milestone.receivedDate}</div>
                                    <div className="text-neutral-400">
                                        {milestone.paymentMethod || "N/A"}
                                    </div>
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
                                            amount: milestone.amount,
                                            currency: milestone.currency,
                                            receivedDate: milestone.receivedDate,
                                            paymentMethod: milestone.paymentMethod,
                                            accountId: milestone.accountId,
                                        })}
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7 text-neutral-600 hover:text-neutral-700"
                                        onClick={async () => {
                                            if (confirm(`Are you sure you want to close milestone "${milestone.name}"?`)) {
                                                await onClose(milestone.id)
                                            }
                                        }}
                                        title="Close milestone"
                                    >
                                        <CheckCircle className="h-3.5 w-3.5" />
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

    // Whole project paid (no milestones)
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
                <StageBadge stage="paid" />
            </TableCell>
            <TableCell className="text-xs font-mono text-neutral-600">
                {project.projectIncome && (
                    <div className="flex flex-col">
                        <div>Date: {project.projectIncome.receivedDate}</div>
                        <div className="text-neutral-400">
                            {project.projectIncome.paymentMethod || "N/A"}
                        </div>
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
                            amount: project.totalAmount,
                            currency: project.currency,
                            receivedDate: project.projectIncome.receivedDate,
                            paymentMethod: project.projectIncome.paymentMethod,
                            accountId: project.projectIncome.accountId,
                        })}
                    >
                        <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-neutral-600 hover:text-neutral-700"
                        onClick={async () => {
                            if (confirm(`Are you sure you want to close project "${project.projectName}"?`)) {
                                // For whole project, we have project.projectIncome.id
                                if (project.projectIncome) {
                                    await onClose(project.projectIncome.id)
                                }
                            }
                        }}
                        title="Close project"
                    >
                        <CheckCircle className="h-3.5 w-3.5" />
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

// Real Income Table component
function RealIncomeTable({
    data,
    onDelete,
    onEdit,
    onClose,
}: {
    data: RealIncomeGroupedProject[]
    onDelete: (id: string) => Promise<void>
    onEdit: (income: EditingRealIncome) => void
    onClose: (realIncomeId: string) => Promise<void>
}) {
    return (
        <Table>
            <TableHeader>
                <TableRow className="bg-neutral-100">
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium pl-4">PROJECT / MILESTONE</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">CLIENT</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">AMOUNT</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">STAGE</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">RECEIVED / PAYMENT</TableHead>
                    <TableHead className="text-right text-xs uppercase tracking-wide text-muted-foreground font-medium pr-4">ACTIONS</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {data.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            No real income yet. Click "Add Real Income" to record a payment.
                        </TableCell>
                    </TableRow>
                ) : (
                    data.map((project, index) => (
                        <RealIncomeRow
                            key={`${project.projectName}-${index}`}
                            project={project}
                            onDelete={onDelete}
                            onEdit={onEdit}
                            onClose={onClose}
                        />
                    ))
                )}
            </TableBody>
        </Table>
    )
}

// Helper function to group real income by project
function groupByProject(incomeData: RealIncome[]): RealIncomeGroupedProject[] {
    const projectMap = new Map<string, RealIncomeGroupedProject>()

    for (const income of incomeData) {
        const projectName = income.accepted_income?.pipeline_projects?.project_name || "Unknown Project"
        const clientName = income.accepted_income?.pipeline_projects?.client_name || "Unknown Client"
        const projectId = income.accepted_income?.pipeline_projects?.id || ""

        if (!projectMap.has(projectName)) {
            projectMap.set(projectName, {
                projectId,
                projectName,
                clientName,
                totalAmount: 0,
                currency: income.currency,
                hasMilestones: false,
                milestones: [],
            })
        }

        const project = projectMap.get(projectName)!
        project.totalAmount += income.amount

        // Check if this is a milestone payment
        const milestoneName = income.accepted_income?.pipeline_milestones?.name
        const milestoneId = income.accepted_income?.pipeline_milestones?.id

        if (milestoneName && milestoneId) {
            project.hasMilestones = true
            project.milestones.push({
                id: income.id,
                milestoneId,
                name: milestoneName,
                amount: income.amount,
                currency: income.currency,
                receivedDate: income.received_date,
                paymentMethod: income.payment_method,
                accountId: income.account_id,
            })
        } else {
            // Whole project payment
            project.projectIncome = {
                id: income.id,
                receivedDate: income.received_date,
                paymentMethod: income.payment_method,
                accountId: income.account_id,
            }
        }
    }

    return Array.from(projectMap.values())
}

export function RealIncomeTabContent() {
    const [realIncome, setRealIncome] = useState<RealIncome[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [editingIncome, setEditingIncome] = useState<EditingRealIncome>(null)
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

    const loadRealIncome = async () => {
        try {
            setIsLoading(true)
            const data = await fetchRealIncomeAction()
            // Normalize raw data to handle array/object inconsistencies
            const normalized = (data || []).map((item: RealIncomeRaw) => normalizeRealIncome(item))
            setRealIncome(normalized)
        } catch (error) {
            console.error("Error fetching real income:", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadRealIncome()
    }, [])

    const handleSuccess = () => {
        // Refresh data after adding/editing real income
        loadRealIncome()
    }

    const handleDelete = async (id: string) => {
        try {
            await deleteRealIncomeAction(id)
            // Refresh data after deleting
            loadRealIncome()
        } catch (error) {
            console.error("Error deleting real income:", error)
        }
    }

    const handleEdit = (income: EditingRealIncome) => {
        setEditingIncome(income)
        setIsEditDialogOpen(true)
    }

    const handleClose = async (realIncomeId: string) => {
        try {
            await closeRealIncomeAction(realIncomeId)
            loadRealIncome()
        } catch (error) {
            console.error("Error closing income:", error)
        }
    }

    const groupedData = groupByProject(realIncome)

    if (isLoading) {
        return (
            <div className="flex flex-col gap-4">
                <AddRealIncomeDialog onSuccess={handleSuccess} />
                <div className="p-8 text-center text-neutral-500 animate-pulse text-sm tracking-tight">
                    Loading real income data...
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-4">
            <AddRealIncomeDialog onSuccess={handleSuccess} />
            <Card className="p-0 overflow-hidden rounded-lg border-none bg-white">
                <RealIncomeTable
                    data={groupedData}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                    onClose={handleClose}
                />
            </Card>

            {/* Edit Dialog */}
            <EditRealIncomeDialog
                open={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                income={editingIncome}
                onSuccess={handleSuccess}
            />
        </div>
    )
}
