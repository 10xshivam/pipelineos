import { Card, CardContent } from "@/components/ui/card"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

import { StatCard } from "@/components/stat-cards"
import { fetchDashboardAction } from "@/actions/dashboard.actions"
import { typeLabels } from "@/constants/dashboard"
import { formatBalance } from "@/lib/formatBalance"
import { IconBuildingBank, IconCalculator, IconChartDonut, IconClock, IconGitPullRequestClosed, IconRepeat, IconShoppingCart, IconSquareRoundedCheck, IconUsers } from '@tabler/icons-react';
import { unstable_noStore } from "next/cache"

export default async function DashboardPage() {
    unstable_noStore()
    const data = await fetchDashboardAction()

    return (
        <div className="px-4 flex flex-col min-h-screen bg-muted/30">
            {/* Header */}
            <div className="flex flex-col md:flex-row gap-0.5 md:gap-2 border-b-[1.5px] min-h-16 items-start md:items-center pl-0.5 py-4 md:py-2">
                <h1 className="text-[1.4rem] font-semibold tracking-tighter text-neutral-500">Financial Overview</h1>
            </div>

            <div className="flex flex-col gap-7 py-4">
                {/* Income Section */}
                <section className="flex flex-col gap-2">
                    <h2 className="font-medium tracking-tighter text-neutral-400">Income</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        <StatCard
                            icon={IconGitPullRequestClosed}
                            label="Pipeline Income"
                            value={data.income.pipeline}
                        />
                        <StatCard
                            icon={IconClock}
                            label="Accepted / Holding"
                            value={data.income.accepted}
                        />
                        <StatCard
                            icon={IconSquareRoundedCheck}
                            label="Real Income"
                            value={data.income.real}
                        />
                    </div>
                </section>

                {/* Expenses Section */}
                <section className="flex flex-col gap-2">
                    <h2 className="font-medium tracking-tighter text-neutral-400">Expenses</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                        <StatCard
                            icon={IconRepeat}
                            label="Subscriptions"
                            value={data.expenses.subscriptions}
                        />
                        <StatCard
                            icon={IconShoppingCart}
                            label="One Time"
                            value={data.expenses.oneTime}
                        />
                        <StatCard
                            icon={IconUsers}
                            label="Salaries"
                            value={data.expenses.salaries}
                        />
                        <StatCard
                            icon={IconCalculator}
                            label="Total Expenses"
                            value={data.expenses.total}
                        />
                    </div>
                </section>

                {/* Summary Section */}
                <section className="flex flex-col gap-2">
                    <h2 className="font-medium tracking-tighter text-neutral-400">Summary</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card className="p-4 bg-white border-none rounded-lg">
                            <CardContent className="flex flex-col gap-4 p-0">
                                <div className="flex items-center gap-2">
                                    <div className="w-10 h-10 rounded-md flex items-center justify-center bg-neutral-200/50">
                                        <IconChartDonut className="w-5 h-5 text-neutral-500" strokeWidth={2.5} />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium text-muted-foreground uppercase tracking-tight">
                                            Net Income
                                        </span>
                                        <span className="text-[11px] text-muted-foreground/60 ">
                                            Real income minus total expenses
                                        </span>
                                    </div>
                                </div>
                                <span className={`text-2xl font-semibold font-mono tracking-tighter ${data.summary.netIncome.value >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {data.summary.netIncome.symbol}{data.summary.netIncome.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                            </CardContent>
                        </Card>
                        <Card className="p-4 border-none bg-white rounded-lg">
                            <CardContent className="flex flex-col gap-4 p-0">
                                <div className="flex items-center gap-2">
                                    <div className="w-10 h-10 rounded-md flex items-center justify-center bg-neutral-200/50">
                                        <IconBuildingBank className="w-5 h-5 text-neutral-500" strokeWidth={2.5} />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium text-muted-foreground uppercase tracking-tight">
                                            Total Accounts
                                        </span>
                                        <span className="text-[11px] text-muted-foreground/60">
                                            Active bank accounts
                                        </span>
                                    </div>
                                </div>
                                <span className="text-2xl font-semibold font-mono tracking-tighter text-neutral-600 ">
                                    {data.summary.totalAccounts}
                                </span>
                            </CardContent>
                        </Card>
                    </div>
                </section>

                {/* Accounts Table Section */}
                <section className="flex flex-col gap-2">
                    <h2 className="font-medium tracking-tighter text-neutral-400">Accounts</h2>
                    <Card className="p-0 overflow-hidden rounded-lg border-none bg-white ">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-neutral-100">
                                        <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium pl-4">
                                            Account Name
                                        </TableHead>
                                        <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
                                            Type
                                        </TableHead>
                                        <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium">
                                            Currency
                                        </TableHead>
                                        <TableHead className="text-xs uppercase tracking-wide text-muted-foreground font-medium text-right pr-4">
                                            Balance
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {data.accounts.map((account) => (
                                        <TableRow key={account.id}>
                                            <TableCell className="font-medium pl-4 text-sm text-neutral-600">{account.name}</TableCell>
                                            <TableCell>
                                                <span className="text-neutral-500 text-sm">
                                                    {typeLabels[account.type] || account.type}
                                                </span>
                                            </TableCell>
                                            <TableCell className="font-mono tracking-tight pl-5 text-sm text-neutral-700">{account.currency}</TableCell>
                                            <TableCell className="text-right font-medium pr-4 text-sm font-mono tracking-tighter text-neutral-600">
                                                {formatBalance(account.balance, account.currency)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {data.accounts.length === 0 && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={4}
                                                className="text-center text-muted-foreground py-8"
                                            >
                                                No accounts found
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </Card>
                </section>
            </div>
        </div>
    )
}
