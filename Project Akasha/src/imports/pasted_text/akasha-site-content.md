# Akasha Site Content Database

Source: https://sync-wake-09008689.figma.site/

Scrape date: 2026-05-19

Method: Public Figma site HTML, Figma JSON bundle, and compiled React component bundle were inspected. The app is a JavaScript-rendered Figma Make site with hardcoded route and dataset content.

## 1. Site Metadata

| Field | Value |
|---|---|
| Site title | Akasha |
| Description | Centralizes renewable energy project insights for leadership and PMO users, offering real-time dashboards, risk management, and AI-driven analytics. |
| Robots | noindex |
| Bundle id | 88a81a38-057e-4cb2-887c-99d97b49bfa0 |
| Source code hash | 2c2cd97cd48a87a92d56de0ae74918b72b6ce868 |
| Bundle creation date | 2026-05-04 11:47:40 UTC |
| Runtime | Figma Make published site |

## 2. Application Routes

| Route | Classification | Visible content |
|---|---|---|
| `/login` | Authentication / login | AKASHA Intelligence System login, username/password fields, secure connection text, embedded AI assistant |
| `/` | Main dashboard | Execution & Simulation shell with Portfolio Dashboard, Automation & Alerts, and AI Visualization tabs |
| `/project/:projectId` | Project detail | Deep-dive project intelligence dashboard. The component always renders Solar 600MW - Karnataka content, regardless of `projectId`. |
| `/risk` | Risk management | Risk & Exception Management console |
| `/assistant` | AI assistant | AI Insight Assistant with quick queries and deterministic response branches |
| `/system` | Data/API monitoring | Data & API Status page |
| `/visualization` | Redirect | Redirects to `/` |
| `/portfolio` | Redirect | Redirects to `/` |
| `/automation` | Redirect | Redirects to `/` |

## 3. Global Shell

### Sidebar Navigation

| Label | Path |
|---|---|
| Execution & Simulation | `/` |
| Risk | `/risk` |
| AI Assistant | `/assistant` |
| System | `/system` |

### Header Filters And Status

| Control | Values |
|---|---|
| Project filter | All Projects, Solar, Wind, Hybrid |
| Region filter | All Regions, North, South, East, West |
| Status badge | Online |
| Notification badge | 3 |
| User | Admin |
| User initials | PA |
| Version | v2.4.1 |
| Sync | 2m ago |

## 4. Login Page

### Login Card

| Field | Content |
|---|---|
| Brand | AKASHA |
| Product | Intelligence System |
| Tagline | Unified Intelligence for Project Visibility |
| Username placeholder | Enter username |
| Password placeholder | Enter password |
| Submit button | Access System |
| Security status | Secure Connection |
| Footer | Enterprise Security - Audit Logged |

### Login Assistant

Initial message: Hello! I'm Akasha AI Assistant. How can I help you today?

| User query classification | Bot response |
|---|---|
| Default | I can help you with project information, risk analysis, and system status once you log in. |
| Contains `login` or `access` | To access the Akasha Intelligence System, please enter your credentials above. You can use any username and password for this demo. |
| Contains `help` or `what` | Akasha is a Cross Platform Intelligence System for renewable energy projects. It provides portfolio management, risk analysis, automation alerts, and AI-powered insights. |
| Contains `feature` | Key features include: Executive Portfolio Dashboard, Risk Management, Automation & Alerts, AI Visualization, and System Status monitoring. |

Input placeholder: Ask me anything...

## 5. Main Dashboard Tabs

| Tab id | Label | Component |
|---|---|---|
| portfolio | Portfolio Dashboard | Portfolio status, progress, CAPEX, procurement, transmission, project table, trend charts |
| automation | Automation & Alerts | Pending alerts, automation mode, event timeline |
| visualization | AI Visualization | Project roadmap, impacts, dependencies, AI recommendations |

## 6. Portfolio Dashboard

### Portfolio KPIs

