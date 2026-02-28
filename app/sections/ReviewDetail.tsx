'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Separator } from '@/components/ui/separator'
import { FiArrowLeft, FiShield, FiBookOpen, FiEdit3, FiCalendar } from 'react-icons/fi'
import type { SavedReview } from './Dashboard'

interface ReviewDetailProps {
  review: SavedReview
  onBack: () => void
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

export default function ReviewDetail({ review, onBack }: ReviewDetailProps) {
  const data = review?.data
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
              <h2 className="font-serif text-2xl font-semibold tracking-wide text-foreground">{review?.contractName ?? 'Contract Review'}</h2>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><FiCalendar className="w-3 h-3" />{review?.date ?? ''}</span>
                {contractOverview?.contract_type && <><Separator orientation="vertical" className="h-3" /><span>{contractOverview.contract_type}</span></>}
                {contractOverview?.parties && <><Separator orientation="vertical" className="h-3" /><span>{contractOverview.parties}</span></>}
              </div>
            </div>
            {review?.overallRiskLevel && <Badge className={getSeverityColor(review.overallRiskLevel)}>{review.overallRiskLevel} Risk</Badge>}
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
