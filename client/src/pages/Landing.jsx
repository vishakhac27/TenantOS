import "./Landing.css";
import { Link } from "react-router-dom";

const nav = ["Home", "Features", "About", "Pricing", "Contact"];
const features = [
  ["🏢", "Multi-Tenant Management", "Separate workspaces for every organization."],
  ["🛡️", "Role-Based Access", "Control what each user can access."],
  ["👥", "Team Management", "Manage employees and invitations."],
  ["🗄️", "Data Isolation", "Keep organization data separated and secure."],
];
const steps = [
  ["🏢", "Create Your Workspace", "Set up your organization in minutes."],
  ["👥", "Invite Your Team", "Add team members and assign roles."],
  ["🛡️", "Manage Permissions", "Control access and keep your data secure."],
];
// Replace with organizations that really use your product
const clients = ["Acme", "Globex", "Initech", "Umbrella", "Hooli", "Vertex"];
const plans = [
  { name: "Starter", note: "Perfect for small teams", price: "$0", list: ["Up to 10 users", "Basic features"], cta: "Get Started" },
  { name: "Business", note: "For growing organizations", price: "$29", list: ["Up to 100 users", "Advanced features"], cta: "Get Started", popular: true },
  { name: "Enterprise", note: "For large organizations", price: "Custom Pricing", list: ["Unlimited users", "Dedicated support"], cta: "Contact Us" },
];

const Heading = ({ tag, title }) => (
  <div className="head"><span className="pill">{tag}</span><h2>{title}</h2></div>
);

function Dashboard() {
  return (
    <div className="dash" aria-label="TenantOS dashboard preview">
      <aside>
        <b>TenantOS</b>
        {["Dashboard", "Users", "Roles", "Organizations", "Settings"].map((item) => <p key={item}>{item}</p>)}
      </aside>
      <div className="dmain">
        <h4>Dashboard</h4><small>Welcome back!</small>
        <div className="stats">
          {[[3, "Organizations"], [248, "Total Users"], [12, "Active Teams"]].map(([n, label]) => (
            <div className="box" key={label}><strong>{n}</strong><small>{label}</small></div>
          ))}
        </div>
        <div className="row">
          <div className="box">
            <small>Activity Overview</small>
            <svg viewBox="0 0 200 70" width="100%">
              <polyline fill="none" stroke="#5b3fd9" strokeWidth="2"
                points="0,60 20,45 40,52 60,35 85,15 110,38 135,20 160,30 180,8 200,14" />
            </svg>
          </div>
          <div className="box">
            {["Invite Member", "Manage Roles", "View Reports"].map((a) => <p key={a}>{a}</p>)}
          </div>
        </div>
      </div>
    </div>
  );
}

// Pass your photo: <Landing heroImage="/woman-laptop.png" />
export default function Landing({ heroImage }) {
  return (
    <div className="page">
      <div className="hero" id="home">
        <nav>
          <b className="logo">◆ TenantOS</b>
          <ul>{nav.map((n) => <li key={n}><a href={`#${n.toLowerCase()}`}>{n}</a></li>)}</ul>
          <Link to="/login" className="btn">Login →</Link>
        </nav>
        <header>
          <div>
            <span className="pill">● Enterprise Workspace Management</span>
            <h1>One Platform.<br />Multiple Workspaces.<br /><em>Complete Control.</em></h1>
            <p><b>TenantOS</b> helps you manage teams, organizations and permissions through a secure, scalable multi-tenant platform.</p>
            <button className="btn">Get Started →</button>
            <a className="btn outline" href="#features">▶ Explore Features</a>
          </div>
          <Dashboard />
        </header>
      </div>

      <section id="features">
        <Heading tag="Key Features" title="Powerful Features for Modern Businesses" />
        <div className="grid four">
          {features.map(([icon, title, text]) => (
            <div className="card" key={title}><span className="icon">{icon}</span><h3>{title}</h3><p>{text}</p></div>
          ))}
        </div>
      </section>

      <section className="how" id="about">
        {heroImage ? <img src={heroImage} alt="Woman working on a laptop" /> : <div className="ph">Your photo here</div>}
        <div>
          <Heading tag="How It Works" title="Get Started in 3 Simple Steps" />
          <div className="grid three">
            {steps.map(([icon, title, text], i) => (
              <div className="step" key={title}>
                <span className="num">{i + 1}</span><span className="icon">{icon}</span><h3>{title}</h3><p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <Heading tag="Trusted by Businesses" title="Join 1000+ Growing Organizations" />
        <div className="clients">{clients.map((c) => <b key={c}>{c}</b>)}</div>
      </section>

      <section id="pricing">
        <Heading tag="Pricing" title="Simple & Transparent Pricing" />
        <div className="grid three">
          {plans.map((p) => (
            <div className={`card plan ${p.popular ? "popular" : ""}`} key={p.name}>
              {p.popular && <div className="badge">Most Popular</div>}
              <h3>{p.name}</h3><small>{p.note}</small>
              <div className="price">{p.price}{p.price.startsWith("$") && <small> / month</small>}</div>
              {p.list.map((l) => <p key={l}>✓ {l}</p>)}
              <button className={`btn wide ${p.popular ? "" : "outline"}`}>{p.cta}</button>
            </div>
          ))}
        </div>
      </section>

      <footer id="contact">
        <div className="cols">
          <div><b className="logo">◆ TenantOS</b><p>Secure. Scalable. Flexible.<br />Your Partner in Enterprise Workspace Management.</p><p>LinkedIn&nbsp; GitHub&nbsp; Twitter&nbsp; YouTube</p></div>
          <div><h4>Quick Links</h4>{["Home", "Features", "Pricing", "About"].map((l) => <a key={l} href={`#${l.toLowerCase()}`}>{l}</a>)}</div>
          <div><h4>Support</h4>{["Help Center", "Contact Us", "Privacy Policy", "Terms of Service"].map((l) => <a key={l} href="#contact">{l}</a>)}</div>
          <div>
            <h4>Subscribe to our newsletter</h4><p>Get the latest updates and features.</p>
            <div className="sub"><input type="email" placeholder="Enter your email" aria-label="Email" /><button className="btn">Subscribe</button></div>
          </div>
        </div>
        <p className="copy">© 2026 TenantOS. All rights reserved.</p>
      </footer>
    </div>
  );
}