| Label | Value | Subtext | Trend |
|---|---:|---|---:|
| Portfolio Status | Green | 92% on track | +5% |
| Progress vs Plan | 87% | Against baseline | -3% |
| CAPEX Utilization | INR 12,450 Cr | 68% allocated | +12% |
| Procurement | Amber | 3 critical POs | 0% |
| Transmission | 76% | 12 of 16 ready | +8% |

### Project Portfolio

| ID | Project | Progress | Planned | CAPEX (Cr) | Status | Risks |
|---|---|---:|---:|---:|---|---|
| p1 | Solar 500 - Rajasthan | 92% | 95% | 4200 | green | None |
| p2 | Wind 350 - Gujarat | 78% | 85% | 3100 | amber | Schedule |
| p3 | Hybrid 400 - Maharashtra | 85% | 88% | 3600 | green | None |
| p4 | Solar 600 - Karnataka | 65% | 80% | 5200 | red | Budget; Logistics |
| p5 | Wind 250 - Tamil Nadu | 88% | 90% | 2350 | green | None |

### Portfolio Progress Trend

| ID | Month | Planned | Actual |
|---|---|---:|---:|
| t1 | Oct | 65 | 62 |
| t2 | Nov | 70 | 68 |
| t3 | Dec | 75 | 71 |
| t4 | Jan | 80 | 78 |
| t5 | Feb | 85 | 82 |
| t6 | Mar | 90 | 87 |
| t7 | Apr | 95 | 90 |

## 7. Automation & Alerts

### Pending Alerts

| ID | Title | Message | Severity | Timestamp | Actions | Status |
|---:|---|---|---|---|---|---|
| 1 | Budget Threshold Alert | Project CAPEX utilization for Karnataka Solar has crossed 70%. Consider reviewing allocation. | medium | 2026-04-27 14:30:00 | Review Budget; Approve Continuation; Flag for CFO | pending |
| 2 | Vendor Response Delay | SolarTech Industries has not responded to PO-2024-3421 query for 5 days. Recommend manual follow-up. | low | 2026-04-27 11:08:33 | Send Reminder; Escalate to Procurement; Switch Vendor | pending |
| 3 | Progress Variance Detected | Digital DPR shows 5% variance from P6 baseline for Gujarat Wind project. Advisory notification sent to PMO. | low | 2026-04-27 06:15:41 | Investigate Cause; Update Baseline; Ignore Variance | pending |

### Automation Event Timeline

| ID | Timestamp | System | Trigger | Condition | Action | Severity | Status | Mode |
|---:|---|---|---|---|---|---|---|---|
| 1 | 2026-04-27 09:15:32 | SAP Ariba | PO Amendment Delay | PO-2024-4567 pending approval >72hrs | Escalation sent to CFO desk + SMS alert | high | completed | auto |
| 2 | 2026-04-27 08:42:18 | Primavera P6 | Schedule Slippage Detected | Foundation phase 12% behind baseline | Updated critical path + Notified Project Manager | medium | completed | auto |
| 3 | 2026-04-27 07:30:05 | Logistics Tracker | Module Dispatch Delay | Batch-9 dispatch missed by 48hrs | Vendor escalation email + Auto-rescheduling | high | in-progress | auto |
| 4 | 2026-04-27 06:15:41 | Digital DPR | Progress Mismatch | DPR shows 5% variance from P6 baseline | Advisory notification to PMO team | low | completed | advisory |
| 5 | 2026-04-26 22:18:29 | Transmission Connectivity | Equipment Readiness Alert | Bay-B equipment ETA changed to May 15 | Risk register updated + Schedule impact analysis triggered | medium | completed | auto |
| 6 | 2026-04-26 18:45:12 | SAP Finance | Budget Threshold Breach | Project CAPEX utilization crossed 70% | Finance review meeting scheduled + Dashboard alert | medium | completed | auto |
| 7 | 2026-04-26 14:22:56 | Logistics Tracker | Delivery Confirmation | Module Batch-8 delivered and verified | Inventory updated + Erection team notified | info | completed | auto |
| 8 | 2026-04-26 11:08:33 | SAP Ariba | Vendor Non-Response | PO-2024-3421 query unanswered >5 days | Advisory to procurement team for manual follow-up | low | completed | advisory |

