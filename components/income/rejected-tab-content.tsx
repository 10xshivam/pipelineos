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
    fetchRejectedPipelinesAction,
    deleteRejectedPipelineAction,
    deleteRejectedMilestoneAction,
} from "@/actions/rejected-pipeline.actions"
import { PipelineProjectDB } from "@/types/pipeline"

// Badge component for stage display
function StageBadge({ stage }: { stage: string }) {
    const stageColors: Record<string, string> = {
        rejected: "bg-red-100 text-red-700 border-red-200",
    }

    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${stageColors[stage] || stageColors.rejected}`}
        >
            {stage.charAt(0).toUpperCase() + stage.slice(1)}
        </span>
    )
}

// Expandable row component for rejected projects with milestones
function RejectedRow({
    project,
    onDeleteProject,
    onDeleteMilestone,
}: {
    project: PipelineProjectDB
    onDeleteProject: (id: string) => Promise<void>
    onDeleteMilestone: (id: string) => Promise<void>
}) {
    const [isExpanded, setIsExpanded] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

    // Filter to only show rejected milestones
    const rejectedMilestones = project.pipeline_milestones.filter(
        (m: any) => m.status === "rejected"
    )
    const hasMilestones = rejectedMilestones.length > 0

    // Calculate the amount to display:
    // - If the project itself is rejected, show the project total
    // - If only milestones are rejected, show the sum of rejected milestones
    const isProjectRejected = project.status === "rejected"
    const rejectedAmount = isProjectRejected
        ? project.total_amount
        : rejectedMilestones.reduce((sum: number, m: any) => sum + m.amount, 0)

    const formatAmount = (amount: number, currency: string) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: currency,
            currencyDisplay: "narrowSymbol",
            minimumFractionDigits: 2,
        }).format(amount)
    }

    const handleDeleteProject = async () => {
        if (confirm(`Are you sure you want to permanently delete "${project.project_name}" and all its milestones?`)) {
            setIsDeleting(true)
            try {
                await onDeleteProject(project.id)
            } finally {
                setIsDeleting(false)
            }
        }
    }

    const handleDeleteMilestone = async (milestoneId: string, milestoneName: string) => {
        if (confirm(`Are you sure you want to permanently delete milestone "${milestoneName}"?`)) {
            await onDeleteMilestone(milestoneId)
        }
    }

    return (
        <>
            {/* Main project row */}
            <TableRow className="group">
                <TableCell className="font-medium pl-4 text-sm text-neutral-600">
                    <div className="flex items-start gap-2">
                        {hasMilestones ? (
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
                        ) : (
                            <span className="w-5" />
                        )}
                        <div>
                            <div className="font-semibold text-neutral-700">{project.project_name}</div>
                            {project.description && (
                                <div className="text-xs text-neutral-500">
                                    {project.description}
                                </div>
                            )}
                            {hasMilestones && (
                                <div className="text-[10px] font-bold text-red-600 mt-0.5 tracking-tight uppercase">
                                    {rejectedMilestones.length} rejected milestone
                                    {rejectedMilestones.length > 1 ? "s" : ""}
                                </div>
                            )}
                        </div>
                    </div>
                </TableCell>
                <TableCell className="text-sm text-neutral-600">{project.client_name}</TableCell>
                <TableCell className="font-mono tracking-tight text-sm text-neutral-700">
                    {formatAmount(rejectedAmount, project.currency)}
                </TableCell>
                <TableCell>
                    <StageBadge stage="rejected" />
                </TableCell>
                <TableCell className="font-mono text-sm text-neutral-600">
                    {project.expected_date ? project.expected_date : "N/A"}
                </TableCell>
                <TableCell className="text-right pr-4">
                    {isProjectRejected && (
                        <div className="flex justify-end">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-destructive hover:text-destructive"
                                onClick={handleDeleteProject}
                                disabled={isDeleting}
                            >
                                <IconTrashFilled className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    )}
                </TableCell>
            </TableRow>

            {/* Expanded milestone rows */}
            {isExpanded &&
                rejectedMilestones.map((milestone: any) => (
                    <TableRow key={milestone.id} className="bg-muted/30">
                        <TableCell className="pl-12 text-sm text-neutral-600">
                            <div className="flex items-center gap-2">
                                <span className="text-neutral-400 text-[8px]">●</span>
                                <span>{milestone.name}</span>
                            </div>
                        </TableCell>
                        <TableCell></TableCell>
                        <TableCell className="font-mono tracking-tight text-sm text-neutral-700">
                            {formatAmount(milestone.amount, project.currency)}
                        </TableCell>
                        <TableCell>
                            <StageBadge stage="rejected" />
                        </TableCell>
                        <TableCell className="font-mono text-sm text-neutral-600">{milestone.date}</TableCell>
                        <TableCell className="text-right pr-4">
                            <div className="flex justify-end">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7 text-destructive hover:text-destructive"
                                    onClick={() => handleDeleteMilestone(milestone.id, milestone.name)}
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

// Rejected table component
function RejectedTable({
    data,
    onDeleteProject,
    onDeleteMilestone,
}: {
    data: PipelineProjectDB[]
    onDeleteProject: (id: string) => Promise<void>
    onDeleteMilestone: (id: string) => Promise<void>
}) {
    return (
        <Table>
            <TableHeader>
                <TableRow className="bg-neutral-100">
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium pl-4">PROJECT / MILESTONE</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">CLIENT</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">AMOUNT</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">STAGE</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">DUE DATE</TableHead>
                    <TableHead className="text-right text-xs uppercase tracking-wide text-muted-foreground font-medium pr-4">ACTIONS</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {data.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            No rejected projects yet.
                        </TableCell>
                    </TableRow>
                ) : (
                    data.map((project) => (
                        <RejectedRow
                            key={project.id}
                            project={project}
                            onDeleteProject={onDeleteProject}
                            onDeleteMilestone={onDeleteMilestone}
                        />
                    ))
                )}
            </TableBody>
        </Table>
    )
}

export function RejectedTabContent() {
    const [rejectedPipelines, setRejectedPipelines] = useState<PipelineProjectDB[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const loadRejectedPipelines = async () => {
        try {
            setIsLoading(true)
            const data = await fetchRejectedPipelinesAction()
            setRejectedPipelines(data || [])
        } catch (error) {
            console.error("Error fetching rejected pipelines:", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadRejectedPipelines()
    }, [])

    const handleDeleteProject = async (projectId: string) => {
        try {
            await deleteRejectedPipelineAction(projectId)
            loadRejectedPipelines()
        } catch (error) {
            console.error("Error deleting rejected project:", error)
        }
    }

    const handleDeleteMilestone = async (milestoneId: string) => {
        try {
            await deleteRejectedMilestoneAction(milestoneId)
            loadRejectedPipelines()
        } catch (error) {
            console.error("Error deleting rejected milestone:", error)
        }
    }

    if (isLoading) {
        return (
            <div className="p-8 text-center text-neutral-500 animate-pulse text-sm tracking-tight">
                Loading rejected projects...
            </div>
        )
    }

    return (
        <Card className="p-0 overflow-hidden rounded-lg border-none bg-white">
            <RejectedTable
                data={rejectedPipelines}
                onDeleteProject={handleDeleteProject}
                onDeleteMilestone={handleDeleteMilestone}
            />
        </Card>
    )
}
