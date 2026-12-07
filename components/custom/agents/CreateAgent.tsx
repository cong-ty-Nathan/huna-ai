'use client'
import { Button } from '@/components/ui/button'
import axios from 'axios'
import { ArrowUp, BriefcaseBusiness, Loader2, Loader2Icon, Mail, Plus, Search } from 'lucide-react'
import React, { useState } from 'react'
import AgentAIQuestion from './AgentAIQuestion'
import NewAgentCard from './NewAgentCard'

const quickSuggestions = [
  {
    label: "Find AI Jobs",
    prompt: "Find the latest AI developer jobs posted this week that match my skills and experience."
  },
  {
    label: "Inbox Summary",
    prompt: "Check my inbox and summarize the most important emails that need my attention today."
  },
  {
    label: "Research Topic",
    prompt: "Research a topic across the web, compare multiple sources, and give me a clear summary."
  },
  {
    label: "Plan My Day",
    prompt: "Check my calendar and upcoming tasks, then create a prioritized schedule for my day."
  },
  {
    label: "Reddit Trends",
    prompt: "Find trending Reddit discussions about AI tools and agent workflows this week, and summarize key takeaways."
  },

];

const templates = [
  {
    title: "Find latest jobs",
    description: "Search the web for the latest jobs matching my profile.",
    icon: BriefcaseBusiness,
    iconBg: "bg-orange-100",
    iconColor: "text-orange-600",
    border: "hover:border-orange-300",
    glow: "hover:shadow-orange-100",
  },
  {
    title: "Daily inbox summary",
    description: "Summarize important emails and highlight what needs my attention.",
    icon: Mail,
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    border: "hover:border-blue-300",
    glow: "hover:shadow-blue-100",
  },
  {
    title: "Research a topic",
    description: "Search the web and create a useful research summary for me.",
    icon: Search,
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
    border: "hover:border-purple-300",
    glow: "hover:shadow-purple-100",
  },
];

type AgentConfigResp = {
  status: 'needs_clarification' | 'ready',
  clarificationQuestions: Clarification[],
  config: any
}

export type Clarification = {
  id: string,
  options: string[],
  type: "single_select" | "multi_select" | "text" | "number" | "date" | "time",
  question: string,
  allowCustom: boolean,
  customPlaceholder: string
}

export type NewCreatedAgent = {
  id: number,
  userEmail: string,
  agentId: string,
  name: string,
  agentImage: string,
  description: string,
  instructions: string,
  objective: string,
  tools: any,
  skills: string[],
  schedule: AgentSchedule,
  status: string,
  outputFormat: string,
  composioSessionId: string,
  createdAt: string,
}

type AgentSchedule = {
  time: string,
  type: "once" | "recurring" | "cron" | "manual",
  frequency: "daily" | "hourly" | "weekly" | "monthly",
  timezone?: string,
}

const CreateAgent = () => {


  const [prompt, setPrompt] = useState('');
  const [configResult, setConfigResult] = useState<AgentConfigResp | null>(null);
  const [newCreatedAgent, setNewCreatedAgent] = useState<NewCreatedAgent | null>(null);
  const [loading, setLoading] = useState(false);

  const getBrowserTimezone = () => {
    return (Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
  }
  const OnSubmit = async () => {
    setNewCreatedAgent(null);
    setLoading(true)
    const timezone = getBrowserTimezone();
    try {
      const result = await axios.post('/api/agent/configurate', {
        prompt: prompt,
        answers: '',
        timezone: timezone
      });
      setConfigResult(result.data);
      if (result.data.status_ == 'ready') {
        console.log(result.data);
        setNewCreatedAgent(result.data);

      }
    } finally {
      setLoading(false);
    }
  }

  const onQuestionsComplete = async (answers: Record<string, string>) => {
    setLoading(true)
    try {
      const answerText = configResult?.clarificationQuestions
        .map((question) => {
          const answer = answers[question.id]?.trim()
          return answer ? `${question.question}: ${answer.replace(/\n/g, ', ')}` : ''
        })
        .filter(Boolean)
        .join('\n') ?? ''

      const result = await axios.post('/api/agent/configurate', {
        prompt,
        answers: answerText,
        timezone: getBrowserTimezone(),
      })
      setConfigResult(result.data);
      setNewCreatedAgent(result.data);
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='mt-5'>
      <div>
        <h2 className='text-2xl font-semibold tracking-wider'>Create New Agent</h2>
        <p className='mt-1 text-sm text-muted-foreground'>Ask what type of agent you want to create, Type your goal, tasks or workflow.</p>
      </div>

      {/* Prompt Box */}
      <div className='w-full border rounded-2xl bg-background p-3 mt-3 shadow-lg shadow-purple-100 hover:shadow-purple-200'>
        <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} className='min-h-[90px] w-full resize-none bg-transparent px-2 py-2 text-sm outline-none' placeholder='Describe a agent you want to create...' />
        <div className='flex items-center justify-between'>
          <div>
            <Button variant={'ghost'} size={'icon'}>
              <Plus />
            </Button>
          </div>
          <Button disabled={loading} onClick={OnSubmit} size={'icon'} className={'h-9 w-9 rouned-full bg-purple-600'}>
            {loading ? <Loader2 className='animate-spin' /> : <ArrowUp />}
          </Button>
        </div>
      </div>

      {/* Suggestion */}
      <div className='flex gap-2 mt-3'>
        {quickSuggestions.map((suggestion, index) => (
          <Button key={index} onClick={() => setPrompt(suggestion.prompt)} onChange={(event) => setPrompt(event.target.value)} className={'text-pink-600 bg-pink-100 border-pink-200 hover:bg-pink-200 hover:border-pink-400 hover:text-pink-700'} variant={'outline'}>
            {suggestion.label}
          </Button>
        ))}
      </div>
      {loading ? <div className="flex mt-7 gap-2 items-center border p-3 rounded-xl shadow">
        <Loader2Icon className='animate-spin' />
        <h2>Generating Agent config...</h2>
      </div> :
        !configResult && <div className='my-5 flex flex-col gap-3'>
          <div className='flex justify-between'>
            <h2 className='font-bold tracking-wider font-medium'>Get Started</h2>
            <span className='text-sm font-medium'>View All</span>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-3 mt-5'>
            {templates.map((template, index) => (
              <div key={index} className={`p-5 border rounded-lg flex flex-col gap-5 hover:shadow-lg ${template.border} ${template.glow}`}>
                <template.icon className={`w-12 h-12 p-3 rounded-lg ${template.iconBg} ${template.iconColor}`} />
                <h3 className='font-semibold text-xl font-medium'>{template.title}</h3>
                <p className='font-medium text-sm'>{template.description}</p>
              </div>
            ))}

          </div>
        </div>}

      {/* Config Result */}
      {configResult &&
        <div className='p-5 mt-5 rounded-2xl'>
          {configResult.status === "needs_clarification" && (
            <AgentAIQuestion
              questionList={configResult.clarificationQuestions}
              onComplete={onQuestionsComplete}
            />
          )}


        </div>
      }
      {newCreatedAgent && <NewAgentCard setUpdatedAgent={(value: NewCreatedAgent) => setNewCreatedAgent(value)} newCreatedAgent={newCreatedAgent} />}



    </div>

  )
}

export default CreateAgent