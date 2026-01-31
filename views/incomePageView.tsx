"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PipelineTabContent } from "@/components/income/pipeline-tab-content"
import { AcceptedTabContent } from "@/components/income/accepted-tab-content"
import { RealIncomeTabContent } from "@/components/income/real-income-tab-content"
import { RejectedTabContent } from "@/components/income/rejected-tab-content"
import { ClosedTabContent } from "@/components/income/closed-tab-content"

export default function IncomePageView() {
    return (
        <div className="px-4 flex flex-col min-h-screen bg-muted/30">
            {/* Header */}
            <div className="flex flex-col md:flex-row gap-0.5 md:gap-2 border-b-[1.5px] min-h-16 items-start md:items-center pl-0.5 py-4 md:py-2">
                <h2 className="text-[1.4rem] font-semibold tracking-tighter text-neutral-500">Income Management</h2>
            </div>

            {/* Tabs Section */}
            <Tabs defaultValue="pipeline" className="w-full py-5">
                <div className="flex items-center justify-between overflow-x-auto pb-2">
                    <TabsList className="h-10 p-1 gap-1.5 border border-neutral-300 w-fit">
                        <TabsTrigger value="pipeline" className="px-2.5 data-[state=active]:shadow-none data-[state=active]:border data-[state=active]:border-neutral-300 text-neutral-500 data-[state=active]:text-neutral-700 tracking-tight text-xs">Pipeline</TabsTrigger>
                        <TabsTrigger value="accepted" className="px-2.5 data-[state=active]:shadow-none data-[state=active]:border data-[state=active]:border-neutral-300 text-neutral-500 data-[state=active]:text-neutral-700 tracking-tight text-xs">Accepted</TabsTrigger>
                        <TabsTrigger value="real-income" className="px-2.5 data-[state=active]:shadow-none data-[state=active]:border data-[state=active]:border-neutral-300 text-neutral-500 data-[state=active]:text-neutral-700 tracking-tight text-xs">Real Income</TabsTrigger>
                        <TabsTrigger value="rejected" className="px-2.5 data-[state=active]:shadow-none data-[state=active]:border data-[state=active]:border-neutral-300 text-neutral-500 data-[state=active]:text-neutral-700 tracking-tight text-xs">Rejected</TabsTrigger>
                        <TabsTrigger value="closed" className="px-2.5 data-[state=active]:shadow-none data-[state=active]:border data-[state=active]:border-neutral-300 text-neutral-500 data-[state=active]:text-neutral-700 tracking-tight text-xs">Closed</TabsTrigger>
                    </TabsList>
                </div>

                {/* Pipeline Tab Content */}
                <TabsContent value="pipeline">
                    <PipelineTabContent />
                </TabsContent>

                {/* Accepted Tab Content */}
                <TabsContent value="accepted">
                    <AcceptedTabContent />
                </TabsContent>

                {/* Real Income Tab Content */}
                <TabsContent value="real-income">
                    <RealIncomeTabContent />
                </TabsContent>

                {/* Rejected Tab Content */}
                <TabsContent value="rejected" className="mt-4">
                    <RejectedTabContent />
                </TabsContent>

                {/* Closed Tab Content */}
                <TabsContent value="closed" className="mt-4">
                    <ClosedTabContent />
                </TabsContent>
            </Tabs>
        </div>
    )
}

