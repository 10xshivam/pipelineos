"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { AddSubscriptionDialog } from "@/components/expenses/add-subscription-dialog"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card } from "@/components/ui/card"
import { fetchSubscriptionsAction, deleteSubscriptionAction } from "@/actions/subscription.actions"
import { SubscriptionDB } from "@/types/subscription"
import { IconTrashFilled } from "@tabler/icons-react"

// Subscription row component
function SubscriptionRow({
    subscription,
    onDelete,
}: {
    subscription: SubscriptionDB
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

    const formatCycle = (cycle: string) => {
        return cycle.charAt(0).toUpperCase() + cycle.slice(1)
    }

    const handleDelete = async () => {
        if (confirm(`Are you sure you want to delete "${subscription.name}"?`)) {
            setIsDeleting(true)
            try {
                await onDelete(subscription.id)
            } finally {
                setIsDeleting(false)
            }
        }
    }

    return (
        <TableRow className="group">
            <TableCell className="font-medium pl-4 text-sm text-neutral-600">
                <span>{subscription.name}</span>
            </TableCell>
            <TableCell className="font-mono tracking-tight text-sm text-neutral-700">
                {formatAmount(subscription.amount, subscription.currency)}
            </TableCell>
            <TableCell className="text-sm text-neutral-600">
                {formatCycle(subscription.billing_cycle)}
            </TableCell>
            <TableCell className="text-sm text-neutral-600 font-mono">
                {subscription.next_billing_date}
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

// Subscriptions table component
function SubscriptionsTable({
    data,
    onDelete,
}: {
    data: SubscriptionDB[]
    onDelete: (id: string) => Promise<void>
}) {
    return (
        <Table>
            <TableHeader>
                <TableRow className="bg-neutral-100">
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium pl-4">NAME</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">AMOUNT</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">CYCLE</TableHead>
                    <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium w-[100px]">NEXT BILLING</TableHead>
                    <TableHead className="text-right text-xs uppercase tracking-wide text-muted-foreground font-medium pr-4">ACTIONS</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {data.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            No subscriptions yet. Click "Add Subscription" to create one.
                        </TableCell>
                    </TableRow>
                ) : (
                    data.map((subscription) => (
                        <SubscriptionRow
                            key={subscription.id}
                            subscription={subscription}
                            onDelete={onDelete}
                        />
                    ))
                )}
            </TableBody>
        </Table>
    )
}

export function SubscriptionsTabContent() {
    const [subscriptions, setSubscriptions] = useState<SubscriptionDB[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const loadSubscriptions = async () => {
        try {
            setIsLoading(true)
            const data = await fetchSubscriptionsAction()
            setSubscriptions(data || [])
        } catch (error) {
            console.error("Error fetching subscriptions:", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadSubscriptions()
    }, [])

    const handleSuccess = () => {
        // Refresh data after adding a subscription
        loadSubscriptions()
    }

    const handleDelete = async (id: string) => {
        try {
            await deleteSubscriptionAction(id)
            // Refresh data after deleting
            loadSubscriptions()
        } catch (error) {
            console.error("Error deleting subscription:", error)
        }
    }

    if (isLoading) {
        return (
            <div className="flex flex-col gap-2">
                <div className="flex justify-end">
                    <AddSubscriptionDialog onSuccess={handleSuccess} />
                </div>
                <div className="p-8 text-center text-neutral-500 animate-pulse text-sm tracking-tight">
                    Loading subscriptions...
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="flex justify-end">
                <AddSubscriptionDialog onSuccess={handleSuccess} />
            </div>
            <Card className="p-0 overflow-hidden rounded-lg border-none bg-white">
                <SubscriptionsTable
                    data={subscriptions}
                    onDelete={handleDelete}
                />
            </Card>
        </div>
    )
}
