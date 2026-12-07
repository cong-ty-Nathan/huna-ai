"use client"
import React, { useEffect, useState } from 'react'
import axios from 'axios';
import { useAuth } from "@clerk/nextjs";
import { UserDetailContext } from '@/context/UserDetailContext';
const Provider = ({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) => {
    const [userDetail, setUserDetail] = useState<{
        name?: string | null;
        usageCredits?: number | null;
        agentCredits?: number | null;
    }>();
    const { isLoaded, isSignedIn } = useAuth();
    useEffect(() => {
        if (!isLoaded || !isSignedIn) {
            setUserDetail(undefined);
            return;
        }

        axios.post("/api/users")
            .then((result) => setUserDetail(result.data))
            .catch((error) => console.error("Could not load the signed-in user account", error));
    }, [isLoaded, isSignedIn])
    return (
        <div>
            <UserDetailContext.Provider value={{ userDetail, setUserDetail }}>
                {children}
            </UserDetailContext.Provider>
        </div>
    )
}

export default Provider