## 8. AI Visualization

### Roadmap Summary KPIs

| Metric | Value | Detail |
|---|---:|---|
| High Impact | 2 | Critical issues |
| Dependencies | 3 | Cross-project links |
| At Risk | 2 | Projects affected |
| On Track | 3 | Projects healthy |

### Project Roadmap

| ID | Project | Start | Duration | Progress | Status | Dependencies |
|---|---|---:|---:|---:|---|---|
| p1 | Solar 500MW - Rajasthan | 0 | 12 | 92% | green | None |
| p2 | Wind 350MW - Gujarat | 2 | 10 | 78% | amber | None |
| p3 | Hybrid 400MW - Maharashtra | 1 | 11 | 85% | green | None |
| p4 | Solar 600MW - Karnataka | 3 | 14 | 65% | red | None |
| p5 | Wind 250MW - Tamil Nadu | 4 | 9 | 88% | green | p4 |

Timeline labels: Oct, Nov, Dec, Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov.

### Impact Records

| Project ID | Project | Type | Severity | Description | Affected projects |
|---|---|---|---|---|---|
| p2 | Wind 350MW - Gujarat | schedule | medium | Foundation delay affecting downstream M&E work | p2 |
| p4 | Solar 600MW - Karnataka | logistics | high | Module delivery delay cascading to erection phase | p4 |
| p4 | Solar 600MW - Karnataka | transmission | high | Bay-B equipment delay blocking grid connection | p4; p5 |
| p4 | Solar 600MW - Karnataka | budget | medium | Budget overrun may impact resource allocation for other projects | p4; p5 |
| p5 | Wind 250MW - Tamil Nadu | transmission | low | Shared substation dependency with Karnataka project | p4; p5 |

### Critical Impact Alert

AI has identified 2 high-severity impacts requiring immediate attention.

| Project | Critical description |
|---|---|
| Solar 600MW - Karnataka | Module delivery delay cascading to erection phase |
| Solar 600MW - Karnataka | Bay-B equipment delay blocking grid connection |

### AI Recommendations

| # | Recommendation |
|---:|---|
| 1 | Prioritize Bay-B equipment procurement for Karnataka project to prevent cascading delays to Tamil Nadu Wind project |
| 2 | Consider reallocating foundation resources from Rajasthan (ahead of schedule) to Gujarat (7% behind) |
| 3 | Budget overrun in Karnataka may impact resource allocation - initiate early approval process for contingency funds |

## 9. Project Detail Route

Route pattern: `/project/:projectId`

Note: The component reads `projectId` from the route but does not use it in the rendered data. All project detail URLs render the same Solar 600MW - Karnataka detail page.

### Project Header

| Field | Value |
|---|---|
| Title | Solar 600MW - Karnataka |
| Subtitle | Project Intelligence Dashboard - Deep Dive View |
| Status | RED - High Risk |

### Project KPIs

| Metric | Value | Detail |
|---|---:|---|
| Schedule Progress | 65% | 15% behind planned |
| CAPEX Utilized | INR 3,640 Cr | 70% of INR 5,200 Cr allocation |
| Module Batches Delivered | 8 of 12 | 1 batch delayed by 15 days |
| Transmission Bays Ready | 1 of 2 | Bay-B pending equipment |

### Schedule: P6 Planned vs Actual

| Phase | Planned | Actual |
|---|---:|---:|
| Site Prep | 100 | 100 |
| Civil Works | 100 | 95 |
| Foundation | 85 | 78 |
| Erection | 60 | 52 |
| M&E Works | 40 | 35 |
| Testing | 15 | 10 |

### Execution: DPR Daily Progress

