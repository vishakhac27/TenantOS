import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BuildingComplex, Cake, CalendarDays, ChartColumn, Check, ChevronRight, Clock, LifeBuoy, Lock, Moon, Plug, Receipt, ShieldCheck, Sparkles, Sun, Target, UserPlus, Users, Wallet, Zap,
} from 'lucide-react';

const FEATURES = [
  {
    "slug": "tenants",
    "icon": BuildingComplex,
    "color": "#13B5A3",
    "tag": "Multi-tenancy",
    "title": "Instant workspaces",
    "text": "Every company self-onboards in under two minutes and gets its own branded HR workspace on its own subdomain.",
    "stats": [
      [
        "< 2 min",
        "to go live"
      ],
      [
        "7",
        "toggleable modules"
      ],
      [
        "∞",
        "tenants"
      ]
    ],
    "rows": [
      [
        "Workspace",
        "acme.tenantos.io"
      ],
      [
        "Brand colour",
        "#13B5A3"
      ],
      [
        "Currency",
        "INR (₹)"
      ],
      [
        "Modules enabled",
        "7 of 7"
      ]
    ],
    "points": [
      [
        "Self-serve signup",
        "A three-step wizard creates the tenant, the first HR admin and a ready-to-use workspace."
      ],
      [
        "Own subdomain",
        "acme.tenantos.io, globex.tenantos.io – each company signs in to its own address."
      ],
      [
        "White-label branding",
        "Logo text, brand colour, currency and timezone are configured per tenant."
      ],
      [
        "Module switches",
        "Turn payroll, recruitment, expenses and more on or off for each company."
      ]
    ]
  },
  {
    "slug": "isolation",
    "icon": Lock,
    "color": "#6C5CE7",
    "tag": "Security",
    "title": "Isolated by design",
    "text": "Tenant ID travels with every request. One company can never read, change or even guess another company’s data.",
    "stats": [
      [
        "100%",
        "scoped queries"
      ],
      [
        "2",
        "roles per tenant"
      ],
      [
        "Every",
        "action logged"
      ]
    ],
    "rows": [
      [
        "tenant_id",
        "t_acme (from session)"
      ],
      [
        "Employees returned",
        "12"
      ],
      [
        "Other tenants visible",
        "0"
      ],
      [
        "Last audit entry",
        "Approved leave"
      ]
    ],
    "points": [
      [
        "Session-scoped queries",
        "The tenant is read from the signed-in session, never from the request body."
      ],
      [
        "Role-based access",
        "HR admins and employees see different data on the very same screen."
      ],
      [
        "Full audit trail",
        "Every sensitive action is logged with actor, target and time."
      ],
      [
        "Support mode",
        "Platform admins can enter a tenant read-through with a visible banner and audit entry."
      ]
    ]
  },
  {
    "slug": "people",
    "icon": Users,
    "color": "#3B82F6",
    "tag": "Core HR",
    "title": "People & org chart",
    "text": "A living directory with profiles, reporting lines, departments, birthdays and work anniversaries.",
    "stats": [
      [
        "1",
        "source of truth"
      ],
      [
        "Click",
        "to any profile"
      ],
      [
        "Live",
        "org chart"
      ]
    ],
    "rows": [
      [
        "Karthik Menon",
        "Engineering Manager"
      ],
      [
        "Meera Iyer",
        "Design Lead"
      ],
      [
        "Sanjay Gupta",
        "Head of Sales"
      ],
      [
        "Neha Kapoor",
        "Finance Lead"
      ]
    ],
    "points": [
      [
        "Rich profiles",
        "Contact, role, manager, tenure, attendance, leave and payslips in one place."
      ],
      [
        "Interactive org chart",
        "Expand the hierarchy and click anyone to open their profile."
      ],
      [
        "Department views",
        "Headcount, cost and people per department at a glance."
      ],
      [
        "Celebrations",
        "Never miss a birthday or a work anniversary again."
      ]
    ]
  },
  {
    "slug": "attendance",
    "icon": Clock,
    "color": "#0EA5E9",
    "tag": "Time",
    "title": "Attendance",
    "text": "One-tap check-in and check-out with monthly logs, a live team board and punctuality insights.",
    "stats": [
      [
        "1 tap",
        "check-in"
      ],
      [
        "Live",
        "team board"
      ],
      [
        "Auto",
        "LOP calculation"
      ]
    ],
    "rows": [
      [
        "Present today",
        "10 of 12"
      ],
      [
        "Late arrivals",
        "2"
      ],
      [
        "On leave",
        "1"
      ],
      [
        "Avg. working hours",
        "8h 52m"
      ]
    ],
    "points": [
      [
        "One-tap punch",
        "Check in and out from desktop or phone, with timestamps stored per tenant."
      ],
      [
        "Monthly calendar",
        "A colour-coded calendar of present, late, leave and holiday days."
      ],
      [
        "Team board",
        "See who is in, late or away today."
      ],
      [
        "Payroll-ready",
        "Attendance and unpaid leave flow straight into payslips."
      ]
    ]
  },
  {
    "slug": "leave",
    "icon": CalendarDays,
    "color": "#F97316",
    "tag": "Time",
    "title": "Leave management",
    "text": "Balances, requests and approvals with a team calendar that shows who is away and when.",
    "stats": [
      [
        "4",
        "leave types"
      ],
      [
        "Instant",
        "notifications"
      ],
      [
        "0",
        "spreadsheets"
      ]
    ],
    "rows": [
      [
        "Ravi Kumar · Casual",
        "Pending"
      ],
      [
        "Priya Nair · Sick",
        "Approved"
      ],
      [
        "Arjun Das · Earned",
        "Pending"
      ],
      [
        "Neha Kapoor · Casual",
        "Rejected"
      ]
    ],
    "points": [
      [
        "Policy-aware balances",
        "Casual, sick, earned and unpaid leave tracked per employee."
      ],
      [
        "One-click approvals",
        "Approve or reject from the request page; the employee is notified instantly."
      ],
      [
        "Team calendar",
        "Spot clashes before approving."
      ],
      [
        "Weekend-smart",
        "Weekends are skipped automatically when counting days."
      ]
    ]
  },
  {
    "slug": "payroll",
    "icon": Wallet,
    "color": "#16A34A",
    "tag": "Money",
    "title": "Payroll & payslips",
    "text": "Salary structures, statutory deductions, reimbursements and printable payslips in a single click.",
    "stats": [
      [
        "Auto",
        "deductions"
      ],
      [
        "PDF",
        "payslips"
      ],
      [
        "1 click",
        "payroll run"
      ]
    ],
    "rows": [
      [
        "Gross pay",
        "₹65,000"
      ],
      [
        "PF + PT",
        "− ₹4,100"
      ],
      [
        "Reimbursements",
        "+ ₹1,999"
      ],
      [
        "Net pay",
        "₹62,899"
      ]
    ],
    "points": [
      [
        "Structured pay",
        "Basic, HRA and special allowance computed from monthly gross."
      ],
      [
        "Deductions built-in",
        "PF, professional tax and loss-of-pay from approved unpaid leave."
      ],
      [
        "Reimbursements",
        "Approved expenses are added to the next payslip."
      ],
      [
        "Print or save PDF",
        "Beautiful payslips employees can download themselves."
      ]
    ]
  },
  {
    "slug": "expenses",
    "icon": Receipt,
    "color": "#EC4899",
    "tag": "Money",
    "title": "Expenses",
    "text": "Employees claim, managers approve, finance reimburses – with a clear status at every step.",
    "stats": [
      [
        "6",
        "categories"
      ],
      [
        "3-step",
        "workflow"
      ],
      [
        "Auto",
        "payslip sync"
      ]
    ],
    "rows": [
      [
        "Client lunch",
        "₹2,850 · Pending"
      ],
      [
        "Figma licence",
        "₹1,999 · Approved"
      ],
      [
        "Flight to Pune",
        "₹9,800 · Reimbursed"
      ],
      [
        "Team dinner",
        "₹3,800 · Rejected"
      ]
    ],
    "points": [
      [
        "Claim in seconds",
        "Pick a category, amount and note. Done."
      ],
      [
        "Approval workflow",
        "Pending → Approved → Reimbursed, with notifications."
      ],
      [
        "Category insights",
        "See where money goes by category and by person."
      ],
      [
        "Payroll sync",
        "Reimbursed claims land on the next payslip automatically."
      ]
    ]
  },
  {
    "slug": "recruitment",
    "icon": UserPlus,
    "color": "#A855F7",
    "tag": "Talent",
    "title": "Recruitment",
    "text": "Open roles, track candidates on a kanban pipeline and hire without leaving the platform.",
    "stats": [
      [
        "5",
        "pipeline stages"
      ],
      [
        "Click",
        "to move"
      ],
      [
        "Notes",
        "& ratings"
      ]
    ],
    "rows": [
      [
        "Senior Frontend Engineer",
        "4 candidates"
      ],
      [
        "Product Designer",
        "3 candidates"
      ],
      [
        "Inside Sales Associate",
        "3 candidates"
      ],
      [
        "Offers out",
        "1"
      ]
    ],
    "points": [
      [
        "Job board",
        "Open roles with department, location and openings."
      ],
      [
        "Kanban pipeline",
        "Applied → Screening → Interview → Offer → Hired, one click per move."
      ],
      [
        "Candidate profiles",
        "Ratings, notes, source and experience in one view."
      ],
      [
        "Hiring funnel",
        "Know where candidates drop off."
      ]
    ]
  },
  {
    "slug": "performance",
    "icon": Target,
    "color": "#F43F5E",
    "tag": "Talent",
    "title": "Goals & performance",
    "text": "OKR-style goals with key results that employees tick off and managers can follow in real time.",
    "stats": [
      [
        "OKR",
        "style"
      ],
      [
        "Live",
        "progress"
      ],
      [
        "Per-person",
        "goals"
      ]
    ],
    "rows": [
      [
        "Refresh the design system",
        "75%"
      ],
      [
        "Automate month-end close",
        "100%"
      ],
      [
        "Hit Q1 revenue target",
        "33%"
      ],
      [
        "Migrate payments service",
        "33%"
      ]
    ],
    "points": [
      [
        "Goals with key results",
        "Break big goals into measurable steps."
      ],
      [
        "Live progress",
        "Progress updates as soon as a key result is completed."
      ],
      [
        "Team visibility",
        "HR sees every goal across the company."
      ],
      [
        "Review-ready",
        "Walk into appraisals with data instead of memory."
      ]
    ]
  },
  {
    "slug": "helpdesk",
    "icon": LifeBuoy,
    "color": "#EAB308",
    "tag": "Support",
    "title": "HR helpdesk",
    "text": "Employees raise IT, payroll, facilities and HR requests; the team replies in a threaded conversation.",
    "stats": [
      [
        "5",
        "categories"
      ],
      [
        "3",
        "priorities"
      ],
      [
        "Threaded",
        "replies"
      ]
    ],
    "rows": [
      [
        "Laptop battery draining",
        "In progress"
      ],
      [
        "Missing reimbursement",
        "Open"
      ],
      [
        "CRM admin access",
        "Resolved"
      ],
      [
        "Ergonomic chair",
        "Open"
      ]
    ],
    "points": [
      [
        "Categorised tickets",
        "IT, payroll, facilities, HR and access."
      ],
      [
        "Priorities & status",
        "Open, In progress, Resolved – always visible."
      ],
      [
        "Threaded replies",
        "Everything about a request in one conversation."
      ],
      [
        "Notifications",
        "Both sides are alerted when something changes."
      ]
    ]
  },
  {
    "slug": "reports",
    "icon": ChartColumn,
    "color": "#06B6D4",
    "tag": "Insights",
    "title": "Reports & analytics",
    "text": "Headcount, attendance, leave and payroll cost visualised – click any chart to drill into the people behind it.",
    "stats": [
      [
        "6",
        "live charts"
      ],
      [
        "Click",
        "to drill down"
      ],
      [
        "Real-time",
        "data"
      ]
    ],
    "rows": [
      [
        "Headcount",
        "12"
      ],
      [
        "Avg. attendance",
        "91%"
      ],
      [
        "Monthly payroll",
        "₹1,242,000"
      ],
      [
        "Late arrivals",
        "8%"
      ]
    ],
    "points": [
      [
        "Headcount by department",
        "See team sizes and monthly cost."
      ],
      [
        "Attendance trend",
        "Two weeks of presence at a glance."
      ],
      [
        "Leave & expense mix",
        "Understand patterns before they become problems."
      ],
      [
        "Drill-down",
        "Click a bar to open the matching employee list."
      ]
    ]
  },
  {
    "slug": "integrations",
    "icon": Plug,
    "color": "#8B5CF6",
    "tag": "Platform",
    "title": "Integrations & API",
    "text": "Connect Slack, Google Workspace, Zoom and more – or build your own with API keys and webhooks.",
    "stats": [
      [
        "8",
        "integrations"
      ],
      [
        "REST",
        "API"
      ],
      [
        "Webhooks",
        "events"
      ]
    ],
    "rows": [
      [
        "Slack",
        "Connected"
      ],
      [
        "Google Workspace",
        "Connected"
      ],
      [
        "Zoom",
        "Available"
      ],
      [
        "Webhooks",
        "2 active"
      ]
    ],
    "points": [
      [
        "One-click connect",
        "Eight integrations ready to switch on per tenant."
      ],
      [
        "API keys",
        "Generate and revoke keys for your own tools."
      ],
      [
        "Webhooks",
        "Get notified when employees, leaves or expenses change."
      ],
      [
        "Audit-safe",
        "Every connection change is recorded."
      ]
    ]
  }
];

