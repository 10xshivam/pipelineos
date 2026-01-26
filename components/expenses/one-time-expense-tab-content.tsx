"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { AddOneTimeExpenseDialog } from "@/components/expenses/add-one-time-expense-dialog"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card } from "@/components/ui/card"
import { fetchOneTimeExpensesAction, deleteOneTimeExpenseAction } from "@/actions/one-time-expense.actions"
import { OneTimeExpenseDB } from "@/types/one-time-expense"
import { IconTrashFilled } from "@tabler/icons-react"

// One-Time Expense row component
function OneTimeExpenseRow({
    expense,
    onDelete,
}: {
    expense: OneTimeExpenseDB
    onDelete: (id: string) => Promise<void>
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
        if (confirm(`Are you sure you want to delete "${expense.description}"?`)) {
            setIsDeleting(true)
            try {
                await onDelete(expense.id)
            } finally {
                setIsDeleting(false)
            }
        }
    }

    return (
        <TableRow className="group">
            <TableCell className="font-medium pl-4 text-sm text-neutral-600">
                <span>{expense.description}</span>
            </TableCell>
            <TableCell className="font-mono tracking-tight text-sm text-neutral-700">
                {formatAmount(expense.amount, expense.currency)}
            </TableCell>
            <TableCell className="text-sm text-neutral-600">
                {expense.category}
            </TableCell>
            <TableCell className="text-sm text-neutral-600 font-mono">
                {expense.expense_date}
            </TableCell>
            <TableCell className="text-right pr-4">
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={handleDelete}
                    disabled={isDeleting}
                >
                    <IconTrashFilled className="h-3.5 w-3.5" />
                </Button>
            </TableCell>
        </TableRow>
    )
}

// One-Time Expenses table component
function OneTimeExpensesTable({
    data,
    onDelete,
}: {
    data: OneTimeExpenseDB[]
    onDelete: (id: string) => Promise<void>
}) {
    return (
        <Table>
            <TableHeader>
                <TableRow className="bg-neutral-100">
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium pl-4">DESCRIPTION</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">AMOUNT</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">CATEGORY</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium w-[100px]">DATE</TableHead>
                    <TableHead className="text-right text-xs uppercase tracking-wide text-muted-foreground font-medium pr-4">ACTIONS</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {data.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            No one-time expenses yet. Click "Add One-Time Expense" to create one.
                        </TableCell>
                    </TableRow>
                ) : (
                    data.map((expense) => (
                        <OneTimeExpenseRow
                            key={expense.id}
                            expense={expense}
                            onDelete={onDelete}
                        />
                    ))
                )}
            </TableBody>
        </Table>
    )
}

export function OneTimeExpenseTabContent() {
    const [expenses, setExpenses] = useState<OneTimeExpenseDB[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const loadExpenses = async () => {
        try {
            setIsLoading(true)
            const data = await fetchOneTimeExpensesAction()
            setExpenses(data || [])
        } catch (error) {
            console.error("Error fetching one-time expenses:", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadExpenses()
    }, [])

    const handleSuccess = () => {
        // Refresh data after adding an expense
        loadExpenses()
    }

    const handleDelete = async (id: string) => {
        try {
            await deleteOneTimeExpenseAction(id)
            // Refresh data after deleting
            loadExpenses()
        } catch (error) {
            console.error("Error deleting one-time expense:", error)
        }
    }

    if (isLoading) {
        return (
            <div className="flex flex-col gap-2">
                <div className="flex justify-end">
                    <AddOneTimeExpenseDialog onSuccess={handleSuccess} />
                </div>
                <div className="p-8 text-center text-neutral-500 animate-pulse text-sm tracking-tight">
                    Loading one-time expenses...
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="flex justify-end">
                <AddOneTimeExpenseDialog onSuccess={handleSuccess} />
            </div>
            <Card className="p-0 overflow-hidden rounded-lg border-none bg-white">
                <OneTimeExpensesTable
                    data={expenses}
                    onDelete={handleDelete}
                />
            </Card>
        </div>
    )
}
