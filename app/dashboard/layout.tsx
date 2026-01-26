import React from 'react'
import DashboardLayout from '@/layouts/dashboardLayout'

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <DashboardLayout>{children}</DashboardLayout>
    )
}
