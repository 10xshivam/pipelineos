"use client"

import { useState, useEffect } from "react"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AddAccountDialog } from "@/components/setting/add-account-dialog"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { fetchAccountsAction, deleteAccountAction } from "@/actions/account.actions"
import { AccountDB } from "@/types/account"
import { Card } from "../ui/card"
import { IconTrashFilled } from "@tabler/icons-react"

// Account type display labels
const typeLabels: Record<string, string> = {
    bank: "Bank",
    cash: "Cash",
    credit_card: "Credit Card",
}

// Account row component
function AccountRow({
    account,
    onDelete,
}: {
    account: AccountDB
    onDelete: (id: string) => Promise<void>
}) {
    const [isDeleting, setIsDeleting] = useState(false)

    const formatBalance = (balance: number, currency: string) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: currency,
            minimumFractionDigits: 2,
        }).format(balance)
    }

    const handleDelete = async () => {
        if (confirm(`Are you sure you want to delete "${account.name}"?`)) {
            setIsDeleting(true)
            try {
                await onDelete(account.id)
            } catch (error: any) {
                alert(error.message || "Failed to delete account")
            } finally {
                setIsDeleting(false)
            }
        }
    }

    return (
        <TableRow className="group">
            <TableCell className="font-medium pl-4 text-sm text-neutral-600">
                {account.name}
            </TableCell>
            <TableCell className="text-neutral-500 text-sm">
                {typeLabels[account.type] || account.type}
            </TableCell>
            <TableCell className="font-mono tracking-tight pl-5 text-sm text-neutral-700">
                {account.currency}
            </TableCell>
            <TableCell className="font-medium text-sm font-mono tracking-tighter text-neutral-600">
                {formatBalance(account.balance, account.currency)}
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

// Accounts table component
function AccountsTable({
    data,
    onDelete,
}: {
    data: AccountDB[]
    onDelete: (id: string) => Promise<void>
}) {
    return (
        <Table>
            <TableHeader>
                <TableRow className="bg-neutral-100">
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium pl-4">NAME</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">TYPE</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium  ">CURRENCY</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">BALANCE</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium text-right pr-4">ACTIONS</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {data.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            No accounts yet. Click "Add Account" to create one.
                        </TableCell>
                    </TableRow>
                ) : (
                    data.map((account) => (
                        <AccountRow
                            key={account.id}
                            account={account}
                            onDelete={onDelete}
                        />
                    ))
                )}
            </TableBody>
        </Table>
    )
}

export function AccountsSection() {
    const [accounts, setAccounts] = useState<AccountDB[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const loadAccounts = async () => {
        try {
            setIsLoading(true)
            const data = await fetchAccountsAction()
            setAccounts(data || [])
        } catch (error) {
            console.error("Error fetching accounts:", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadAccounts()
    }, [])

    const handleSuccess = () => {
        loadAccounts()
    }

    const handleDelete = async (id: string) => {
        try {
            await deleteAccountAction(id)
            loadAccounts()
        } catch (error) {
            console.error("Error deleting account:", error)
            throw error
        }
    }

    return (
        <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <h2 className="font-medium tracking-tight text-neutral-400">Accounts</h2>
                <AddAccountDialog onSuccess={handleSuccess} />
            </div>

            {isLoading ? (
                <div className="p-8 text-center text-neutral-500 animate-pulse text-sm tracking-tight">
                    Loading accounts...
                </div>
            ) : (
                <Card className="p-0 overflow-hidden rounded-lg border-none bg-white">
                    <div className="overflow-x-auto">
                        <AccountsTable
                            data={accounts}
                            onDelete={handleDelete}
                        />
                    </div>
                </Card>
            )}
        </section>
    )
}
