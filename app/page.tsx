'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { FiCpu, FiActivity } from 'react-icons/fi'
import Sidebar from './sections/Sidebar'
import Dashboard from './sections/Dashboard'
import ReviewScreen from './sections/ReviewScreen'
import ReviewDetail from './sections/ReviewDetail'
import type { SavedReview } from './sections/Dashboard'

const STORAGE_KEY = 'legal-contract-reviews'

const AGENTS = [
  { id: '69a291c442fb78f6798a6c04', name: 'Contract Review Coordinator', role: 'Manager - orchestrates all sub-agents' },
  { id: '69a291aae72641e0c6070b83', name: 'Risk Analysis Agent', role: 'Identifies risks and severity levels' },
  { id: '69a291abc36765d79726f198', name: 'Clause Summarizer Agent', role: 'Summarizes clauses in plain language' },
  { id: '69a291abe5f04a341499c67b', name: 'Redline Advisor Agent', role: 'Suggests contract revisions' },
]

const SAMPLE_REVIEWS: SavedReview[] = [
  {
    id: 'sample-1',
    contractName: 'SaaS Master Services Agreement',
    date: 'February 15, 2026',
    status: 'completed',
    riskCount: 7,
    criticalCount: 2,
    highCount: 3,
    overallRiskLevel: 'High',
    data: {
      executive_summary: 'This SaaS Master Services Agreement between Acme Corp and TechVentures Inc. contains several significant risk areas that require immediate attention. The indemnification clause is heavily one-sided, and the liability cap is set unusually low relative to the contract value. Data processing provisions do not adequately address GDPR compliance requirements.',
      risk_assessment: {
        risks: [
          { risk_name: 'Unlimited Indemnification', category: 'Financial', severity: 'Critical', description: 'Section 8.1 requires unlimited indemnification for IP infringement claims with no cap or carve-out for consequential damages.', affected_clause: 'Section 8.1 - Indemnification', recommendation: 'Negotiate a mutual indemnification cap tied to 2x annual contract value with carve-outs for willful misconduct.' },
          { risk_name: 'Inadequate Data Protection', category: 'Compliance', severity: 'Critical', description: 'The data processing addendum does not include standard GDPR-required provisions for cross-border data transfers.', affected_clause: 'Exhibit B - Data Processing Agreement', recommendation: 'Add Standard Contractual Clauses and specify lawful basis for processing.' },
          { risk_name: 'Auto-Renewal Trap', category: 'Commercial', severity: 'High', description: 'Contract auto-renews for successive 3-year terms with only 90-day notice period and a 7% annual price escalation.', affected_clause: 'Section 3.2 - Term and Renewal', recommendation: 'Reduce auto-renewal to 1-year terms with 30-day notice and cap price increases at CPI.' },
          { risk_name: 'Broad IP Assignment', category: 'Intellectual Property', severity: 'High', description: 'Section 9.3 grants vendor broad rights to use client data for product improvement without clear limitations.', affected_clause: 'Section 9.3 - Intellectual Property Rights', recommendation: 'Narrow usage rights to anonymized and aggregated data only, with opt-out provisions.' },
          { risk_name: 'Weak SLA Remedies', category: 'Operational', severity: 'High', description: 'SLA credits are capped at 10% of monthly fees even for extended outages exceeding 48 hours.', affected_clause: 'Schedule A - Service Level Agreement', recommendation: 'Increase credit caps to 30% for critical outages and add termination right for persistent SLA failures.' },
          { risk_name: 'Limited Audit Rights', category: 'Compliance', severity: 'Medium', description: 'Audit rights are limited to once per year with 60-day advance notice requirement.', affected_clause: 'Section 12.4 - Audit', recommendation: 'Allow for-cause audits with 10 business days notice in addition to annual scheduled audits.' },
          { risk_name: 'Ambiguous Force Majeure', category: 'Legal', severity: 'Low', description: 'Force majeure definition includes pandemics but does not specify duration thresholds for contract termination.', affected_clause: 'Section 14.2 - Force Majeure', recommendation: 'Add a 90-day continuous force majeure termination trigger.' },
        ],
        risk_summary: { total_risks: 7, critical_count: 2, high_count: 3, medium_count: 1, low_count: 1, overall_risk_level: 'High' },
      },
      clause_summaries: {
        clauses: [
          { clause_title: 'Indemnification', section_reference: 'Section 8.1', original_excerpt: 'Customer shall indemnify, defend, and hold harmless Vendor from any and all claims...', plain_language_summary: 'You must cover all legal costs and damages if someone sues the vendor over your use of the service, with no limit on the amount.', significance: 'Critical', key_implications: 'Unlimited financial exposure for the customer in IP dispute scenarios.' },
          { clause_title: 'Data Processing', section_reference: 'Exhibit B', original_excerpt: 'Vendor shall process personal data in accordance with applicable data protection laws...', plain_language_summary: 'The vendor will handle your data following data protection laws, but the specific safeguards for international transfers are not spelled out.', significance: 'Critical', key_implications: 'Potential GDPR non-compliance risk for EU data subjects.' },
          { clause_title: 'Term and Renewal', section_reference: 'Section 3.2', original_excerpt: 'This Agreement shall automatically renew for successive three (3) year periods...', plain_language_summary: 'The contract keeps renewing every 3 years unless you cancel at least 90 days before it renews, with a 7% price increase each time.', significance: 'High', key_implications: 'Long lock-in periods with escalating costs if renewal notice is missed.' },
          { clause_title: 'Service Levels', section_reference: 'Schedule A', original_excerpt: 'Vendor shall maintain 99.5% uptime. Service credits shall not exceed 10% of monthly fees...', plain_language_summary: 'The vendor promises 99.5% uptime and will give you credits up to 10% of your monthly bill if they fail to meet this target.', significance: 'High', key_implications: 'Credit caps are low relative to potential business impact of extended outages.' },
        ],
        contract_overview: { contract_type: 'SaaS Master Services Agreement', parties: 'Acme Corp (Customer) vs. TechVentures Inc. (Vendor)', effective_date: 'March 1, 2026', total_clauses_analyzed: 4 },
      },
      redline_suggestions: {
        redlines: [
          { clause_reference: 'Section 8.1', original_text: 'Customer shall indemnify, defend, and hold harmless Vendor from any and all claims, damages, losses, and expenses arising from Customer\'s use of the Services.', suggested_revision: 'Each party shall indemnify the other against third-party claims arising from the indemnifying party\'s negligence or breach, subject to the limitation of liability set forth in Section 10.', priority: 'Critical', category: 'Indemnification', rationale: 'One-sided indemnification creates disproportionate risk. Mutual indemnification with liability caps is industry standard.', negotiation_note: 'This is a common negotiation point. Most vendors will accept mutual indemnification when presented with market comparisons.' },
          { clause_reference: 'Section 3.2', original_text: 'This Agreement shall automatically renew for successive three (3) year periods unless either party provides written notice of non-renewal at least ninety (90) days prior to the end of the then-current term.', suggested_revision: 'This Agreement shall automatically renew for successive one (1) year periods unless either party provides written notice of non-renewal at least thirty (30) days prior. Renewal pricing shall not exceed the prior year fees adjusted by CPI.', priority: 'High', category: 'Commercial Terms', rationale: 'Shorter renewal periods and reasonable price caps protect against cost escalation and provide flexibility.', negotiation_note: 'Push for 1-year terms first. The vendor may counter with 2-year terms as a compromise.' },
          { clause_reference: 'Schedule A', original_text: 'Service credits shall not exceed ten percent (10%) of the monthly fees applicable to the affected Service.', suggested_revision: 'Service credits shall not exceed thirty percent (30%) of the monthly fees. Customer may terminate upon thirty (30) days notice if uptime falls below 99.0% in any three (3) consecutive months.', priority: 'High', category: 'Service Levels', rationale: 'Higher credit caps and termination rights for persistent failures provide meaningful remedies.', negotiation_note: 'Frame this as alignment of incentives to motivate the vendor to maintain quality.' },
        ],
        redline_summary: { total_suggestions: 3, critical_count: 1, high_count: 2, medium_count: 0, low_count: 0, overall_assessment: 'The contract requires significant revisions before execution. The indemnification structure and auto-renewal terms pose the highest commercial risk and should be prioritized in negotiations.' },
      },
    },
  },
  {
    id: 'sample-2',
    contractName: 'Non-Disclosure Agreement - Project Alpha',
    date: 'February 10, 2026',
    status: 'completed',
    riskCount: 3,
    criticalCount: 0,
    highCount: 1,
    overallRiskLevel: 'Medium',
    data: {
      executive_summary: 'This mutual NDA is generally well-structured but has a few areas that could be strengthened, particularly around the definition of confidential information and the return/destruction obligations.',
      risk_assessment: {
        risks: [
          { risk_name: 'Broad Confidentiality Definition', category: 'Legal', severity: 'High', description: 'The definition of confidential information is overly broad and could inadvertently capture publicly available information.', affected_clause: 'Section 1 - Definitions', recommendation: 'Add explicit carve-outs for information that is independently developed or publicly known.' },
          { risk_name: 'No Return/Destruction Timeline', category: 'Operational', severity: 'Medium', description: 'No specific deadline for returning or destroying confidential information after termination.', affected_clause: 'Section 5 - Return of Materials', recommendation: 'Specify a 30-day window for return/destruction with certification requirement.' },
          { risk_name: 'Perpetual Obligation', category: 'Commercial', severity: 'Low', description: 'Confidentiality obligations survive indefinitely with no expiration.', affected_clause: 'Section 7 - Survival', recommendation: 'Limit survival period to 3-5 years post-termination, which is industry standard for NDAs.' },
        ],
        risk_summary: { total_risks: 3, critical_count: 0, high_count: 1, medium_count: 1, low_count: 1, overall_risk_level: 'Medium' },
      },
      clause_summaries: {
        clauses: [
          { clause_title: 'Confidential Information', section_reference: 'Section 1', original_excerpt: 'All information disclosed by either party...', plain_language_summary: 'Anything shared between the companies is treated as confidential, with some standard exceptions.', significance: 'High', key_implications: 'Broad scope may create compliance overhead for routine communications.' },
          { clause_title: 'Permitted Disclosures', section_reference: 'Section 3', original_excerpt: 'Receiving party may disclose to employees and contractors on a need-to-know basis...', plain_language_summary: 'You can share confidential info with team members who need it, as long as they agree to keep it confidential too.', significance: 'Medium', key_implications: 'Standard provision that adequately balances access with protection.' },
        ],
        contract_overview: { contract_type: 'Mutual Non-Disclosure Agreement', parties: 'Acme Corp vs. Beta Industries', effective_date: 'February 1, 2026', total_clauses_analyzed: 2 },
      },
      redline_suggestions: {
        redlines: [
          { clause_reference: 'Section 1', original_text: 'All information disclosed by either party to the other in connection with the Purpose shall be considered Confidential Information.', suggested_revision: 'All information disclosed by either party that is (a) marked as confidential, or (b) reasonably understood to be confidential given the nature of the information, shall be considered Confidential Information, excluding information that is publicly available or independently developed.', priority: 'High', category: 'Definitions', rationale: 'Adding marking requirements and explicit exclusions prevents overbroad scope and reduces compliance burden.', negotiation_note: 'Standard improvement that most parties will accept without pushback.' },
        ],
        redline_summary: { total_suggestions: 1, critical_count: 0, high_count: 1, medium_count: 0, low_count: 0, overall_assessment: 'Minor revisions needed. The NDA is largely acceptable with the recommended changes to the confidentiality definition.' },
      },
    },
  },
]

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [currentScreen, setCurrentScreen] = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [reviews, setReviews] = useState<SavedReview[]>([])
  const [selectedReview, setSelectedReview] = useState<SavedReview | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [showSampleData, setShowSampleData] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setReviews(parsed)
      }
    } catch {}
  }, [])

  const saveReviews = useCallback((updated: SavedReview[]) => {
    setReviews(updated)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    } catch {}
  }, [])

  const handleReviewComplete = useCallback((review: SavedReview) => {
    setReviews(prev => {
      const updated = [review, ...prev]
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)) } catch {}
      return updated
    })
  }, [])

  const handleDeleteReview = useCallback((id: string) => {
    setReviews(prev => {
      const updated = prev.filter(r => r.id !== id)
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)) } catch {}
      return updated
    })
  }, [])

  const handleViewReview = useCallback((review: SavedReview) => {
    setSelectedReview(review)
    setCurrentScreen('detail')
  }, [])

  const handleNavigate = useCallback((screen: string) => {
    setCurrentScreen(screen)
    if (screen !== 'detail') setSelectedReview(null)
  }, [])

  const displayReviews = showSampleData ? [...SAMPLE_REVIEWS, ...reviews] : reviews

  if (!mounted) return null

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        <Sidebar
          currentScreen={currentScreen}
          onNavigate={handleNavigate}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(prev => !prev)}
        />

        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="h-14 border-b border-border/40 bg-card flex items-center justify-between px-6 flex-shrink-0">
            <div className="flex items-center gap-2">
              {activeAgentId && (
                <Badge variant="outline" className="gap-1.5 animate-pulse">
                  <FiActivity className="w-3 h-3 text-green-500" />
                  <span className="text-xs">Processing...</span>
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch
                id="sample-toggle"
                checked={showSampleData}
                onCheckedChange={setShowSampleData}
              />
            </div>
          </header>

          <main className="flex-1 overflow-hidden flex flex-col">
            {currentScreen === 'dashboard' && (
              <Dashboard
                reviews={displayReviews}
                onNavigate={handleNavigate}
                onViewReview={handleViewReview}
                onDeleteReview={handleDeleteReview}
              />
            )}
            {currentScreen === 'history' && (
              <Dashboard
                reviews={displayReviews}
                onNavigate={handleNavigate}
                onViewReview={handleViewReview}
                onDeleteReview={handleDeleteReview}
              />
            )}
            {currentScreen === 'review' && (
              <ReviewScreen
                onReviewComplete={handleReviewComplete}
                onBack={() => handleNavigate('dashboard')}
                setActiveAgentId={setActiveAgentId}
              />
            )}
            {currentScreen === 'detail' && selectedReview && (
              <ReviewDetail
                review={selectedReview}
                onBack={() => handleNavigate('dashboard')}
              />
            )}
          </main>

          <footer className="border-t border-border/40 bg-card px-6 py-3 flex-shrink-0">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground flex-shrink-0">
                <FiCpu className="w-3 h-3" />
                <span className="font-medium">Powered by</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {AGENTS.map((agent, idx) => (
                  <div key={agent.id} className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/40'}`} />
                    <span className="text-xs text-muted-foreground" title={agent.role}>{agent.name}</span>
                    {idx < AGENTS.length - 1 && <Separator orientation="vertical" className="h-3 mx-1" />}
                  </div>
                ))}
              </div>
            </div>
          </footer>
        </div>
      </div>
    </ErrorBoundary>
  )
}