const ROLES = [
  {
    "tab": "HR admin",
    "title": "The person who registers the company",
    "points": [
      "Approve leave, expenses and tickets from one inbox",
      "Run payroll, open jobs and move candidates",
      "See reports, audit log and manage the team"
    ],
    "to": "/start",
    "cta": "Create your workspace"
  },
  {
    "tab": "Employee",
    "title": "Everyone your admin adds or invites",
    "points": [
      "Check in, apply for leave, claim expenses",
      "Download payslips and track personal goals",
      "Raise helpdesk tickets and acknowledge policies"
    ],
    "to": "/start",
    "cta": "Create your workspace"
  },
  {
    "tab": "Platform admin",
    "title": "The TenantOS operators",
    "points": [
      "See every tenant, its health and its modules",
      "Suspend a workspace or flip feature flags",
      "Enter support mode with a full audit trail"
    ],
    "to": "/login",
    "cta": "Platform log in"
  }
];

const FAQS = [
  [
    "How is one company’s data kept away from another’s?",
    "Every record carries a tenant ID that is taken from the signed-in session, never from the browser. Queries are always filtered by it, so a company can only ever see its own rows."
  ],
  [
    "Can each company customise its own workspace?",
    "Yes. Each tenant sets its brand colour, logo text, currency, timezone and chooses which modules are switched on."
  ],
  [
    "What can employees do versus HR admins?",
    "Employees manage their own attendance, leave, expenses, goals and tickets. HR admins additionally approve requests, run payroll, recruit, view reports and manage settings."
  ],
  [
    "Does it work on mobile?",
    "The whole interface is responsive with a bottom navigation bar on phones, and it can be installed to the home screen as an app."
  ],
  [
    "Can we connect our other tools?",
    "Slack, Google Workspace, Zoom, GitHub and more can be switched on per company, and there is an API key plus webhooks for custom integrations."
  ]
];

