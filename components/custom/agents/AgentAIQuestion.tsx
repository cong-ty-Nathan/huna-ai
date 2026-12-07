'use client'

import { useState } from 'react'
import { Check, ChevronLeft, ChevronRight, CircleCheck, ListChecks } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { Clarification } from './CreateAgent'

type Props = {
    questionList: Clarification[]
    onComplete?: (answers: Record<string, string>) => void
}

const AgentAIQuestion = ({ questionList, onComplete }: Props) => {
    const [currentStep, setCurrentStep] = useState(0)
    const [answers, setAnswers] = useState<Record<string, string>>({})
    const [isComplete, setIsComplete] = useState(false)

    if (questionList.length === 0) {
        return (
            <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                Không có câu hỏi cần bổ sung.
            </div>
        )
    }

    const question = questionList[currentStep]

    const progress = isComplete ? 100 : ((currentStep + 1) / questionList.length) * 100

    const setAnswer = (questionId: string, value: string) => {
        setAnswers((current) => ({ ...current, [questionId]: value }))
    }

    const toggleOption = (questionId: string, option: string) => {
        const selected = answers[questionId]
            ? answers[questionId].split('\n')
            : []
        const nextSelected = selected.includes(option)
            ? selected.filter((item) => item !== option)
            : [...selected, option]

        setAnswer(questionId, nextSelected.join('\n'))
    }

    const finish = () => {
        setIsComplete(true)
        onComplete?.(answers)
    }



    return (
        <section className="mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border bg-background shadow-sm">
            <div className="border-b bg-muted/20 px-5 py-5 sm:px-7">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <span className="flex size-10 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                            {isComplete ? <CircleCheck className="size-5" /> : <ListChecks className="size-5" />}
                        </span>
                        <div>
                            <h3 className="font-semibold">
                                {isComplete ? 'Đã hoàn thành' : 'Bổ sung thông tin'}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {isComplete
                                    ? 'Câu trả lời của bạn đã được ghi nhận.'
                                    : `Câu hỏi ${currentStep + 1} / ${questionList.length}`}
                            </p>
                        </div>
                    </div>
                    {!isComplete && (
                        <span className="shrink-0 text-sm font-medium text-muted-foreground">
                            {Math.round(progress)}%
                        </span>
                    )}
                </div>
                <div
                    className="mt-5 h-1.5 overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-label="Tiến độ trả lời"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progress)}
                >
                    <div
                        className="h-full rounded-full bg-purple-600 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            <div className="px-5 py-6 sm:px-7 sm:py-8">


                <h4 className="text-lg font-semibold leading-relaxed">{question.question}</h4>

                {question.type === 'single_select' && (
                    <div className="mt-5 space-y-2">
                        {question.options?.map((option) => {
                            const selected = answers[question.id] === option
                            return (
                                <Button
                                    key={option}
                                    
                                    aria-pressed={selected}
                                    onClick={() => setAnswer(question.id, option)}
                                    className={`flex w-full items-center justify-between rounded-xl border p-3 text-left text-sm transition-colors ${selected
                                        ? 'border-purple-500 bg-purple-50 text-purple-900'
                                        : 'hover:border-purple-300 hover:bg-muted/50'
                                        }`}
                                >
                                    <span>{option}</span>
                                    {selected && <Check className="size-4 text-purple-700" />}
                                </Button>
                            )
                        })}
                    </div>
                )}

                {question.type === 'multi_select' && (
                    <div className="mt-5 space-y-2">
                        {question.options?.map((option) => {
                            const selected = answers[question.id]?.split('\n').includes(option) ?? false
                            return (
                                <Button
                                    key={option}
                                    
                                    aria-pressed={selected}
                                    onClick={() => toggleOption(question.id, option)}
                                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left text-sm transition-colors ${selected
                                        ? 'border-purple-500 bg-purple-50 text-purple-900'
                                        : 'hover:border-purple-300 hover:bg-muted/50'
                                        }`}
                                >
                                    <span
                                        className={`flex size-4 shrink-0 items-center justify-center rounded border ${selected
                                            ? 'border-purple-600 bg-purple-600 text-white'
                                            : 'border-input'
                                            }`}
                                    >
                                        {selected && <Check className="size-3" />}
                                    </span>
                                    {option}
                                </Button>
                            )
                        })}
                    </div>
                )}

                {question.type === 'text' && (
                    <Textarea
                        className="mt-5 min-h-28"
                        placeholder={question.customPlaceholder || 'Nhập câu trả lời của bạn...'}
                        value={answers[question.id] ?? ''}
                        onChange={(event) => setAnswer(question.id, event.target.value)}
                    />
                )}

                {question.type === 'number' && (
                    <Input
                        className="mt-5"
                        type="number"
                        placeholder={question.customPlaceholder || 'Nhập một số...'}
                        value={answers[question.id] ?? ''}
                        onChange={(event) => setAnswer(question.id, event.target.value)}
                    />
                )}

                {(question.type === 'date' || question.type === 'time') && (
                    <Input
                        className="mt-5"
                        type={question.type}
                        value={answers[question.id] ?? ''}
                        onChange={(event) => setAnswer(question.id, event.target.value)}
                    />
                )}



                <div className="mt-8 flex items-center justify-between border-t pt-5">
                    <Button
                        variant="outline"
                        onClick={() => setCurrentStep((step) => Math.max(0, step - 1))}
                        disabled={currentStep === 0}
                    >
                        <ChevronLeft />
                        Quay lại
                    </Button>
                    {currentStep < questionList.length - 1 ? (
                        <Button onClick={() => setCurrentStep((step) => step + 1)}>
                            Tiếp theo
                            <ChevronRight />
                        </Button>
                    ) : (
                        <Button onClick={finish}>
                            Hoàn tất
                            <Check />
                        </Button>
                    )}
                </div>

            </div>
        </section>
    )
}

export default AgentAIQuestion