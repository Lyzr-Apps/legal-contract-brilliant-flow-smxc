'use client'

import { useState, useCallback, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Separator } from '@/components/ui/separator'
import { FiUploadCloud, FiFile, FiX, FiShield, FiBookOpen, FiEdit3, FiAlertTriangle, FiArrowLeft } from 'react-icons/fi'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'

const MANAGER_AGENT_ID = '69a291c442fb78f6798a6c04'

interface ReviewScreenProps {
  onReviewComplete: (review: any) => void
  onBack: () => void
  setActiveAgentId: (id: string | null) => void
}

function getSeverityColor(level: string) {
  const lower = (level ?? '').toLowerCase()
  if (lower.includes('critical')) return 'bg-red-100 text-red-800 border-red-200'
  if (lower.includes('high')) return 'bg-orange-100 text-orange-800 border-orange-200'
  if (lower.includes('medium')) return 'bg-yellow-100 text-yellow-800 border-yellow-200'
  if (lower.includes('low')) return 'bg-green-100 text-green-800 border-green-200'
  return 'bg-muted text-muted-foreground'
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function parseAgentResponse(result: any) {
  if (!result?.success) return null
  let data = result?.response?.result
  if (data?.result) data = data.result
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { return null }
  }
  return data
}

export default function ReviewScreen({ onReviewComplete, onBack, setActiveAgentId }: ReviewScreenProps) {
  const [file, setFile] = useState<File | null>(null)
  const [contextNotes, setContextNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reportData, setReportData] = useState<any>(null)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const droppedFile = e.dataTransfer.files?.[0]
    if (droppedFile) setFile(droppedFile)
  }, [])

  const handleAnalyze = async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    setActiveAgentId(MANAGER_AGENT_ID)

    try {
      const uploadResult = await uploadFiles(file)
      if (!uploadResult?.success) {
        setError(uploadResult?.error ?? 'File upload failed. Please try again.')
        setLoading(false)
        setActiveAgentId(null)
        return
      }

      const assetIds = Array.isArray(uploadResult?.asset_ids) ? uploadResult.asset_ids : []
      const message = `Please analyze this contract document thoroughly.${contextNotes ? ` Additional context: ${contextNotes}` : ''}`
      const result = await callAIAgent(message, MANAGER_AGENT_ID, { assets: assetIds })

      const data = parseAgentResponse(result)
      if (data) {
        setReportData(data)
        const risks = Array.isArray(data?.risk_assessment?.risks) ? data.risk_assessment.risks : []
        const riskSummary = data?.risk_assessment?.risk_summary
        onReviewComplete({
          id: Date.now().toString(),
          contractName: file.name.replace(/\.[^.]+$/, ''),
          date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
          status: 'completed',
          riskCount: riskSummary?.total_risks ?? risks.length,
          criticalCount: riskSummary?.critical_count ?? 0,
          highCount: riskSummary?.high_count ?? 0,
          overallRiskLevel: riskSummary?.overall_risk_level ?? 'Unknown',
          data,
        })
      } else {
        setError('Unable to parse the analysis results. The response format was unexpected.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred during analysis.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="p-6">
          <h2 className="font-serif text-2xl font-semibold tracking-wide text-foreground mb-2">Analyzing Contract</h2>
          <p className="text-sm text-muted-foreground mb-6" style={{ lineHeight: '1.65' }}>Our AI agents are reviewing your contract. This may take a moment...</p>
          <div className="space-y-4">
            <Card><CardContent className="p-6 space-y-3"><Skeleton className="h-6 w-3/4" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" /><Skeleton className="h-4 w-2/3" /></CardContent></Card>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (<Card key={i}><CardContent className="p-4 space-y-2"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-3/4" /></CardContent></Card>))}
            </div>
            <Card><CardContent className="p-6 space-y-3"><Skeleton className="h-5 w-1/3" /><Skeleton className="h-20 w-full" /><Skeleton className="h-20 w-full" /></CardContent></Card>
          </div>
        </div>
      </div>
    )
  }

  if (reportData) {
    return <ReportView data={reportData} contractName={file?.name ?? 'Contract'} onBack={onBack} />
  }

  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      <ScrollArea className="flex-1">
        <div className="p-6 max-w-2xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Button variant="ghost" size="sm" onClick={onBack}><FiArrowLeft className="w-4 h-4" /></Button>
            <div>
              <h2 className="font-serif text-2xl font-semibold tracking-wide text-foreground">New Contract Review</h2>
              <p className="text-sm text-muted-foreground mt-1" style={{ lineHeight: '1.65' }}>Upload a contract document for comprehensive analysis</p>
            </div>
          </div>

          <Card className="mb-6">
            <CardContent className="p-6">
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all duration-200 ${dragOver ? 'border-primary bg-primary/5' : 'border-border/60 hover:border-primary/50 hover:bg-muted/50'}`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  className="hidden"
                  onChange={(e) => { if (e.target.files?.[0]) setFile(e.target.files[0]) }}
                />
                <FiUploadCloud className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground mb-1">Drop your contract here or click to browse</p>
                <p className="text-xs text-muted-foreground">Supports PDF, DOCX, DOC, TXT</p>
              </div>

              {file && (
                <div className="mt-4 flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border/40">
                  <FiFile className="w-5 h-5 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-foreground">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button onClick={() => setFile(null)} className="p-1 rounded hover:bg-muted"><FiX className="w-4 h-4 text-muted-foreground" /></button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader className="pb-3"><CardTitle className="text-sm font-medium tracking-wide">Context Notes (Optional)</CardTitle></CardHeader>
            <CardContent>
              <Textarea
                placeholder="Add any additional context about the contract, such as your role, key concerns, or specific clauses to focus on..."
                value={contextNotes}
                onChange={(e) => setContextNotes(e.target.value)}
                rows={4}
                className="resize-none"
              />
            </CardContent>
          </Card>

          {error && (
            <Card className="mb-6 border-destructive/50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <FiAlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-destructive">Analysis Failed</p>
                    <p className="text-xs text-muted-foreground mt-1">{error}</p>
                    <Button variant="outline" size="sm" onClick={handleAnalyze} className="mt-2">Retry Analysis</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Button onClick={handleAnalyze} disabled={!file} className="w-full gap-2" size="lg">
            <FiShield className="w-4 h-4" />
            Analyze Contract
          </Button>
        </div>
      </ScrollArea>
    </div>
  )
}

function ReportView({ data, contractName, onBack }: { data: any; contractName: string; onBack: () => void }) {
  const risks = Array.isArray(data?.risk_assessment?.risks) ? data.risk_assessment.risks : []
  const riskSummary = data?.risk_assessment?.risk_summary
  const clauses = Array.isArray(data?.clause_summaries?.clauses) ? data.clause_summaries.clauses : []
  const contractOverview = data?.clause_summaries?.contract_overview
  const redlines = Array.isArray(data?.redline_suggestions?.redlines) ? data.redline_suggestions.redlines : []
  const redlineSummary = data?.redline_suggestions?.redline_summary

  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      <ScrollArea className="flex-1">
        <div className="p-6 max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Button variant="ghost" size="sm" onClick={onBack}><FiArrowLeft className="w-4 h-4" /></Button>
            <div className="flex-1">
              <h2 className="font-serif text-2xl font-semibold tracking-wide text-foreground">{contractName.replace(/\.[^.]+$/, '')}</h2>
              {contractOverview && (
                <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-muted-foreground">
                  {contractOverview?.contract_type && <span>{contractOverview.contract_type}</span>}
                  {contractOverview?.parties && <><Separator orientation="vertical" className="h-3" /><span>{contractOverview.parties}</span></>}
                  {contractOverview?.effective_date && <><Separator orientation="vertical" className="h-3" /><span>{contractOverview.effective_date}</span></>}
                </div>
              )}
            </div>
            {riskSummary?.overall_risk_level && (
              <Badge className={getSeverityColor(riskSummary.overall_risk_level)}>{riskSummary.overall_risk_level} Risk</Badge>
            )}
          </div>

          {data?.executive_summary && (
            <Card className="mb-6">
              <CardHeader className="pb-2"><CardTitle className="font-serif text-base tracking-wide">Executive Summary</CardTitle></CardHeader>
              <CardContent><div className="text-sm text-foreground" style={{ lineHeight: '1.65' }}>{renderMarkdown(data.executive_summary)}</div></CardContent>
            </Card>
          )}

          {riskSummary && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
              <Card><CardContent className="p-3 text-center"><p className="text-lg font-semibold">{riskSummary?.total_risks ?? 0}</p><p className="text-xs text-muted-foreground">Total Risks</p></CardContent></Card>
              <Card><CardContent className="p-3 text-center"><p className="text-lg font-semibold text-red-600">{riskSummary?.critical_count ?? 0}</p><p className="text-xs text-muted-foreground">Critical</p></CardContent></Card>
              <Card><CardContent className="p-3 text-center"><p className="text-lg font-semibold text-orange-600">{riskSummary?.high_count ?? 0}</p><p className="text-xs text-muted-foreground">High</p></CardContent></Card>
              <Card><CardContent className="p-3 text-center"><p className="text-lg font-semibold text-yellow-600">{riskSummary?.medium_count ?? 0}</p><p className="text-xs text-muted-foreground">Medium</p></CardContent></Card>
              <Card><CardContent className="p-3 text-center"><p className="text-lg font-semibold text-green-600">{riskSummary?.low_count ?? 0}</p><p className="text-xs text-muted-foreground">Low</p></CardContent></Card>
            </div>
          )}

          <Accordion type="multiple" defaultValue={['risks', 'clauses', 'redlines']} className="space-y-4">
            <AccordionItem value="risks" className="border rounded-lg overflow-hidden">
              <AccordionTrigger className="px-4 hover:no-underline">
                <div className="flex items-center gap-2">
                  <FiShield className="w-4 h-4 text-primary" />
                  <span className="font-serif font-semibold tracking-wide">Risk Assessment</span>
                  <Badge variant="secondary" className="ml-2">{risks.length}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4">
                {risks.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4">No risks identified.</p>
                ) : (
                  <div className="space-y-3">
                    {risks.map((risk: any, i: number) => (
                      <Card key={i} className="border-l-4" style={{ borderLeftColor: risk?.severity?.toLowerCase() === 'critical' ? '#dc2626' : risk?.severity?.toLowerCase() === 'high' ? '#ea580c' : risk?.severity?.toLowerCase() === 'medium' ? '#ca8a04' : '#16a34a' }}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-semibold text-sm text-foreground">{risk?.risk_name ?? 'Unnamed Risk'}</h4>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              {risk?.category && <Badge variant="outline" className="text-xs">{risk.category}</Badge>}
                              <Badge className={getSeverityColor(risk?.severity ?? '')}>{risk?.severity ?? 'N/A'}</Badge>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2" style={{ lineHeight: '1.65' }}>{risk?.description ?? ''}</p>
                          {risk?.affected_clause && <p className="text-xs text-muted-foreground mb-1"><span className="font-medium">Affected Clause:</span> {risk.affected_clause}</p>}
                          {risk?.recommendation && (
                            <div className="mt-2 p-2 rounded bg-muted/50">
                              <p className="text-xs font-medium text-foreground mb-0.5">Recommendation</p>
                              <p className="text-xs text-muted-foreground" style={{ lineHeight: '1.65' }}>{risk.recommendation}</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="clauses" className="border rounded-lg overflow-hidden">
              <AccordionTrigger className="px-4 hover:no-underline">
                <div className="flex items-center gap-2">
                  <FiBookOpen className="w-4 h-4 text-primary" />
                  <span className="font-serif font-semibold tracking-wide">Clause Summaries</span>
                  <Badge variant="secondary" className="ml-2">{clauses.length}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4">
                {clauses.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4">No clauses analyzed.</p>
                ) : (
                  <div className="space-y-3">
                    {clauses.map((clause: any, i: number) => (
                      <Card key={i}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h4 className="font-semibold text-sm text-foreground">{clause?.clause_title ?? 'Untitled Clause'}</h4>
                              {clause?.section_reference && <p className="text-xs text-muted-foreground">{clause.section_reference}</p>}
                            </div>
                            {clause?.significance && <Badge className={getSeverityColor(clause.significance)}>{clause.significance}</Badge>}
                          </div>
                          {clause?.plain_language_summary && <p className="text-sm text-foreground mb-2" style={{ lineHeight: '1.65' }}>{clause.plain_language_summary}</p>}
                          {clause?.original_excerpt && (
                            <div className="p-2 rounded bg-muted/50 mb-2">
                              <p className="text-xs font-medium text-muted-foreground mb-0.5">Original Excerpt</p>
                              <p className="text-xs italic text-muted-foreground" style={{ lineHeight: '1.65' }}>{clause.original_excerpt}</p>
                            </div>
                          )}
                          {clause?.key_implications && (
                            <div className="mt-2">
                              <p className="text-xs font-medium text-foreground mb-0.5">Key Implications</p>
                              <p className="text-xs text-muted-foreground" style={{ lineHeight: '1.65' }}>{clause.key_implications}</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="redlines" className="border rounded-lg overflow-hidden">
              <AccordionTrigger className="px-4 hover:no-underline">
                <div className="flex items-center gap-2">
                  <FiEdit3 className="w-4 h-4 text-primary" />
                  <span className="font-serif font-semibold tracking-wide">Redline Suggestions</span>
                  <Badge variant="secondary" className="ml-2">{redlines.length}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4">
                {redlines.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4">No redline suggestions.</p>
                ) : (
                  <div className="space-y-3">
                    {redlineSummary && (
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-2">
                        <div className="text-center p-2 rounded bg-muted/50"><p className="text-sm font-semibold">{redlineSummary?.total_suggestions ?? 0}</p><p className="text-xs text-muted-foreground">Total</p></div>
                        <div className="text-center p-2 rounded bg-red-50"><p className="text-sm font-semibold text-red-600">{redlineSummary?.critical_count ?? 0}</p><p className="text-xs text-muted-foreground">Critical</p></div>
                        <div className="text-center p-2 rounded bg-orange-50"><p className="text-sm font-semibold text-orange-600">{redlineSummary?.high_count ?? 0}</p><p className="text-xs text-muted-foreground">High</p></div>
                        <div className="text-center p-2 rounded bg-yellow-50"><p className="text-sm font-semibold text-yellow-600">{redlineSummary?.medium_count ?? 0}</p><p className="text-xs text-muted-foreground">Medium</p></div>
                        <div className="text-center p-2 rounded bg-green-50"><p className="text-sm font-semibold text-green-600">{redlineSummary?.low_count ?? 0}</p><p className="text-xs text-muted-foreground">Low</p></div>
                      </div>
                    )}
                    {redlines.map((redline: any, i: number) => (
                      <Card key={i}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h4 className="font-semibold text-sm text-foreground">{redline?.clause_reference ?? 'N/A'}</h4>
                              {redline?.category && <p className="text-xs text-muted-foreground">{redline.category}</p>}
                            </div>
                            <Badge className={getSeverityColor(redline?.priority ?? '')}>{redline?.priority ?? 'N/A'}</Badge>
                          </div>
                          {redline?.original_text && (
                            <div className="p-2 rounded bg-red-50/50 border border-red-100 mb-2">
                              <p className="text-xs font-medium text-red-700 mb-0.5">Original Text</p>
                              <p className="text-xs text-red-800 line-through" style={{ lineHeight: '1.65' }}>{redline.original_text}</p>
                            </div>
                          )}
                          {redline?.suggested_revision && (
                            <div className="p-2 rounded bg-green-50/50 border border-green-100 mb-2">
                              <p className="text-xs font-medium text-green-700 mb-0.5">Suggested Revision</p>
                              <p className="text-xs text-green-800" style={{ lineHeight: '1.65' }}>{redline.suggested_revision}</p>
                            </div>
                          )}
                          {redline?.rationale && (
                            <div className="mt-2">
                              <p className="text-xs font-medium text-foreground mb-0.5">Rationale</p>
                              <p className="text-xs text-muted-foreground" style={{ lineHeight: '1.65' }}>{redline.rationale}</p>
                            </div>
                          )}
                          {redline?.negotiation_note && (
                            <div className="mt-2 p-2 rounded bg-muted/50">
                              <p className="text-xs font-medium text-foreground mb-0.5">Negotiation Note</p>
                              <p className="text-xs text-muted-foreground italic" style={{ lineHeight: '1.65' }}>{redline.negotiation_note}</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {redlineSummary?.overall_assessment && (
            <Card className="mt-6">
              <CardHeader className="pb-2"><CardTitle className="font-serif text-base tracking-wide">Overall Assessment</CardTitle></CardHeader>
              <CardContent><div className="text-sm text-foreground" style={{ lineHeight: '1.65' }}>{renderMarkdown(redlineSummary.overall_assessment)}</div></CardContent>
            </Card>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
