import { Card, CardContent } from "@/components/ui/card"
import { LucideIcon } from "lucide-react"

interface StatCardProps {
    icon: LucideIcon
    label: string
    value: { value: number; symbol: string }
}

export function StatCard({ icon: Icon, label, value }: StatCardProps) {
    return (
        <Card className="p-4 border-none  bg-white rounded-md">
            <CardContent className="flex flex-col gap-3 p-0">
                <div
                    className={`size-10 rounded-sm flex items-center justify-center bg-neutral-200/50`}
                >
                    <Icon className="size-5 text-neutral-500" strokeWidth={2.5} />
                </div>
                <div className="flex flex-col gap-0.5 mt-0.5">
                    <span className="text-[10px] text-muted-foreground uppercase">
                        {label}
                    </span>
                    <span className="text-2xl font-semibold tracking-tighter font-mono text-neutral-600">
                        {value.symbol}{value.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                </div>
            </CardContent>
        </Card>
    )
}