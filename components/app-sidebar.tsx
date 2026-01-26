"use client"

import * as React from "react"
import {
    BarChart3,
    LayoutDashboard,
    LogOut,
    Settings,
    TrendingDown,
    TrendingUp,
} from "lucide-react"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem
} from "@/components/ui/sidebar"
import { usePathname } from "next/navigation"
import { logout } from "@/services/auth.service"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { IconCashBanknoteFilled, IconLayoutAlignLeftFilled, IconLayoutDashboardFilled, IconPresentationAnalyticsFilled, IconReceiptDollarFilled, IconSettingsFilled } from '@tabler/icons-react';

const navMain = [
    { title: "Dashboard", url: "/dashboard", icon: IconLayoutDashboardFilled  },
    { title: "Income", url: "/dashboard/income", icon: IconCashBanknoteFilled },
    { title: "Expenses", url: "/dashboard/expenses", icon: IconReceiptDollarFilled },
    { title: "Analytics", url: "/dashboard/analytics", icon: IconPresentationAnalyticsFilled },
    { title: "Settings", url: "/dashboard/settings", icon: IconSettingsFilled },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const pathname = usePathname()
    const router = useRouter()

    const handleLogout = async () => {
        await logout()
        router.push("/login")
    }

    return (
        <Sidebar {...props} className="px-2 bg-sidebar">
            <SidebarHeader className="border-b px-0 border-neutral-200">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            className="
                                flex items-center justify-center gap-2 px-8 py-3 font-sans text-base font-semibold text-blue-100 hover:text-white tracking-tight rounded-lg h-12 bg-gradient-to-b from-blue-500 to-blue-600 shadow-[inset_0_4px_6px_rgba(255,255,255,0.4),inset_0_-4px_6px_rgba(255,255,255,0.2),inset_0_0_0_1px_rgba(255,255,255,0.1)]
                            "
                        >
                            OceanLab Technology
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup className="px-0">
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {navMain.map((item) => (
                                <SidebarMenuItem key={item.title} >
                                    <SidebarMenuButton asChild isActive={pathname === item.url} className="h-9  text-neutral-500 data-[active=true]:bg-neutral-200/55 rounded-md data-[active=true]:text-neutral-700 data-[active=true]:border-[1.3px] data-[active=true]:border-neutral-300 tracking-tight hover:bg-neutral-200/55 hover:text-neutral-700">
                                        <Link href={item.url}>
                                            {item.icon && (
                                                <item.icon className="!size-4.5" />
                                            )}
                                            <span className="">{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t px-0">
                <SidebarMenuButton onClick={handleLogout} className="hover:bg-transparent border-[1.3px] text-neutral-500 border-neutral-200 h-10 rounded-lg flex justify-center items-center gap-2 hover:text-neutral-700 hover:border-neutral-300">
                    <IconLayoutAlignLeftFilled strokeWidth={2.5} className="!size-5" />
                    <span className="font-medium ">Logout</span>
                </SidebarMenuButton>
            </SidebarFooter>
        </Sidebar>
    )
}