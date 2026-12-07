import React from 'react'
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/custom/dashboard/app-sidebar";
const DashboardLayout = ({ children }: any) => {
    return (
        <SidebarProvider>
            <AppSidebar />
            <SidebarTrigger />
            <div className="w-full">
                {children}
            </div>
        </SidebarProvider>
    )
}

export default DashboardLayout