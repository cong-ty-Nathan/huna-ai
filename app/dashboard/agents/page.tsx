import React from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import CreateAgent from '@/components/custom/agents/CreateAgent'
import MyAgents from '@/components/custom/agents/MyAgents'
const page = () => {
    return (
        <div className='w-full flex justify-center'>
            <div className="w-full max-w-3xl px6 pt-28 pb-16">
                <Tabs defaultValue="account" className="w-full">
                    <TabsList>
                        <TabsTrigger value="create-agent">Create Agent</TabsTrigger>
                        <TabsTrigger value="my-agents">My Agents</TabsTrigger>
                    </TabsList>
                    <TabsContent value="create-agent">
                        <CreateAgent />
                    </TabsContent>
                    <TabsContent value="my-agents">
                        <MyAgents />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}

export default page