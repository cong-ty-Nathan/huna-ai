'use client'
import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { NewCreatedAgent } from './CreateAgent';
import { Button } from '@/components/ui/button';
import { Calendar, CalendarClockIcon, Ellipsis, Pause, Pencil, Play, Trash } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from '@/components/ui/separator';
import AgentEditSheet from './AgentEditSheet';
import AgentChatDrawer from './AgentChatDrawer';
import { toast } from '@/components/ui/toast';
import { resetCurrentSpan } from '@openai/agents';


const MyAgents = () => {
    const [myAgents, setMyAgents] = useState<NewCreatedAgent[] | null>([]);
    const [openEditAgentSheet, setOpenEditAgentSheet] = useState(false);
    const [selectedEditAgent, setSelectedEditAgent] = useState<NewCreatedAgent | null>(null);
    const [openChatDrawer, setOpenChatDrawer] = useState(false);
    const [disable, setDisable] = useState<boolean>(false);
    useEffect(() => {
        fetchAllAgents();
    }, [myAgents])

    const fetchAllAgents = async () => {
        const result = await axios.get('/api/agent/configurate');
        setMyAgents(result.data);
    }
    const deleteAgent = async (agentID: string) => {
        const result = await axios.delete('/api/agent', {
            data: {
                agentID: agentID
            }
        });
        if (result?.data?.status == 200) {
            toast.add({
                type: 'success',
                title: result?.data?.message,
            });
            return;
        } else {
            toast.add({
                type: 'error',
                title: result?.data?.message,
            });
            return;
        }
    }

    const deactiveAgent = async (agentID: string, type: string) => {
        const result = await axios.post('/api/agent', {
            agentID,
            type: type
        });
        if (result?.data?.status == 200) {
            toast.add({
                type: 'success',
                title: result?.data?.message,
            });
        }
        setDisable(true);
    }

    const activeAgent = async (agentID: string, type: string) => {
        

        const result = await axios.post('/api/agent', {
            agentID,
            type: type
        });
        if (result?.data?.status == 200) {
            toast.add({
                type: 'success',
                title: result?.data?.message,
            });
        }
        setDisable(false);
    }
    return (
        <div className='mt-5'>
            <h2 className='font-bold text-xl'>My Agents</h2>
            <p className='text-sm text-muted-foreground mt-1'>Run, Manage and update all the agents you're created!</p>
            <div className='grid grid-cols-2 2xl:grid-cols-3 gap-5 mt-5'>
                {myAgents?.map((agent, index) => (
                    <div className='p-3 border rounded-2xl' key={index}>
                        <div className='flex justify-between items-center'>
                            <img src={agent?.agentImage} alt={agent?.name}
                                width={30}
                                height={30}
                                className='p-2 size-16 border rounded-xl bg-slate-100'
                            />
                            <div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger>
                                        <Button variant={'ghost'} size={'icon'}>
                                            <Ellipsis />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent>
                                        <DropdownMenuGroup>
                                            <DropdownMenuItem onClick={() => activeAgent(agent.agentId, "active")}><Play size={16} /> Run Now</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => deactiveAgent(agent.agentId, "deactive")}><Pause /> Pause</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => { setOpenEditAgentSheet(true), setSelectedEditAgent(agent) }}>
                                                <Pencil /> Edit Agent
                                            </DropdownMenuItem>
                                        </DropdownMenuGroup>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuGroup>
                                            <DropdownMenuItem onClick={() => deleteAgent(agent.agentId)} variant={'destructive'}><Trash /> Delete Agent</DropdownMenuItem>
                                        </DropdownMenuGroup>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>


                        <div className='my-2'>
                            <h2 className='font-bold flex gap-2 items-center'>{agent.name}
                                <span className=' text-normal text-green-600 gb-green-100 px-2 rounded-2xl py-0.5 items-center'>{agent.status}</span></h2>
                            <p className='line-clamp-1 mt-1'>{agent?.description}</p>
                            <div className='flex gap-1 items-center mt-2'>
                                <CalendarClockIcon className='w-4 h-4 text-purple-700' />
                                <p className='text-sx text-muted-foreground'>{agent?.schedule?.frequency}
                                    {agent?.schedule.type == 'recurring' && <span>
                                        at {agent?.schedule?.time}
                                    </span>}

                                </p>

                            </div>
                            <Separator className={'my-3'} />
                            <div className='flex gap-2 w-full'>

                                <Button
                                    onClick={() => activeAgent(agent.agentId, "active")}
                                    variant={'outline'}
                                    className={'bg-slate-700 flex-1 text-white mt-2'}>
                                    Run Agent
                                </Button>
                                <Button
                                    onClick={() => { setOpenChatDrawer(true), setSelectedEditAgent(agent) }}
                                    disabled={disable}
                                    className={'bg-purple-700 flex-1 mt-2'}>
                                    Chat With Agent
                                </Button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            {openEditAgentSheet && (
                <AgentEditSheet
                    agentConfig={selectedEditAgent}
                    setUpdatedAgent={() => fetchAllAgents()}
                    openSheet_={openEditAgentSheet}
                    closeSheet={(v: boolean) => setOpenEditAgentSheet(v)}
                />
            )}

            <AgentChatDrawer
                agent={selectedEditAgent}
                open={openChatDrawer}
                onOpenChange={setOpenChatDrawer}
            />
        </div>
    )
}

export default MyAgents