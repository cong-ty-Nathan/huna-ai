"use client"
import { Progress, ProgressIndicator } from "@/components/ui/progress"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenuButton,
} from "@/components/ui/sidebar"
import { UserDetailContext } from "@/context/UserDetailContext"
import { UserButton } from "@clerk/nextjs"

import { AppWindow, Blocks, Bot, CreditCard, Layers, Play, Settings, User } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

import { useContext } from "react"

export function AppSidebar() {
    const path = usePathname();
    const { userDetail } = useContext(UserDetailContext);
    const router = useRouter();
    return (
        <Sidebar>
            <SidebarHeader className="p-4 flex flex-row items-center">
                <Link href="/" className="flex gap-2 items-center">
                    <Image src={"/huna-svg.svg"} alt="huna" width={40} height={40} />
                    <h2 className="text-lg font-bold text-slate-900">Huna AI</h2>
                </Link>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Workspace</SidebarGroupLabel>
                    <SidebarMenuButton onClick={() => router.push('/dashboard')} className={`h-12 gap-3 p-4 hover:bg-slate-100 ${path === "/dashboard" ? `bg-slate-100` : null}`}>
                        <div className="flex h-9 w-9 items-center bg-blue-100 justify-center rounded-lg">
                            <AppWindow className="h-[18px] w-[18px] text-blue-900" />
                        </div>
                        <span>Dashboard</span>
                    </SidebarMenuButton>
                    <SidebarMenuButton onClick={() => router.push('/dashboard/agents')} className={`h-12 gap-3 p-4 hover:bg-slate-100 ${path === "/dashboard/agents" ? `bg-slate-100` : null}`}>
                        <div className="flex h-9 w-9 items-center bg-red-100 justify-center rounded-lg">
                            <Bot className="h-[18px] w-[18px] text-red-900" />
                        </div>
                        <span>Agents</span>
                    </SidebarMenuButton>
                </SidebarGroup>
                <SidebarGroup>
                    <SidebarGroupLabel>Account</SidebarGroupLabel>
                    <SidebarMenuButton onClick={() => router.push('/dashboard/billing')} className={`h-12 gap-3 p-4 hover:bg-slate-100 ${path === "/dashboard/billing" ? `bg-slate-100` : null}`}>
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100">
                            <CreditCard className="h-[18px] w-[18px] text-emerald-900" />
                        </div>
                        <span>Billing</span>
                    </SidebarMenuButton>
                </SidebarGroup>

            </SidebarContent>
            <SidebarFooter>
                <div className="p-2 rounded-lg border bg-purple-100 flex gap-2 flex-col">
                    <h3 className="flex justify-between items-center">Agents<span>{userDetail?.agentCredits}</span></h3>
                    <h3 className="flex justify-between items-center">Credits<span>{userDetail?.usageCredits}</span></h3>
                    <Progress value={66} />
                </div>
                <div className="flex p-2 items-center mt-2 gap-2.5">
                    <UserButton />
                    <h2>{userDetail?.name}</h2>
                </div>
            </SidebarFooter>
        </Sidebar>
    )
}