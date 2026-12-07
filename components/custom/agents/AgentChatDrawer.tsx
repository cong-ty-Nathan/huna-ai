"use client"
import { useEffect, useRef, useState } from "react"
import { ArrowUp, Loader2, Paperclip, Sparkles } from "lucide-react"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { NewCreatedAgent } from "./CreateAgent"
import axios from "axios"
import ReactMarkdown from "react-markdown"
import { useContext } from "react"
import { UserDetailContext } from "@/context/UserDetailContext"
type Props = {
    agent: NewCreatedAgent | null
    open: boolean
    onOpenChange: (open: boolean) => void
}
type ChatMessage = {
    id: string
    role: "user" | "agent"
    content: string
}
function AgentChatDrawer({ agent, open, onOpenChange }: Props) {
    const { userDetail, setUserDetail } = useContext(UserDetailContext)
    const [prompt, setPrompt] = useState("")
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [isAgentReplying, setIsAgentReplying] = useState(false)

    const messagesEndRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
        })
    }, [messages, isAgentReplying])

    const sendMessage = async () => {
        const message = prompt.trim()

        if (!message || isAgentReplying) return

        const userMessage: ChatMessage = {
            id: crypto.randomUUID(),
            role: "user",
            content: message,
        }

        setMessages((prev) => [...prev, userMessage])
        setPrompt("")
        setIsAgentReplying(true)

        try {
            const result = await axios.post("/api/agent/run", {
                agentConfig: agent,
                agentId: agent?.agentId,
                input: message,
            });

            setUserDetail({
                ...userDetail,
                usageCredits: result.data.usageCredits,
            })

            const agentMessage: ChatMessage = {
                id: crypto.randomUUID(),
                role: "agent",
                content: `${result.data.finalOutput}\n\n_${result.data.creditsCharged} Credits used · ${result.data.usageCredits} remaining_`,
            }

            setMessages((prev) => [...prev, agentMessage])
        } catch (error) {
            const errorMessage = axios.isAxiosError(error)
                ? error.response?.data?.error || "Sorry, I couldn’t process your message. Please try again."
                : "Sorry, I couldn’t process your message. Please try again."
            setMessages((prev) => [
                ...prev,
                {
                    id: crypto.randomUUID(),
                    role: "agent",
                    content: errorMessage,
                },
            ])
        } finally {
            setIsAgentReplying(false)
        }
    }

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="flex w-full flex-col gap-0 p-0 sm:max-w-xl"
            >
                <SheetHeader className="border-b px-5 py-4 pr-14">
                    <div className="flex items-center gap-3">
                        <img
                            src={agent?.agentImage}
                            alt={agent?.name || "Agent"}
                            className="size-11 rounded-xl bg-slate-100 object-cover p-1"
                        />

                        <div className="min-w-0">
                            <SheetTitle className="truncate text-base">
                                {agent?.name}
                            </SheetTitle>

                            <SheetDescription className="text-xs">
                                Chat with your agent and give it a task.
                            </SheetDescription>
                        </div>
                    </div>
                </SheetHeader>

                <div className="min-h-0 flex-1 overflow-y-auto bg-muted/20 p-5">
                    <div className="flex min-h-full flex-col justify-end gap-4">
                        <div className="mx-auto mb-4 max-w-sm text-center">
                            <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                                <Sparkles className="size-5" />
                            </div>

                            <h2 className="text-sm font-medium">
                                Start a chat with {agent?.name}
                            </h2>

                            <p className="mt-1 text-xs text-muted-foreground">
                                {agent?.objective || agent?.description}
                            </p>
                        </div>

                        <AgentMessage
                            agent={agent as NewCreatedAgent}
                            content={`Hi! I’m ${agent?.name}. What would you like me to work on ? `}
                        />

                        {messages.map((message) =>
                            message.role === "user" ? (
                                <div
                                    key={message.id}
                                    className="flex justify-end"
                                >
                                    <Bubble align="end" variant="default">
                                        <BubbleContent>
                                            <p className="whitespace-pre-wrap break-words">
                                                {message.content}
                                            </p>
                                        </BubbleContent>
                                    </Bubble>
                                </div>
                            ) : (
                                <AgentMessage
                                    key={message.id}
                                    agent={agent as NewCreatedAgent}
                                    content={message.content}
                                />
                            )
                        )}

                        {isAgentReplying && (
                            <div className="flex items-end gap-2">
                                <img
                                    src={agent?.agentImage}
                                    alt={agent?.name || "Agent"}
                                    className="size-8 rounded-full border bg-background object-cover p-1"
                                />

                                <Bubble align="start" variant="outline">
                                    <BubbleContent>
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Loader2 className="size-4 animate-spin" />

                                            <span className="text-sm">
                                                {agent?.name} is thinking...
                                            </span>
                                        </div>
                                    </BubbleContent>
                                </Bubble>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>
                </div>

                <div className="shrink-0 border-t bg-background p-4">
                    <div className="rounded-2xl border p-2 shadow-sm focus-within:border-purple-400">
                        <Textarea
                            value={prompt}
                            onChange={(event) => setPrompt(event.target.value)}
                            onKeyDown={(event) => {
                                if (
                                    event.key === "Enter" &&
                                    !event.shiftKey &&
                                    !event.nativeEvent.isComposing
                                ) {
                                    event.preventDefault()
                                    sendMessage()
                                }
                            }}
                            placeholder={
                                isAgentReplying
                                    ? `${agent?.name} is replying...`
                                    : `Message ${agent?.name}...`
                            }
                            disabled={isAgentReplying}
                            aria-label="Message your agent"
                            className="max-h-40 min-h-16 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0"
                        />

                        <div className="flex items-center justify-between pt-1">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Attach a file"
                            >
                                <Paperclip className="size-4" />
                            </Button>

                            <Button
                                type="button"
                                size="icon"
                                onClick={sendMessage}
                                disabled={!prompt.trim() || isAgentReplying}
                                className="rounded-full bg-purple-600 text-white hover:bg-purple-700"
                                aria-label="Send message"
                            >
                                {isAgentReplying ? (
                                    <Loader2 className="size-4 animate-spin" />
                                ) : (
                                    <ArrowUp className="size-4" />
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    )

}
function AgentMessage({
    agent,
    content,
}: {
    agent: NewCreatedAgent
    content: string
}) {
    return (
        <div>
            <img
                src={agent?.agentImage ?? ""}
                alt={agent?.name || "Agent"}
                className="size-8 rounded-full border bg-background object-cover p-1"
            />

            <Bubble align="start" variant="outline">
                <BubbleContent>
                    <ReactMarkdown
                        components={{
                            p: ({ children }) => (
                                <p className="break-words whitespace-pre-wrap [&:not(:last-child)]:mb-2">
                                    {children}
                                </p>
                            ),
                            h1: ({ children }) => (
                                <h1 className="mb-2 text-lg font-semibold">
                                    {children}
                                </h1>
                            ),
                            h2: ({ children }) => (
                                <h2 className="mb-2 text-base font-semibold">
                                    {children}
                                </h2>
                            ),
                            h3: ({ children }) => (
                                <h3 className="mb-1 font-semibold">
                                    {children}
                                </h3>
                            ),
                            ul: ({ children }) => (
                                <ul className="mb-2 list-disc space-y-1 pl-5">
                                    {children}
                                </ul>
                            ),
                            ol: ({ children }) => (
                                <ol className="mb-2 list-decimal space-y-1 pl-5">
                                    {children}
                                </ol>
                            ),
                            blockquote: ({ children }) => (
                                <blockquote className="my-2 border-l-2 pl-3 text-muted-foreground">
                                    {children}
                                </blockquote>
                            ),
                            a: ({ children, href }) => (
                                <a
                                    href={href}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-primary underline underline-offset-2"
                                >
                                    {children}
                                </a>
                            ),
                            pre: ({ children }) => (
                                <pre className="my-2 overflow-x-auto rounded-md bg-muted p-3 text-xs">
                                    {children}
                                </pre>
                            ),
                            code: ({ children }) => (
                                <code className="break-words rounded bg-muted px-1 py-0.5 font-mono text-xs">
                                    {children}
                                </code>
                            ),
                        }}
                    >
                        {content}
                    </ReactMarkdown>
                </BubbleContent>
            </Bubble>
        </div>
    )

}
export default AgentChatDrawer

