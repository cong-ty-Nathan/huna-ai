'use client'
import React, { useEffect, useState } from 'react'
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import Image from 'next/image'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { CalendarDays, FileText, Link, Loader2, Plus, Shuffle, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { NewCreatedAgent } from './CreateAgent'
import { toast } from '@/components/ui/toast'
import axios from 'axios'




type Props = {
    children?: any,
    agentConfig: NewCreatedAgent | null,
    openSheet_?: boolean,
    closeSheet?: any,
    setUpdatedAgent: any,

}
type EditableTool = {
    name: string,
    connected: boolean,
    slug: string,
    logo: string,
}


const AgentEditSheet = ({ setUpdatedAgent, children, agentConfig, openSheet_ = false, closeSheet }: Props) => {
    const [draftAgent, setDraftAgent] = useState<NewCreatedAgent | null>(agentConfig);
    const [newSkill, setNewSkill] = useState<string>('');
    const [tools, setTools] = useState<EditableTool[]>([]);
    const [loadingTools, setLoadingTools] = useState<boolean>(false);
    const [openSheet, setOpenSheet] = useState(openSheet_);
    const [disconectToolLoading, setDisconectToolLoading] = useState<boolean>(false);
    useEffect(() => {
        setDraftAgent(agentConfig);
        agentConfig && getTools();
    }, [agentConfig]);

    // const toggleToolConnection = (toolName: EditableTool) => {
    //     setConnectedTools((currentTools) =>
    //         currentTools.some((tool) => tool.name === toolName.name)
    //             ? currentTools.filter((tool) => tool !== toolName)
    //             : [...currentTools, toolName]
    //     );
    // }
    const getTools = async () => {
        setLoadingTools(true);
        const result = await axios.get('/api/agent/tools?agentId=' + agentConfig?.agentId);
        console.log('tools', result?.data);
        setTools(result.data);
        setLoadingTools(false);
    }

    const suffleImage = () => {
        const randomSeed = crypto.randomUUID();
        const newImage = 'https://api.dicebear.com/10.x/clay/svg?tags=animation&seed=' + randomSeed;
        setDraftAgent((prev) => prev ? { ...prev, agentImage: newImage } : prev);
    }

    const updateDraft = (key: string, value: any) => {
        setDraftAgent((prev) => prev ? { ...prev, [key]: value } : prev);
    }

    const updateSchedule = (key: string, value: string) => {
        setDraftAgent((prev) => {
            if (!prev) return prev;
            const currentSchedule = prev.schedule;
            return {
                ...prev,
                schedule: {
                    ...currentSchedule,
                    [key]: value,
                },
            };
        });
    }

    const handleAddSkill = () => {
        const trimmedSkill = newSkill.trim();
        if (!trimmedSkill || !draftAgent) return;

        const currentSkills = draftAgent?.skills ?? [];
        if (!currentSkills.includes(trimmedSkill)) {
            updateDraft('skills', [...currentSkills, trimmedSkill]);
        }

    }

    const handleRemoveSkill = (skillToRemove: string) => {
        if (!draftAgent) return;
        const currentSkills = draftAgent.skills ?? [];
        updateDraft(
            'skills',
            currentSkills.filter((skill) => skill !== skillToRemove)
        );
    }

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        //save to DB as well
        const result = await axios.put('/api/agent/configurate', {
            ...draftAgent
        });
        console.log(result?.data);
        if (result?.data?.error) {
            toast.add({
                type: 'error',
                title: result?.data?.error,
            });
            return;
        }

        //update Updated Agent to parent
        setUpdatedAgent(draftAgent);

        toast.add({
            type: 'success',
            title: "Agent updated",
        });
        setOpenSheet(false);
        closeSheet && closeSheet(false);
    }

    const connectedTools = tools.filter((tool) => tool.connected == true);

    const connectTool = async (slug: string) => {
        const result = await axios.post('/api/agent/tools/connect', {
            agentId: agentConfig?.agentId ?? '',
            toolSlug: slug
        });
        console.log(result.data);
        window.open(result?.data?.redirectUrl, '_blank');
    }

    const disconnectTool = async (slug: string) => {
        setDisconectToolLoading(true);
        const result = await axios.delete('/api/agent/tools/connect', {
            data: {
                agentId: agentConfig?.agentId ?? '',
                toolSlug: slug
            }
        });

        if (result.data.error) {
            toast.add({
                type: 'error',
                title: result?.data?.error,
            });
            setDisconectToolLoading(false);
            return;
        }

        toast.add({
            type: 'success',
            title: "Tool disconnected",
        })
        setDisconectToolLoading(false);
        setOpenSheet(false);
        closeSheet(false);
    }

    return (
        <div>
            <Sheet open={openSheet} onOpenChange={(value) => { setOpenSheet(value); closeSheet(value) }}>
                <SheetTrigger>{children}</SheetTrigger>
                <SheetContent>
                    <form onSubmit={handleSubmit} className='flex h-full min-h-0 flex-col overflow-hidden'>
                        <SheetHeader className='shrink-0 border-b py-4'>
                            <div className='flex items-center gap-2.5'>
                                <div>
                                    <Image src={'/huna-svg.svg'} alt='logo' width={40} height={40} />
                                </div>
                                <div>
                                    <SheetTitle>Edit Agent</SheetTitle>
                                    <SheetDescription>Update how this agent loop, works and more</SheetDescription>
                                </div>
                            </div>
                        </SheetHeader>

                        <ScrollArea className='min-h-0 flex-1 overflow-hidden p-5'>
                            {/* Agent Image */}
                            <section className='flex gap-3 items-center border rounded-2xl bg-gray-50 p-3'>
                                <div>
                                    <img
                                        className='bg-slate-100 border rounded-2xl size-20 p-2'
                                        src={draftAgent?.agentImage}
                                        alt={draftAgent?.name ?? ''}
                                        width={88}
                                        height={88}
                                    />
                                </div>
                                <div className='space-y-2'>
                                    <p className='font-medium'>Agent Image</p>
                                    <p className='text-xs text-muted-foreground'>Shuffle to generate new look</p>
                                    <Button onClick={suffleImage} variant={'outline'}>
                                        <Shuffle /> Shuffle Image
                                    </Button>
                                </div>
                            </section>

                            {/* Agent Name */}
                            <div className='space-y-2 mt-4'>
                                <label className='text-sm font-medium'>Agent Name</label>
                                <Input
                                    value={draftAgent?.name ?? ''}
                                    onChange={(event) => updateDraft('name', event.target.value)}
                                    placeholder='Give your agent name'
                                    required
                                    className='mt-1'
                                />
                            </div>

                            {/* Objective */}
                            <div className="space-y-2 mt-4">
                                <label className='text-sm font-medium'>Objective</label>
                                <Textarea
                                    value={draftAgent?.objective ?? ''}
                                    onChange={(event) => updateDraft('objective', event.target.value)}
                                    className='mt-1'
                                />
                            </div>

                            {/* Instructions */}
                            <div className="space-y-2 mt-4">
                                <label className='text-sm font-medium'>Instructions</label>
                                <Textarea
                                    value={draftAgent?.instructions ?? ''}
                                    onChange={(event) => updateDraft('instructions', event.target.value)}
                                    className='mt-1 font-mono text-xs'
                                    rows={4}
                                />
                            </div>

                            {/* 1. SCHEDULE */}
                            <section className='border rounded-2xl p-4 mt-4 space-y-4'>
                                <div>
                                    <h3 className='font-medium text-base'>Schedule</h3>
                                    <p className='text-xs text-muted-foreground'>
                                        Choose when and how often this agent runs.
                                    </p>
                                </div>

                                <div className='grid grid-cols-2 gap-3'>
                                    <div className='space-y-1.5'>
                                        <label className='text-sm font-medium'>Run type</label>
                                        <Select
                                            value={draftAgent?.schedule?.type ?? 'cron'}
                                            onValueChange={(value) => {
                                                setDraftAgent((prev: any) => ({
                                                    ...prev,
                                                    schedule: {
                                                        ...prev?.schedule,
                                                        type: value,
                                                    },
                                                }));
                                            }}
                                        >
                                            <SelectTrigger className='w-full'>
                                                <SelectValue placeholder="Select run type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="once">once</SelectItem>
                                                <SelectItem value="recurring">recurring</SelectItem>
                                                <SelectItem value="cron">cron</SelectItem>
                                                <SelectItem value="manual">manual</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className='space-y-1.5'>
                                        <label className='text-sm font-medium'>Time</label>
                                        <Input
                                            type="time"
                                            value={draftAgent?.schedule?.time ?? '08:58'}
                                            onChange={(e) => updateSchedule('time', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className='space-y-1.5'>
                                    <label className='text-sm font-medium'>Frequency</label>

                                    <Select
                                        value={draftAgent?.schedule?.frequency ?? 'daily'}
                                        onValueChange={(value) => {
                                            setDraftAgent((prev: any) => ({
                                                ...prev,
                                                schedule: {
                                                    ...prev?.schedule,
                                                    frequency: value,
                                                },
                                            }));
                                        }}
                                    >
                                        <SelectTrigger className='w-full'>
                                            <SelectValue placeholder="Select frequency" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="hourly">hourly</SelectItem>
                                            <SelectItem value="daily">daily</SelectItem>
                                            <SelectItem value="weekly">weekly</SelectItem>
                                            <SelectItem value="monthly">monthly</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </section>

                            {/* 2. SKILLS */}
                            <section className='mt-4 space-y-3'>
                                <div>
                                    <h3 className='font-medium text-base'>Skills</h3>
                                    <p className='text-xs text-muted-foreground'>
                                        Add or remove capabilities this agent should use.
                                    </p>
                                </div>

                                <div className='border rounded-2xl p-3 flex flex-wrap gap-2 min-h-[56px]'>
                                    {(draftAgent?.skills && draftAgent.skills.length > 0) ? (
                                        draftAgent.skills.map((skill, index) => (
                                            <span
                                                key={`${skill}-${index}`}
                                                className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-sm font-medium text-gray-800'
                                            >
                                                {skill}
                                                <Button
                                                    variant='ghost'
                                                    onClick={() => handleRemoveSkill(skill)}
                                                    className='text-gray-400 hover:text-gray-700 cursor-pointer'
                                                >
                                                    <X className='size-3.5' />
                                                </Button>
                                            </span>
                                        ))
                                    ) : (
                                        <span className='text-xs text-muted-foreground self-center'>
                                            No skills added yet.
                                        </span>
                                    )}
                                </div>

                                <div className='flex items-center gap-2'>
                                    <Input
                                        value={newSkill}
                                        onChange={(e) => setNewSkill(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleAddSkill();
                                            }
                                        }}
                                        placeholder='Add a skill'
                                    />
                                    <Button

                                        variant={'outline'}
                                        onClick={handleAddSkill}
                                        className='shrink-0'
                                    >
                                        <Plus className='size-4 mr-1' /> Add
                                    </Button>
                                </div>
                            </section>

                            {/* Connected Tools */}
                            <section className='mt-5 space-y-3'>
                                <div className="p-2 border rounded-2xl">
                                    <h3 className='font-medium text-base'>Connected Tools</h3>
                                    <p className='text-xs text-muted-foreground'>{connectedTools.length} of {tools.length} connected</p>
                                </div>

                                <div className='space-y-2'>
                                    {loadingTools ? (
                                        <div className='flex items-center justify-center py-4'>
                                            <p className='text-sm text-muted-foreground'>Loading tools...</p>
                                        </div>
                                    ) : (
                                        tools.map((item) => {
                                            // const isConnected = connectedTools.includes(item);

                                            return (
                                                <div
                                                    key={item?.slug}
                                                    className='flex items-center justify-between gap-3 rounded-2xl border p-3'
                                                >
                                                    <div className='flex min-w-0 items-center gap-3'>
                                                        {/* <span className='flex size-10 shrink-0 items-center justify-center rounded-xl border bg-gray-50 text-muted-foreground'>
                                                        <Link className='size-5' />
                                                    </span> */}
                                                        <img src={item?.logo} alt={item?.name} className='size-10 rounded-lg' />
                                                        <div className='min-w-0'>
                                                            <p className='truncate text-sm font-medium'>{item?.name}</p>
                                                            {/* <p className='text-xs text-muted-foreground'>
                                                            {isConnected ? 'Connected' : 'Not connected'}
                                                        </p> */}
                                                        </div>
                                                    </div>
                                                    <Button

                                                        onClick={() => item.connected ? disconnectTool(item?.slug) : connectTool(item?.slug)}
                                                        size='sm'
                                                        disabled={disconectToolLoading}
                                                        variant={item?.connected ? 'outline' : 'default'}
                                                        className={`shrink-0 ${item?.connected ? '' : 'bg-black text-white hover:bg-black/90'}`}
                                                    >
                                                        {disconectToolLoading && <Loader2 className='size-4 mr-2 animate-spin' />}
                                                        {item?.connected ? 'Disconnect' : 'Connect'}
                                                    </Button>
                                                </div>
                                            )
                                        })
                                    )}
                                </div>
                            </section>

                            {/* Output Format */}
                            <div className='mt-5 space-y-2'>
                                <label className='text-sm font-medium'>Output Format</label>
                                <Textarea
                                    value={draftAgent?.outputFormat ?? ''}
                                    onChange={(event) => updateDraft('outputFormat', event.target.value)}
                                    placeholder='Describe how the agent should format its output'
                                    className='min-h-20'
                                />
                            </div>
                        </ScrollArea>

                        <SheetFooter className='shrink-0 border-t'>
                            <div className="flex justify-end gap-2.5">
                                <SheetClose>
                                    <Button variant={'outline'}>Cancel</Button>
                                </SheetClose>
                                <Button type="submit" className='bg-purple-700'>Save changes</Button>
                            </div>
                        </SheetFooter>
                    </form>
                </SheetContent>
            </Sheet>
        </div>
    )
}

export default AgentEditSheet