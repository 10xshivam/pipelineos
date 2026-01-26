"use client"

import { CurrenciesSection } from "@/components/setting/currencies-section"
import { AccountsSection } from "@/components/setting/accounts-section"

export default function SettingsPageView() {
    return (
        <div className="px-4 flex flex-col min-h-screen bg-muted/30">
            {/* Header */}
            <div className="flex gap-0.5 border-b-[1.5px] h-16 items-center pl-0.5 py-2">
                <h2 className="text-[1.4rem] font-semibold tracking-tighter text-neutral-500">Settings</h2>
            </div>
            <div className="flex flex-col gap-7 py-4">
                {/* Currencies Section */}
                <CurrenciesSection />

                {/* Accounts Section */}
                <AccountsSection />
            </div>
        </div>
    )
}
