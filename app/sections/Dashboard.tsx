'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiSearch, FiFilePlus, FiShield, FiAlertTriangle, FiFileText, FiTrash2 } from 'react-icons/fi'

export interface SavedReview {
  id: string
  contractName: string
  date: string
  status: 'completed' | 'analyzing'
  riskCount: number
  criticalCount: number
  highCount: number
  overallRiskLevel: string
  data: any
}

interface DashboardProps {
  reviews: SavedReview[]
  onNavigate: (screen: string) => void
  onViewReview: (review: SavedReview) => void
  onDeleteReview: (id: string) => void
}

function getSeverityColor(level: string) {
  const lower = (level ?? '').toLowerCase()
  if (lower.includes('critical')) return 'bg-red-100 text-red-800 border-red-200'
  if (lower.includes('high')) return 'bg-orange-100 text-orange-800 border-orange-200'
  if (lower.includes('medium')) return 'bg-yellow-100 text-yellow-800 border-yellow-200'
  if (lower.includes('low')) return 'bg-green-100 text-green-800 border-green-200'
  return 'bg-muted text-muted-foreground'
}

export default function Dashboard({ reviews, onNavigate, onViewReview, onDeleteReview }: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  const completedReviews = Array.isArray(reviews) ? reviews.filter(r => r?.status === 'completed') : []
  const filteredReviews = completedReviews.filter(r =>
    (r?.contractName ?? '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalReviews = completedReviews.length
  const avgRisks = totalReviews > 0
    ? Math.round(completedReviews.reduce((sum, r) => sum + (r?.riskCount ?? 0), 0) / totalReviews)
    : 0
  const totalCritical = completedReviews.reduce((sum, r) => sum + (r?.criticalCount ?? 0), 0)

  if (!mounted) return null

  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      <div className="p-6 pb-0">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-serif text-2xl font-semibold tracking-wide text-foreground">Dashboard</h2>
            <p className="text-sm text-muted-foreground mt-1 tracking-wide" style={{ lineHeight: '1.65' }}>Overview of your contract reviews</p>
          </div>
          <Button onClick={() => onNavigate('review')} className="gap-2">
            <FiFilePlus className="w-4 h-4" />
            New Review
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <FiFileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium tracking-wide uppercase">Total Reviews</p>
                <p className="text-2xl font-semibold text-foreground">{totalReviews}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <FiShield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium tracking-wide uppercase">Avg Risks Found</p>
                <p className="text-2xl font-semibold text-foreground">{avgRisks}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
                <FiAlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium tracking-wide uppercase">Critical Issues</p>
                <p className="text-2xl font-semibold text-foreground">{totalCritical}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search contracts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 px-6 pb-6">
        {filteredReviews.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-12 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <FiFileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-serif text-lg font-semibold mb-2 text-foreground">
                {searchQuery ? 'No matching contracts' : 'Upload your first contract to get started'}
              </h3>
              <p className="text-sm text-muted-foreground mb-4" style={{ lineHeight: '1.65' }}>
                {searchQuery ? 'Try a different search term' : 'Analyze contracts for risks, clause summaries, and redline suggestions'}
              </p>
              {!searchQuery && (
                <Button onClick={() => onNavigate('review')} className="gap-2">
                  <FiFilePlus className="w-4 h-4" />
                  Start Your First Review
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredReviews.map((review) => (
              <Card key={review.id} className="cursor-pointer hover:shadow-md transition-shadow duration-200 group">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onViewReview(review)}>
                      <h4 className="font-serif font-semibold text-sm text-foreground truncate tracking-wide">{review?.contractName ?? 'Untitled'}</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">{review?.date ?? ''}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getSeverityColor(review?.overallRiskLevel ?? '')}>
                        {review?.overallRiskLevel ?? 'N/A'}
                      </Badge>
                      <button
                        onClick={(e) => { e.stopPropagation(); onDeleteReview(review.id) }}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/10 transition-all"
                      >
                        <FiTrash2 className="w-3.5 h-3.5 text-destructive" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground" onClick={() => onViewReview(review)}>
                    <span className="flex items-center gap-1">
                      <FiShield className="w-3 h-3" />
                      {review?.riskCount ?? 0} risks
                    </span>
                    {(review?.criticalCount ?? 0) > 0 && (
                      <span className="flex items-center gap-1 text-red-600">
                        <FiAlertTriangle className="w-3 h-3" />
                        {review.criticalCount} critical
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}