// "/start" opens register for a new visitor and login if already registered
const START = '/start';

const scrollToId = (id) => document.getElementById(id)?.scrollIntoView();

const Logo = ({ light }) => (
  <Link to="/" className={`pub-logo ${light ? 'light' : ''}`}>
    <span className="logo-mark"><i /><i /><i /></span>TenantOS
  </Link>
);

function PubNav({ dark }) {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || 'light');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const links = [['features', 'Features'], ['how', 'How it works'], ['roles', 'Roles'], ['faq', 'FAQ']];

  return (
    <header className={`pubnav ${dark ? 'dark' : ''}`}>
      <Logo light={dark} />
      <nav>
        {dark && links.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="hide-sm" onClick={(e) => { e.preventDefault(); scrollToId(id); }}>
            {label}
          </a>
        ))}
        <button type="button" className="icon-btn" aria-label="Toggle theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <Link to="/login" className="nav-link">Log in</Link>
        <Link to={START} className="btn primary sm">Get started <ArrowRight size={15} /></Link>
      </nav>
    </header>
  );
}

function FeatureCard({ feature, small }) {
  const Icon = feature.icon;
  return (
    <Link className="feat" to={`/features/${feature.slug}`} style={{ '--c': feature.color }}>
      <span className="feat-ico"><Icon size={24} /></span>
      {!small && <small>{feature.tag}</small>}
      <h3>{feature.title}</h3>
      <p>{feature.text}</p>
      <span className="feat-go">Explore <ArrowUpRight size={16} /></span>
    </Link>
  );
}

