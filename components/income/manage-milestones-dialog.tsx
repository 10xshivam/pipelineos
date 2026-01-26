"use client"

import { useState, useEffect } from "react"
import { format } from "date-fns"
import { CalendarIcon, Plus, Trash2, Pencil } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
    fetchMilestonesAction,
    addMilestoneAction,
    deleteMilestoneAction,
} from "@/actions/milestone.actions"
import { MilestoneDB } from "@/types/milestone"
import { EditMilestoneDialog } from "@/components/income/edit-milestone-dialog"

interface ManageMilestonesDialogProps {
    projectId: string
    projectName: string
    currency: string
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: () => void
}

export function ManageMilestonesDialog({
    projectId,
    projectName,
    currency,
    open,
    onOpenChange,
    onSuccess,
}: ManageMilestonesDialogProps) {
    const [milestones, setMilestones] = useState<MilestoneDB[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [editingMilestone, setEditingMilestone] = useState<MilestoneDB | null>(null)

    // New milestone form state
    const [newMilestoneName, setNewMilestoneName] = useState("")
    const [newMilestoneAmount, setNewMilestoneAmount] = useState("")
    const [newMilestoneDate, setNewMilestoneDate] = useState<Date | undefined>(undefined)

    const loadMilestones = async () => {
        try {
            setIsLoading(true)
            const data = await fetchMilestonesAction(projectId)
            // Show only those which has status pipeline or no status (newly created)
            const filtered = (data || []).filter(m => !m.status || m.status === 'pipeline')
            setMilestones(filtered)
        } catch (error) {
            console.error("Error fetching milestones:", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (open) {
            loadMilestones()
        }
    }, [open, projectId])

    const handleAddMilestone = async () => {
        if (!newMilestoneName.trim() || !newMilestoneAmount || !newMilestoneDate) {
            return
        }

        try {
            setIsSubmitting(true)
            await addMilestoneAction({
                projectId,
                name: newMilestoneName.trim(),
                amount: parseFloat(newMilestoneAmount),
                date: format(newMilestoneDate, "yyyy-MM-dd"),
            })

            // Reset form
            setNewMilestoneName("")
            setNewMilestoneAmount("")
            setNewMilestoneDate(undefined)

            // Reload milestones
            await loadMilestones()
        } catch (error) {
            console.error("Error adding milestone:", error)
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleDeleteMilestone = async (milestoneId: string) => {
        try {
            setDeletingId(milestoneId)
            await deleteMilestoneAction(milestoneId)
            await loadMilestones()
        } catch (error) {
            console.error("Error deleting milestone:", error)
        } finally {
            setDeletingId(null)
        }
    }

    const handleSaveAll = () => {
        onSuccess?.()
        onOpenChange(false)
    }

    const formatAmount = (amount: number) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: currency,
            currencyDisplay: "narrowSymbol",
            minimumFractionDigits: 2,
        }).format(amount)
    }

    const handleEditMilestone = (milestone: MilestoneDB) => {
        setEditingMilestone(milestone)
    }

    const handleEditSuccess = () => {
        loadMilestones()
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        Manage Milestones - {projectName}
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Add New Milestone Section */}
                    <div className="border rounded-lg p-4 space-y-3">
                        <h4 className="font-semibold">Add New Milestone</h4>
                        <div className="grid grid-cols-3 gap-3">
                            <Input
                                value={newMilestoneName}
                                onChange={(e) => setNewMilestoneName(e.target.value)}
                                placeholder="Milestone name"
                                className="bg-muted/50 border-muted"
                            />
                            <Input
                                type="number"
                                value={newMilestoneAmount}
                                onChange={(e) => setNewMilestoneAmount(e.target.value)}
                                placeholder="Amount"
                                className="bg-muted/50 border-muted"
                            />
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className={cn(
                                            "w-full justify-start text-left font-normal bg-muted/50 border-muted",
                                            !newMilestoneDate && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {newMilestoneDate ? (
                                            format(newMilestoneDate, "dd-MM-yyyy")
                                        ) : (
                                            <span>dd-mm-yyyy</span>
                                        )}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={newMilestoneDate}
                                        onSelect={setNewMilestoneDate}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full border-dashed"
                            onClick={handleAddMilestone}
                            disabled={isSubmitting || !newMilestoneName.trim() || !newMilestoneAmount || !newMilestoneDate}
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Milestone
                        </Button>
                    </div>

                    {/* Existing Milestones Section */}
                    <div className="space-y-3">
                        <h4 className="font-semibold">
                            Existing Milestones ({milestones.length})
                        </h4>

                        {isLoading ? (
                            <div className="text-center py-4 text-muted-foreground">
                                Loading milestones...
                            </div>
                        ) : milestones.length === 0 ? (
                            <div className="text-center py-4 text-muted-foreground border rounded-lg">
                                No milestones yet. Add one above.
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {milestones.map((milestone) => (
                                    <div
                                        key={milestone.id}
                                        className="flex items-center justify-between p-4 border rounded-lg"
                                    >
                                        <div className="flex-1">
                                            <div className="font-medium">{milestone.name}</div>
                                            <div className="text-sm text-muted-foreground">
                                                {formatAmount(milestone.amount)} • Due: {milestone.date}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8"
                                                onClick={() => handleEditMilestone(milestone)}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-destructive hover:text-destructive"
                                                onClick={() => handleDeleteMilestone(milestone.id)}
                                                disabled={deletingId === milestone.id}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Save Button */}
                    <Button
                        type="button"
                        className="w-full bg-emerald-800 hover:bg-emerald-900 text-white"
                        onClick={handleSaveAll}
                    >
                        Save All Changes
                    </Button>
                </div>
            </DialogContent>

            {/* Edit Milestone Dialog */}
            {editingMilestone && (
                <EditMilestoneDialog
                    milestone={editingMilestone}
                    open={!!editingMilestone}
                    onOpenChange={(open) => !open && setEditingMilestone(null)}
                    onSuccess={handleEditSuccess}
                />
            )}
        </Dialog>
    )
}
