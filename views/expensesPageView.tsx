"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SubscriptionsTabContent } from "@/components/expenses/subscriptions-tab-content";
import { OneTimeExpenseTabContent } from "@/components/expenses/one-time-expense-tab-content";
import { SalaryTabContent } from "@/components/expenses/salary-tab-content";

export default function ExpensesPageView() {
    return (
        <div className="px-4 flex flex-col min-h-screen bg-muted/30">
            {/* Header */}
            <div className="flex flex-col md:flex-row gap-0.5 md:gap-2 border-b-[1.5px] min-h-16 items-start md:items-center pl-0.5 py-4 md:py-2">
                <h2 className="text-[1.4rem] font-semibold tracking-tighter text-neutral-500">Expense Management</h2>
            </div>

            {/* Tabs Section */}
            <Tabs defaultValue="subscriptions" className="w-full py-5">
                <div className="flex items-center justify-between overflow-x-auto pb-2">
                    <TabsList className="h-10 p-1 gap-1.5 border border-neutral-300 w-fit">
                        <TabsTrigger value="subscriptions" className="px-2.5 data-[state=active]:shadow-none data-[state=active]:border data-[state=active]:border-neutral-300 text-neutral-500 data-[state=active]:text-neutral-700 tracking-tight text-xs">Subscriptions</TabsTrigger>
                        <TabsTrigger value="one-time" className="px-2.5 data-[state=active]:shadow-none data-[state=active]:border data-[state=active]:border-neutral-300 text-neutral-500 data-[state=active]:text-neutral-700 tracking-tight text-xs">One-Time</TabsTrigger>
                        <TabsTrigger value="salaries" className="px-2.5 data-[state=active]:shadow-none data-[state=active]:border data-[state=active]:border-neutral-300 text-neutral-500 data-[state=active]:text-neutral-700 tracking-tight text-xs">Salaries</TabsTrigger>
                    </TabsList>
                </div>

                {/* Subscriptions Tab Content */}
                <TabsContent value="subscriptions">
                    <SubscriptionsTabContent />
                </TabsContent>

                {/* One Time Tab Content */}
                <TabsContent value="one-time">
                    <OneTimeExpenseTabContent />
                </TabsContent>

                {/* Salaries Tab Content */}
                <TabsContent value="salaries">
                    <SalaryTabContent />
                </TabsContent>
            </Tabs>
        </div>
    )
}