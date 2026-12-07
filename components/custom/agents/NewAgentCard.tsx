import React from 'react'
import { NewCreatedAgent } from './CreateAgent'
import { Calendar, CalendarCheck2, Ellipsis, Pause, Pencil, Play, Trash } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import AgentEditSheet from './AgentEditSheet'


type AgentCreated = {
  newCreatedAgent: NewCreatedAgent | null,
  setUpdatedAgent: any,

}
const NewAgentCard = ({ newCreatedAgent, setUpdatedAgent }: AgentCreated) => {

  return (
    <div className='flex gap-3 border rounded-2xl p-4 justify-between items-center'>
      <img src={newCreatedAgent?.agentImage} alt={newCreatedAgent?.name} width={80} height={80} className='p-2 bg-slate-100 rounded-xl' />
      <div className='flex flex-col gap-1'>
        <h2 className='font-semibold flex gap-2 items-center'>{newCreatedAgent?.name}
          <span className='text-green-700 bg-green-100 text-sm p-1 rounded-xl px-3'>{newCreatedAgent?.status}</span>
        </h2>
        <p className='text-muted-foreground text-md'>{newCreatedAgent?.description}</p>
        <div className='flex gap-3 items-center text-muted-foreground'>
          <div className='flex gap-2 text-muted-foreground items-center'>
            <CalendarCheck2 /> Next Run On {newCreatedAgent?.schedule?.time}
          </div>
          <h2>Runs {newCreatedAgent?.schedule?.frequency}</h2>
        </div>
      </div>

      <div className='flex gap-2'>
        <AgentEditSheet setUpdatedAgent={setUpdatedAgent} agentConfig={newCreatedAgent}>
          <Button variant={'ghost'} size={'icon'}>
            <Pencil />
          </Button>
        </AgentEditSheet>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant={'ghost'} size={'icon'}>
              <Ellipsis />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuGroup>
              <DropdownMenuItem><Play size={16} /> Run Now</DropdownMenuItem>
              <DropdownMenuItem><Pause /> Pause</DropdownMenuItem>
              <DropdownMenuItem>
                <Pencil /> Edit Agent
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant={'destructive'}><Trash /> Delete Agent</DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

export default NewAgentCard