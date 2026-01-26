"use client"

import { Button } from "@/components/ui/button"
import { logout } from "@/services/auth.service"
import { useRouter } from "next/navigation"

export function LogoutButton() {
    const router = useRouter()

    const handleLogout = async () => {
        await logout()
        router.push("/login")
    }

    return <Button onClick={handleLogout}>Logout</Button>
}