function PubFooter() {
  const column = (list) => list.map((f) => <Link key={f.slug} to={`/features/${f.slug}`}>{f.title}</Link>);
  return (
    <footer className="pubfoot">
      <div className="pf-grid">
        <div>
          <Logo />
          <p className="muted">The multi-tenant HR platform where every company gets its own isolated, branded workspace.</p>
        </div>
        <div><h4>Product</h4>{column(FEATURES.slice(0, 6))}</div>
        <div><h4>More</h4>{column(FEATURES.slice(6))}</div>
        <div><h4>Get started</h4><Link to={START}>Create workspace</Link><Link to="/login">Log in</Link></div>
      </div>
      <div className="pf-bot">© {new Date().getFullYear()} TenantOS · Infotact Solutions project</div>
    </footer>
  );
}

const STATS = [
  [BuildingComplex, '∞', 'tenants on one platform'],
  [Zap, '2 min', 'from signup to live'],
  [Users, '13', 'connected modules'],
  [Lock, '100%', 'tenant-scoped data'],
];

const STEPS = [
  ['01', 'Register your company', 'Choose a subdomain, create your admin and pick the modules you need.', 'Register now', START],
  ['02', 'Make it yours', 'Set brand colour, currency and timezone. Import people or invite them by email.', 'See configuration', '/features/tenants'],
  ['03', 'Run your HR', 'Attendance, leave, payroll, hiring and goals — with every record isolated to your tenant.', 'See how isolation works', '/features/isolation'],
];

