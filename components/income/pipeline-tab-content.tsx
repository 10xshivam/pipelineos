"use client"

import { useState, useEffect } from "react"
import { ChevronDown, ChevronRight, Pencil, Settings, XCircle } from "lucide-react"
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
import { AddPipelineDialog } from "@/components/income/add-pipeline-dialog"
import { EditPipelineDialog } from "@/components/income/edit-pipeline-dialog"
import { ManageMilestonesDialog } from "@/components/income/manage-milestones-dialog"
import { EditMilestoneDialog } from "@/components/income/edit-milestone-dialog"
import { fetchPipelines, deletePipelineAction } from "@/actions/pipeline.actions"
import { rejectPipelineAction } from "@/actions/pipeline-status.actions"
import { PipelineProjectDB } from "@/types/pipeline"
import { MilestoneDB } from "@/types/milestone"

// Badge component for stage display
function StageBadge({ stage }: { stage: string }) {
    const stageColors: Record<string, string> = {
        pipeline: "bg-emerald-100 text-emerald-700 border-emerald-200",
        accepted: "bg-blue-100 text-blue-700 border-blue-200",
        completed: "bg-purple-100 text-purple-700 border-purple-200",
    }

    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${stageColors[stage] || stageColors.pipeline}`}
        >
            {stage.charAt(0).toUpperCase() + stage.slice(1)}
        </span>
    )
}

// Expandable row component for projects with milestones
function PipelineRow({
    project,
    onDelete,
    onEdit,
    onManage,
    onMilestoneUpdate,
    onReject,
}: {
    project: PipelineProjectDB
    onDelete: (id: string) => Promise<void>
    onEdit: (project: PipelineProjectDB) => void
    onManage: (project: PipelineProjectDB) => void
    onMilestoneUpdate: () => void
    onReject: (projectId: string, milestoneId?: string) => Promise<void>
}) {
    const [isExpanded, setIsExpanded] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [isRejecting, setIsRejecting] = useState(false)
    const [editingMilestone, setEditingMilestone] = useState<MilestoneDB | null>(null)
    const hasMilestones = project.pipeline_milestones.length > 0

    const formatAmount = (amount: number, currency: string) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: currency,
            currencyDisplay: "narrowSymbol",
            minimumFractionDigits: 2,
        }).format(amount)
    }

    const handleDelete = async () => {
        if (confirm(`Are you sure you want to delete "${project.project_name}"?`)) {
            setIsDeleting(true)
            try {
                await onDelete(project.id)
            } finally {
                setIsDeleting(false)
            }
        }
    }

    const handleRejectProject = async () => {
        if (confirm(`Are you sure you want to reject "${project.project_name}" and all its milestones?`)) {
            setIsRejecting(true)
            try {
                await onReject(project.id)
            } finally {
                setIsRejecting(false)
            }
        }
    }

    const handleRejectMilestone = async (milestoneId: string, milestoneName: string) => {
        if (confirm(`Are you sure you want to reject milestone "${milestoneName}"?`)) {
            await onReject(project.id, milestoneId)
        }
    }

    return (
        <>
            {/* Main project row */}
            <TableRow className="group">
                <TableCell className="font-medium pl-4 text-sm text-neutral-600">
                    <div className="flex items-start gap-2">
                        {hasMilestones && (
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
                        )}
                        <div>
                            <div className="font-semibold text-neutral-700">{project.project_name}</div>
                            {project.description && (
                                <div className="text-xs text-neutral-500">
                                    {project.description}
                                </div>
                            )}
                            {hasMilestones && (
                                <div className="text-[10px] font-bold text-emerald-600 mt-0.5 tracking-tight uppercase">
                                    {project.pipeline_milestones.length} pipeline milestone
                                    {project.pipeline_milestones.length > 1 ? "s" : ""}
                                </div>
                            )}
                        </div>
                    </div>
                </TableCell>
                <TableCell className="text-sm text-neutral-600">{project.client_name}</TableCell>
                <TableCell className="font-mono tracking-tight text-sm text-neutral-700">
                    {formatAmount(project.total_amount, project.currency)}
                </TableCell>
                <TableCell>
                    <StageBadge stage="pipeline" />
                </TableCell>
                <TableCell className="font-mono text-sm text-neutral-600">
                    {project.expected_date ? project.expected_date : "N/A"}
                </TableCell>
                <TableCell className="text-right pr-4">
                    <div className="flex items-center justify-end gap-1">
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs gap-1 shadow-none border-neutral-300 text-neutral-600"
                            onClick={() => onManage(project)}
                        >
                            <Settings className="h-3 w-3" />
                            {hasMilestones ? "Manage" : "Add Milestones"}
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-neutral-500 hover:text-neutral-700"
                            onClick={() => onEdit(project)}
                        >
                            <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-orange-600 hover:text-orange-700"
                            onClick={handleRejectProject}
                            disabled={isRejecting}
                            title="Reject project"
                        >
                            <XCircle className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={handleDelete}
                            disabled={isDeleting}
                        >
                            <IconTrashFilled className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                </TableCell>
            </TableRow>

            {/* Expanded milestone rows */}
            {isExpanded &&
                project.pipeline_milestones.map((milestone) => (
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
                            <StageBadge stage="pipeline" />
                        </TableCell>
                        <TableCell className="font-mono text-sm text-neutral-600">{milestone.date}</TableCell>
                        <TableCell>
                            <div className="flex items-center gap-1">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7"
                                    onClick={() => setEditingMilestone({
                                        id: milestone.id,
                                        project_id: project.id,
                                        name: milestone.name,
                                        amount: milestone.amount,
                                        date: milestone.date,
                                        status: milestone.status || "pipeline",
                                    })}
                                >
                                    <Pencil className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7 text-orange-600 hover:text-orange-700"
                                    onClick={() => handleRejectMilestone(milestone.id, milestone.name)}
                                    title="Reject milestone"
                                >
                                    <XCircle className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                        </TableCell>
                    </TableRow>
                ))}

            {/* Edit Milestone Dialog */}
            {editingMilestone && (
                <EditMilestoneDialog
                    milestone={editingMilestone}
                    open={!!editingMilestone}
                    onOpenChange={(open) => !open && setEditingMilestone(null)}
                    onSuccess={() => {
                        setEditingMilestone(null)
                        onMilestoneUpdate()
                    }}
                />
            )}
        </>
    )
}

// Pipeline table component
function PipelineTable({
    data,
    onDelete,
    onEdit,
    onManage,
    onMilestoneUpdate,
    onReject,
}: {
    data: PipelineProjectDB[]
    onDelete: (id: string) => Promise<void>
    onEdit: (project: PipelineProjectDB) => void
    onManage: (project: PipelineProjectDB) => void
    onMilestoneUpdate: () => void
    onReject: (projectId: string, milestoneId?: string) => Promise<void>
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
                            No pipeline projects yet. Click "Add Pipeline Project" to create one.
                        </TableCell>
                    </TableRow>
                ) : (
                    data.map((project) => (
                        <PipelineRow
                            key={project.id}
                            project={project}
                            onDelete={onDelete}
                            onEdit={onEdit}
                            onManage={onManage}
                            onMilestoneUpdate={onMilestoneUpdate}
                            onReject={onReject}
                        />
                    ))
                )}
            </TableBody>
        </Table>
    )
}

export function PipelineTabContent() {
    const [pipelines, setPipelines] = useState<PipelineProjectDB[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [editingProject, setEditingProject] = useState<PipelineProjectDB | null>(null)
    const [managingProject, setManagingProject] = useState<PipelineProjectDB | null>(null)

    const loadPipelines = async () => {
        try {
            setIsLoading(true)
            const data = await fetchPipelines()
            // Filter milestones to only show those with status = 'pipeline'
            const filteredData = (data || []).map((project: PipelineProjectDB) => ({
                ...project,
                pipeline_milestones: project.pipeline_milestones.filter(
                    (milestone: any) => milestone.status === 'pipeline' || !milestone.status
                )
            }))
            setPipelines(filteredData)
        } catch (error) {
            console.error("Error fetching pipelines:", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadPipelines()
    }, [])

    const handleSuccess = () => {
        // Refresh data after adding/editing a pipeline
        loadPipelines()
    }

    const handleDelete = async (id: string) => {
        try {
            await deletePipelineAction(id)
            // Refresh data after deleting
            loadPipelines()
        } catch (error) {
            console.error("Error deleting pipeline:", error)
        }
    }

    const handleEdit = (project: PipelineProjectDB) => {
        setEditingProject(project)
    }

    const handleManage = (project: PipelineProjectDB) => {
        setManagingProject(project)
    }

    const handleReject = async (projectId: string, milestoneId?: string) => {
        try {
            await rejectPipelineAction(projectId, milestoneId)
            // Refresh data after rejecting
            loadPipelines()
        } catch (error) {
            console.error("Error rejecting pipeline:", error)
        }
    }

    if (isLoading) {
        return (
            <div className="flex flex-col gap-4">
                <AddPipelineDialog onSuccess={handleSuccess} />
                <div className="p-8 text-center text-neutral-500 animate-pulse text-sm tracking-tight">
                    Loading pipeline data...
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-4">
            <AddPipelineDialog onSuccess={handleSuccess} />
            <Card className="p-0 overflow-hidden rounded-lg border-none bg-white">
                <PipelineTable
                    data={pipelines}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                    onManage={handleManage}
                    onMilestoneUpdate={handleSuccess}
                    onReject={handleReject}
                />
            </Card>

            {/* Edit Dialog */}
            {editingProject && (
                <EditPipelineDialog
                    project={editingProject}
                    open={!!editingProject}
                    onOpenChange={(open) => !open && setEditingProject(null)}
                    onSuccess={handleSuccess}
                />
            )}

            {/* Manage Milestones Dialog */}
            {managingProject && (
                <ManageMilestonesDialog
                    projectId={managingProject.id}
                    projectName={managingProject.project_name}
                    currency={managingProject.currency}
                    open={!!managingProject}
                    onOpenChange={(open) => !open && setManagingProject(null)}
                    onSuccess={handleSuccess}
                />
            )}
        </div>
    )
}
