"use client"

import { useState, useEffect } from "react"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AddSalaryDialog } from "@/components/expenses/add-salary-dialog"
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
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { fetchSalariesAction, deleteSalaryAction, markSalaryPaidAction } from "@/actions/salary.actions"
import { fetchAccountsAction } from "@/actions/real-income.actions"
import { SalaryDB } from "@/types/salary"

type Account = {
    id: string
    name: string
}

// Status badge component
function StatusBadge({ status }: { status: "pending" | "paid" }) {
    const statusColors = {
        pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
        paid: "bg-green-100 text-green-700 border-green-200",
    }

    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColors[status]}`}
        >
            {status}
        </span>
    )
}

// Mark as Paid Dialog
function MarkAsPaidDialog({
    salary,
    open,
    onOpenChange,
    onSuccess,
}: {
    salary: SalaryDB
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: () => void
}) {
    const [accounts, setAccounts] = useState<Account[]>([])
    const [selectedAccountId, setSelectedAccountId] = useState<string>("")
    const [paymentDate, setPaymentDate] = useState<Date | undefined>(new Date())
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        const loadAccounts = async () => {
            try {
                const data = await fetchAccountsAction()
                setAccounts(data || [])
            } catch (error) {
                console.error("Error fetching accounts:", error)
            }
        }
        if (open) {
            loadAccounts()
        }
    }, [open])

    const handleSubmit = async () => {
        if (!selectedAccountId || !paymentDate) {
            alert("Please select an account and payment date")
            return
        }

        try {
            setIsSubmitting(true)
            await markSalaryPaidAction(
                salary.id,
                selectedAccountId,
                format(paymentDate, "yyyy-MM-dd")
            )
            onSuccess()
            onOpenChange(false)
        } catch (error) {
            console.error("Error marking salary as paid:", error)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                        Mark Salary as Paid
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="text-sm text-muted-foreground">
                        Marking salary for <strong>{salary.employee_name}</strong> ({salary.salary_month}) as paid.
                    </div>

                    {/* Account Selection */}
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                            Account
                        </label>
                        <Select
                            value={selectedAccountId}
                            onValueChange={setSelectedAccountId}
                        >
                            <SelectTrigger className="w-full bg-muted/50 border-muted">
                                <SelectValue placeholder="Select account to deduct from" />
                            </SelectTrigger>
                            <SelectContent>
                                {accounts.map((account) => (
                                    <SelectItem key={account.id} value={account.id}>
                                        {account.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Payment Date */}
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                            Payment Date
                        </label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    className={cn(
                                        "w-full justify-start text-left font-normal bg-muted/50 border-muted",
                                        !paymentDate && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {paymentDate ? (
                                        format(paymentDate, "dd-MM-yyyy")
                                    ) : (
                                        <span>dd-mm-yyyy</span>
                                    )}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={paymentDate}
                                    onSelect={setPaymentDate}
                                    initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                    </div>

                    <Button
                        onClick={handleSubmit}
                        disabled={isSubmitting || !selectedAccountId}
                        className="w-full bg-emerald-800 hover:bg-emerald-900 text-white"
                    >
                        {isSubmitting ? "Processing..." : "Mark as Paid"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

// Salary row component
function SalaryRow({
    salary,
    onDelete,
    onMarkPaid,
}: {
    salary: SalaryDB
    onDelete: (id: string) => Promise<void>
    onMarkPaid: (salary: SalaryDB) => void
}) {
    const [isDeleting, setIsDeleting] = useState(false)

    const formatAmount = (amount: number, currency: string) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: currency,
            currencyDisplay: "narrowSymbol",
            minimumFractionDigits: 2,
        }).format(amount)
    }

    const handleDelete = async () => {
        if (confirm(`Are you sure you want to delete salary record for "${salary.employee_name}"?`)) {
            setIsDeleting(true)
            try {
                await onDelete(salary.id)
            } finally {
                setIsDeleting(false)
            }
        }
    }

    return (
        <TableRow className="group">
            <TableCell className="font-medium pl-4 text-sm text-neutral-600">
                <span>{salary.employee_name}</span>
            </TableCell>
            <TableCell className="font-mono tracking-tight text-sm text-neutral-700">
                {formatAmount(salary.amount, salary.currency)}
            </TableCell>
            <TableCell className="text-sm text-neutral-600 font-mono">
                {salary.salary_month}
            </TableCell>
            <TableCell className="text-sm">
                {salary.status === "pending" ? (
                    <button
                        onClick={() => onMarkPaid(salary)}
                        className="cursor-pointer"
                    >
                        <StatusBadge status={salary.status} />
                    </button>
                ) : (
                    <StatusBadge status={salary.status} />
                )}
            </TableCell>
            <TableCell className="text-right pr-4">
                <div className="flex items-center justify-end gap-1">
                    {salary.status === "pending" && (
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-6 text-xs shadow-none px-2 text-neutral-600 tracking-tight"
                            onClick={() => onMarkPaid(salary)}
                        >
                            Mark Paid
                        </Button>
                    )}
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
    )
}

// Salary table component
function SalaryTable({
    data,
    onDelete,
    onMarkPaid,
}: {
    data: SalaryDB[]
    onDelete: (id: string) => Promise<void>
    onMarkPaid: (salary: SalaryDB) => void
}) {
    return (
        <Table>
            <TableHeader>
                <TableRow className="bg-neutral-100">
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium pl-4">EMPLOYEE</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">AMOUNT</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">MONTH</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium w-[100px]">STATUS</TableHead>
                    <TableHead className="text-right text-xs uppercase tracking-wide text-muted-foreground font-medium pr-4">ACTIONS</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {data.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            No salary records yet. Click "Add Salary" to create one.
                        </TableCell>
                    </TableRow>
                ) : (
                    data.map((salary) => (
                        <SalaryRow
                            key={salary.id}
                            salary={salary}
                            onDelete={onDelete}
                            onMarkPaid={onMarkPaid}
                        />
                    ))
                )}
            </TableBody>
        </Table>
    )
}

export function SalaryTabContent() {
    const [salaries, setSalaries] = useState<SalaryDB[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [markingPaidSalary, setMarkingPaidSalary] = useState<SalaryDB | null>(null)

    const loadSalaries = async () => {
        try {
            setIsLoading(true)
            const data = await fetchSalariesAction()
            setSalaries(data || [])
        } catch (error) {
            console.error("Error fetching salaries:", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadSalaries()
    }, [])

    const handleSuccess = () => {
        loadSalaries()
    }

    const handleDelete = async (id: string) => {
        try {
            await deleteSalaryAction(id)
            loadSalaries()
        } catch (error) {
            console.error("Error deleting salary:", error)
        }
    }

    const handleMarkPaid = (salary: SalaryDB) => {
        setMarkingPaidSalary(salary)
    }

    if (isLoading) {
        return (
            <div className="flex flex-col gap-2">
                <div className="flex justify-end">
                    <AddSalaryDialog onSuccess={handleSuccess} />
                </div>
                <div className="p-8 text-center text-neutral-500 animate-pulse text-sm tracking-tight">
                    Loading salary records...
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="flex justify-end">
                <AddSalaryDialog onSuccess={handleSuccess} />
            </div>
            <Card className="p-0 overflow-hidden rounded-lg border-none bg-white">
                <SalaryTable
                    data={salaries}
                    onDelete={handleDelete}
                    onMarkPaid={handleMarkPaid}
                />
            </Card>

            {/* Mark as Paid Dialog */}
            {markingPaidSalary && (
                <MarkAsPaidDialog
                    salary={markingPaidSalary}
                    open={!!markingPaidSalary}
                    onOpenChange={(open) => !open && setMarkingPaidSalary(null)}
                    onSuccess={handleSuccess}
                />
            )}
        </div>
    )
}