const avatar = (from, to) => ({ width: 24, height: 24, fontSize: 9.6, background: `linear-gradient(135deg, ${from}, ${to})` });

const Buttons = () => (
  <div className="hero-cta">
    <Link className="btn primary lg" to={START}>Create your workspace <ArrowRight size={18} /></Link>
    <Link className="btn glass lg" to="/login">Log in</Link>
  </div>
);

// decorative dashboard picture on the right side of the hero
function HeroArt() {
  const line = 'M0,45 C20,40 30,20 55,28 S95,50 120,25 S170,8 200,15';
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="mock main">
        <div className="mock-bar"><i /><i /><i /><span>acme.tenantos.io</span></div>
        <div className="mock-body">
          <div className="mock-side"><b /><u className="on" /><u /><u /><u /><u /></div>
          <div className="mock-main">
            <div className="mock-stats">
              <div><small>Employees</small><strong>12</strong></div>
              <div><small>Present today</small><strong>10</strong></div>
              <div><small>Pending</small><strong>4</strong></div>
            </div>
            <div className="mock-chart">
              <svg viewBox="0 0 200 60" preserveAspectRatio="none">
                <path d={`${line} L200,60 L0,60Z`} fill="url(#hg)" />
                <path d={line} fill="none" stroke="#2DD4BF" strokeWidth="2.5" />
                <defs>
                  <linearGradient id="hg" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#2DD4BF" stopOpacity=".4" />
                    <stop offset="1" stopColor="#2DD4BF" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div className="mock-rows">
              <div><span className="avatar" style={avatar('#36e2ba', '#177fcf')}>RK</span><span>Ravi applied for leave</span><em>Pending</em></div>
              <div><span className="avatar" style={avatar('#36e25b', '#17cfb9')}>PN</span><span>Priya checked in 09:12</span><em className="ok">On time</em></div>
            </div>
          </div>
        </div>
      </div>
      <div className="float f1"><Cake size={18} /><div><b>Anita’s birthday</b><small>in 3 days</small></div></div>
      <div className="float f2"><ShieldCheck size={18} /><div><b>0 cross-tenant reads</b><small>isolation verified</small></div></div>
      <div className="float f3"><Wallet size={18} /><div><b>Payroll run ready</b><small>₹12.4L · 12 payslips</small></div></div>
    </div>
  );
}

