"use client"

import { useState, useEffect } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"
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
import {
    fetchClosedRealIncomeAction,
    deleteClosedRealIncomeAction,
} from "@/actions/closed-pipeline.actions"
import {
    RealIncomeRaw,
    RealIncome,
    RealIncomeGroupedProject
} from "@/types/real-income"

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

// Badge component for stage display
function StageBadge({ stage }: { stage: string }) {
    const stageColors: Record<string, string> = {
        closed: "bg-neutral-100 text-neutral-700 border-neutral-200",
    }

    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${stageColors[stage] || stageColors.closed}`}
        >
            {stage.charAt(0).toUpperCase() + stage.slice(1)}
        </span>
    )
}

// Expandable row component for closed projects with milestones
function ClosedRow({
    project,
    onDelete,
}: {
    project: RealIncomeGroupedProject
    onDelete: (id: string, name: string) => Promise<void>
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
                                <div className="text-[10px] font-bold text-neutral-600 mt-0.5 tracking-tight uppercase">
                                    {project.milestones.length} closed milestone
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
                        <StageBadge stage="closed" />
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
                                <StageBadge stage="closed" />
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
                                        className="h-7 w-7 text-destructive hover:text-destructive"
                                        onClick={() => onDelete(milestone.id, milestone.name)}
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

    // Whole project closed (no milestones)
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
                <StageBadge stage="closed" />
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
                    {project.projectIncome && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => onDelete(project.projectIncome!.id, project.projectName)}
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

// Closed Table component
function ClosedTable({
    data,
    onDelete,
}: {
    data: RealIncomeGroupedProject[]
    onDelete: (id: string, name: string) => Promise<void>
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
                            No closed projects yet.
                        </TableCell>
                    </TableRow>
                ) : (
                    data.map((project, index) => (
                        <ClosedRow
                            key={`${project.projectName}-${index}`}
                            project={project}
                            onDelete={onDelete}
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

export function ClosedTabContent() {
    const [closedIncome, setClosedIncome] = useState<RealIncome[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const loadClosedIncome = async () => {
        try {
            setIsLoading(true)
            const data = await fetchClosedRealIncomeAction()
            // Normalize raw data to handle array/object inconsistencies
            const normalized = (data || []).map((item: RealIncomeRaw) => normalizeRealIncome(item))
            setClosedIncome(normalized)
        } catch (error) {
            console.error("Error fetching closed income:", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadClosedIncome()
    }, [])

    const handleDelete = async (id: string, name: string) => {
        if (confirm(`Are you sure you want to permanently delete payment record for "${name}"?`)) {
            try {
                await deleteClosedRealIncomeAction(id)
                loadClosedIncome()
            } catch (error) {
                console.error("Error deleting closed income:", error)
            }
        }
    }

    const groupedData = groupByProject(closedIncome)

    if (isLoading) {
        return (
            <div className="p-8 text-center text-neutral-500 animate-pulse text-sm tracking-tight">
                Loading closed projects...
            </div>
        )
    }

    return (
        <Card className="p-0 overflow-hidden rounded-lg border-none bg-white">
            <ClosedTable
                data={groupedData}
                onDelete={handleDelete}
            />
        </Card>
    )
}