| Date | Cumulative |
|---|---:|
| Apr 20 | 45 |
| Apr 21 | 48 |
| Apr 22 | 52 |
| Apr 23 | 54 |
| Apr 24 | 58 |
| Apr 25 | 62 |
| Apr 26 | 65 |

### Finance: SAP CAPEX & Approvals

| Metric | Detail | Value |
|---|---|---:|
| Total PO Value | Released through SAP Ariba | INR 4,890 Cr |
| Pending Amendments | Awaiting approval workflow | 3 POs |
| Budget Variance | Against approved baseline | +8.2% |

### Logistics: Module Dispatch Status

| Status | Detail | Value |
|---|---|---:|
| Delivered Batches | On-site and verified | 8 Batches |
| In Transit | GPS tracked shipments | 2 Batches |
| Delayed Dispatch | Vendor non-response | 2 Batches |

### Transmission & Dependency Tracker

| Type | Item | Status | Impact | Target date |
|---|---|---|---|---|
| Transmission | Bay-A Readiness | completed | None | Apr 15, 2026 |
| Transmission | Bay-B Equipment | in-progress | Medium | May 10, 2026 |
| Logistics | Module Batch-3 Dispatch | delayed | High | Apr 30, 2026 |
| Procurement | Inverter PO Amendment | in-progress | Medium | May 05, 2026 |
| Transmission | Line Clearance | completed | None | Mar 28, 2026 |

## 10. Risk & Exception Management

### Page Header

| Field | Value |
|---|---|
| Title | Risk & Exception Management |
| Subtitle | Centralized risk console with predictive alerts and mitigation tracking |
| Control | Filter Risks |

### Risk Concentration

| ID | Label | Count | Severity | Color |
|---|---|---:|---|---|
| rc1 | Budget Overrun | 4 | high | #dc2626 |
| rc2 | Schedule Delays | 7 | high | #f59e0b |
| rc3 | Vendor Issues | 3 | medium | #10B981 |
| rc4 | Technical Risks | 2 | low | #10B981 |

### High-Risk Projects

| ID | Project | Risks | CAPEX (Cr) | Utilized (Cr) | Completion | Severity | Risk score |
|---|---|---|---:|---:|---:|---|---:|
| p4 | Solar 600MW - Karnataka | Budget +8.2%; Schedule -15%; Logistics Delay | 5200 | 3640 | 65% | high | 8.5 |
| p2 | Wind 350MW - Gujarat | Schedule -7%; Foundation Issues | 3100 | 2170 | 78% | medium | 5.2 |
| p1 | Solar 500MW - Rajasthan | Transmission Delay | 4200 | 2940 | 92% | low | 2.1 |

### Pending Approvals

| ID | Type | Item | Value | Pending | Approver | Impact |
|---|---|---|---:|---|---|---|
| pa1 | PO Amendment | Inverter Upgrade - PO-2024-4567 | INR 145 Cr | 72 hrs | CFO Desk | High |
| pa2 | Budget Reallocation | Civil Works Extension - Karnataka | INR 85 Cr | 48 hrs | Finance Committee | Medium |
| pa3 | Contract Amendment | O&M Agreement Extension | INR 32 Cr | 96 hrs | Legal & Commercial | Low |
| pa4 | Vendor Change | Module Supplier Switch - Gujarat | INR 210 Cr | 24 hrs | Procurement Head | High |

### Vendor Issues

| ID | Vendor | Issue | Duration | Project | Status | Risk level |
|---|---|---|---|---|---|---|
| vi1 | SolarTech Industries | Module Batch-9 Dispatch Delay | 15 days overdue | Karnataka Solar 600MW | escalated | high |
| vi2 | WindPower Equipment Ltd | Quality Inspection Failed - Nacelle | 8 days pending | Gujarat Wind 350MW | in-progress | medium |
| vi3 | GridConnect Systems | Bay Equipment Delivery Postponed | 12 days delay | Karnataka Solar 600MW | escalated | high |