export default function Landing() {
  const [role, setRole] = useState(0);
  const [faq, setFaq] = useState(0);
  const current = ROLES[role];

  return (
    <div className="public">
      <PubNav dark />

      <section className="hero">
        <div className="aurora"><i className="a1" /><i className="a2" /><i className="a3" /></div>
        <div className="hero-copy">
          <Link className="pill" to="/features/isolation">
            <Sparkles size={14} /> New · Support mode, audit log &amp; integrations <ChevronRight size={14} />
          </Link>
          <h1>One platform.<br />Every company.<br /><span>Their own world.</span></h1>
          <p>TenantOS gives each business a branded, fully isolated HR workspace — people, attendance, leave, payroll, hiring and more — on a single multi-tenant platform.</p>
          <Buttons />
          <ul className="hero-proof">
            {['No setup fees', 'Isolated tenant data', 'Live in 2 minutes'].map((t) => <li key={t}><Check size={15} /> {t}</li>)}
          </ul>
        </div>
        <HeroArt />
      </section>

      <section className="stripe">
        {STATS.map(([Icon, value, label]) => (
          <div key={label}><Icon size={20} /><strong>{value}</strong><span>{label}</span></div>
        ))}
      </section>

      <section id="features" className="section">
        <div className="sec-head">
          <span className="eyebrow">Everything in one place</span>
          <h2>Twelve modules. Every one a click away.</h2>
          <p>Pick a feature to see exactly what it does — then create your workspace and use it.</p>
        </div>
        <div className="feat-grid">{FEATURES.map((f) => <FeatureCard key={f.slug} feature={f} />)}</div>
      </section>

      <section id="how" className="section alt">
        <div className="sec-head"><span className="eyebrow">How it works</span><h2>From signup to payroll in three steps</h2></div>
        <div className="steps3">
          {STEPS.map(([no, title, text, cta, to]) => (
            <Link className="step3" to={to} key={no}>
              <b>{no}</b><h3>{title}</h3><p>{text}</p><span>{cta} <ArrowRight size={15} /></span>
            </Link>
          ))}
        </div>
        <div className="arch">
          <div className="node"><BuildingComplex size={20} />Acme Corp<small>acme.tenantos.io</small></div>
          <div className="node"><BuildingComplex size={20} />Globex Ltd<small>globex.tenantos.io</small></div>
          <ArrowRight className="arrow" />
          <Link className="node core" to="/features/isolation"><ShieldCheck size={20} />Shared platform<small>tenant_id on every request</small></Link>
          <ArrowRight className="arrow" />
          <div className="node"><Lock size={20} />Scoped data<small>rows filtered by tenant</small></div>
        </div>
      </section>

      <section id="roles" className="section">
        <div className="sec-head"><span className="eyebrow">One product, three views</span><h2>See it through each role’s eyes</h2></div>
        <div className="roles">
          <div className="role-tabs">
            {ROLES.map((r, i) => (
              <button type="button" key={r.tab} className={i === role ? 'on' : ''} onClick={() => setRole(i)}>{r.tab}</button>
            ))}
          </div>
          <div className="role-card">
            <div>
              <span className="muted small">Signed in as</span>
              <h3>{current.title}</h3>
              <ul>{current.points.map((p) => <li key={p}><Check size={17} />{p}</li>)}</ul>
              <Link className="btn primary lg" to={current.to}>{current.cta} <ArrowRight size={18} /></Link>
            </div>
            <div className="role-art">
              <div className="ra-row"><Clock size={18} /><span>Check in · 09:12</span></div>
              <div className="ra-row"><CalendarDays size={18} /><span>3 requests waiting</span></div>
              <div className="ra-row"><Wallet size={18} /><span>Payslip ready</span></div>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="section alt">
        <div className="sec-head"><span className="eyebrow">FAQ</span><h2>Questions, answered</h2></div>
        <div className="faq">
          {FAQS.map(([question, answer], i) => (
            <div key={question} className={`faq-i ${faq === i ? 'on' : ''}`}>
              <button type="button" onClick={() => setFaq(faq === i ? -1 : i)}>{question}<ChevronRight size={18} /></button>
              {faq === i && <p>{answer}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <div className="aurora"><i className="a1" /><i className="a3" /></div>
        <h2>Give your company its own workspace today</h2>
        <p>Free to try. Your data stays yours — and only yours.</p>
        <Buttons />
      </section>

      <PubFooter />
    </div>
  );
}

export function FeaturePage() {
  const { slug } = useParams();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const index = FEATURES.findIndex((f) => f.slug === slug);
  if (index < 0) return <Navigate to="/" replace />;

  const feature = FEATURES[index];
  const Icon = feature.icon;
  const previous = FEATURES[(index + FEATURES.length - 1) % FEATURES.length];
  const next = FEATURES[(index + 1) % FEATURES.length];
  const style = { '--c': feature.color };

  return (
    <div className="public">
      <PubNav />

      <section className="f-hero" style={style}>
        <div className="aurora soft"><i className="a1" /><i className="a2" /></div>
        <div className="f-copy">
          <Link className="crumb" to="/"><ArrowLeft size={15} /> All features</Link>
          <span className="f-badge"><Icon size={30} /></span>
          <small className="eyebrow">{feature.tag}</small>
          <h1>{feature.title}</h1>
          <p>{feature.text}</p>
          <div className="hero-cta">
            <Link className="btn primary lg" to={START}>Create your workspace <ArrowRight size={18} /></Link>
            <Link className="btn outline lg" to="/login">Log in</Link>
          </div>
          <div className="f-stats">
            {feature.stats.map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}
          </div>
        </div>
        <div className="f-preview">
          <div className="fp-card">
            <div className="fp-head"><Icon size={18} />{feature.title}</div>
            {feature.rows.map(([label, value]) => <div className="fp-row" key={label}><span>{label}</span><b>{value}</b></div>)}
            <Link className="fp-go" to={START}>Get started <ArrowUpRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="sec-head"><span className="eyebrow">What you get</span><h2>Built for real HR teams</h2></div>
        <div className="pts">
          {feature.points.map(([title, text]) => (
            <div className="pt" style={style} key={title}><span><Check size={18} /></span><h3>{title}</h3><p>{text}</p></div>
          ))}
        </div>
      </section>

      <section className="section alt">
        <div className="sec-head"><span className="eyebrow">Keep exploring</span><h2>More from TenantOS</h2></div>
        <div className="feat-grid small">
          {FEATURES.filter((f) => f.slug !== slug).slice(0, 6).map((f) => <FeatureCard key={f.slug} feature={f} small />)}
        </div>
        <div className="pn">
          <Link className="pn-b" to={`/features/${previous.slug}`}><ArrowLeft size={18} /><span><small>Previous</small>{previous.title}</span></Link>
          <Link className="pn-b right" to={`/features/${next.slug}`}><span><small>Next</small>{next.title}</span><ArrowRight size={18} /></Link>
        </div>
      </section>

      <PubFooter />
    </div>
  );
}