### Risk Score Matrix

| ID | Project | Short name | Budget | Schedule | Logistics | Technical | Overall |
|---|---|---|---:|---:|---:|---:|---:|
| hm1 | Karnataka Solar | KAR | 8.5 | 7.8 | 6.5 | 3.2 | 8.5 |
| hm2 | Gujarat Wind | GUJ | 5.2 | 6.1 | 3.8 | 4.5 | 5.2 |
| hm3 | Rajasthan Solar | RAJ | 2.1 | 1.8 | 2.3 | 1.5 | 2.1 |
| hm4 | Maharashtra Hybrid | MAH | 2.8 | 2.5 | 2.0 | 2.2 | 2.8 |
| hm5 | Tamil Nadu Wind | TN | 1.9 | 2.3 | 1.5 | 1.8 | 1.9 |

Risk legend: 0-3, 3-5, 5-7, 7-10.

## 11. AI Insight Assistant

### Static UI Content

| Field | Value |
|---|---|
| Page title | AI Insight Assistant |
| Subtitle | Powered by enterprise AI |
| Status | Active |
| Initial system message | AI Insight Assistant ready. Ask questions about projects, risks, budgets, or schedules. |
| Input placeholder | Ask about projects, risks, budgets... |
| Loading message | Analyzing data... |

### Quick Insights

| Text | Category |
|---|---|
| Why is Karnataka Solar delayed? | Schedule |
| Show budget risk projects | Finance |
| What approvals are blocking progress? | Risk |
| Compare actual vs planned progress | Analytics |

### Capabilities

| Capability |
|---|
| Cross-platform data analysis |
| Root cause identification |
| Risk prediction |
| Actionable recommendations |

### Assistant Response Branches

#### Delay / Karnataka Query

Content: Analysis of Karnataka Solar 600MW delay factors:

| Insight | Value | Source | Details |
|---|---|---|---|
| Schedule Impact | 15% behind baseline | Primavera P6 | Foundation phase showing 12% slippage, contributing to overall delay |
| Logistics Bottleneck | Module Batch-9 delayed 15 days | Logistics Tracker | Vendor SolarTech Industries non-responsive on dispatch timeline |
| Transmission Dependency | Bay-B equipment postponed to May 15 | Transmission Connectivity | Equipment delivery delay impacts grid connection readiness |

Recommendation: Immediate actions: (1) Escalate vendor issue to procurement head, (2) Parallel track Bay-A commissioning, (3) Expedite remaining foundation work with additional resources.

#### Budget / Risk Query

Content: Budget risk analysis across portfolio:

| Insight | Value | Source | Details |
|---|---|---|---|
| High Risk Projects | 1 project identified | SAP Finance | Karnataka Solar 600MW showing +8.2% budget variance |
| Portfolio Budget Health | 68% CAPEX utilized | SAP Finance | INR 12,450 Cr utilized of INR 18,300 Cr total allocation |
| Pending Approvals | 3 critical POs | SAP Ariba | Total value INR 472 Cr awaiting approval, causing procurement delays |

Recommendation: Priority action: Expedite CFO approval for PO-2024-4567 (INR 145 Cr inverter upgrade) to prevent Karnataka project schedule impact.

#### Approval / Blocking Query

Content: Current approval bottlenecks identified:

| Insight | Value | Source | Details |
|---|---|---|---|
| Finance Approvals | 2 PO amendments pending | SAP Ariba | PO-2024-4567 (72 hrs) and Budget reallocation (48 hrs) |
| Contract Reviews | 1 O&M agreement | Legal & Commercial | 96 hours pending, INR 32 Cr contract extension |
| Vendor Changes | 1 supplier switch | Procurement | Gujarat project module supplier, 24 hrs pending |

Recommendation: Escalate to CFO desk for immediate review of high-value PO amendments blocking critical path activities.

#### Progress / Compare Query

Content: Portfolio progress analysis:

| Insight | Value | Source | Details |
|---|---|---|---|
| Overall Progress | 87% actual vs 92% planned | Primavera P6 | Portfolio running 5% behind baseline across all projects |
| Top Performer | Rajasthan Solar 500MW | Digital DPR | 92% complete, only 3% variance from planned schedule |
| Attention Required | Karnataka Solar 600MW | Multiple Systems | 65% complete vs 80% planned - highest variance in portfolio |

Recommendation: Focus resources on Karnataka project to recover schedule. Consider reallocating teams from Rajasthan project which is ahead of schedule.

#### Summary / Executive Query

Content: Executive summary generated:

| Insight | Value | Source | Details |
|---|---|---|---|
| Portfolio Status | Green (92% on track) | All Systems | 5 active projects totaling 2,100 MW capacity |
| Financial Health | INR 12,450 Cr utilized | SAP Finance | 68% of allocated CAPEX, on track for Q2 targets |
| Key Risks | 1 high-risk project | Risk Management | Karnataka Solar requires immediate attention for budget and schedule |

Recommendation: Portfolio healthy overall. Focus executive attention on Karnataka Solar 600MW recovery plan and vendor escalations.

#### Default Query

I can help analyze project data, risks, budgets, schedules, and approvals. Try asking about specific projects, delays, budget risks, or portfolio comparisons.

## 12. Data & API Status

### Page Header

| Field | Value |
|---|---|
| Title | Data & API Status |
| Subtitle | Real-time monitoring of integrated enterprise systems |
| Operational status | 5 of 6 Systems Operational |

### System KPIs

| Metric | Value |
|---|---:|
| Healthy Systems | 5 |
| Average Uptime | 99.76% |
| Avg Response Time | 523ms |
| Total Records/Day | 105,953 |

### Integrated Systems Overview

| System | Endpoint | Status | Last sync | Uptime | Avg response | Data validation | Records/day |
|---|---|---|---|---:|---:|---|---:|
| SAP Finance | api.sap.enterprise/finance/v2 | healthy | 2 min ago | 99.97% | 245ms | passed | 15,247 |
| SAP Ariba | ariba.api.sap.com/procurement | healthy | 5 min ago | 99.94% | 312ms | passed | 8,934 |
| Primavera P6 | p6.oracle.cloud/projects/api | delayed | 18 min ago | 98.82% | 1,842ms | warning | 23,156 |
| Digital DPR | dpr.internal.systems/daily-reports | healthy | 1 min ago | 99.99% | 89ms | passed | 42,891 |
| Transmission Connectivity | grid.transmission.api/connectivity | healthy | 8 min ago | 99.85% | 456ms | passed | 3,267 |
| Logistics Module Tracker | logistics.tracking.api/modules | healthy | 3 min ago | 99.91% | 198ms | passed | 12,458 |

### API Response Time Series

| Time | SAP | Ariba | P6 | DPR | Transmission | Logistics |
|---|---:|---:|---:|---:|---:|---:|
| 00:00 | 240 | 310 | 1820 | 85 | 450 | 195 |
| 04:00 | 235 | 305 | 1765 | 88 | 445 | 192 |
| 08:00 | 250 | 320 | 1890 | 92 | 470 | 205 |
| 12:00 | 245 | 312 | 1842 | 89 | 456 | 198 |
| 16:00 | 238 | 308 | 1798 | 86 | 448 | 196 |
| 20:00 | 242 | 315 | 1815 | 90 | 452 | 200 |

### Data Synchronization

| Setting | Value |
|---|---|
| Sync Frequency | Every 5 minutes |
| Cache Strategy | Redis + Memory |
| Retry Logic | Exponential Backoff |
| Error Handling | Auto-Escalation |

### Security & Compliance

| Setting | Value |
|---|---|
| Authentication | OAuth 2.0 + mTLS |
| Encryption | AES-256 + TLS 1.3 |
| Audit Logging | Enabled |
| Compliance | ISO 27001 |

