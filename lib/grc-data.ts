export interface GRCLesson {
  id: string;
  title: string;
  duration: string; // e.g. "8 min read"
  content: string; // markdown-like plain text
  keyTakeaways: string[];
}

export interface GRCTopic {
  id: string;
  title: string;
  description: string;
  icon: string;
  lessons: GRCLesson[];
}

export interface GRCModule {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  color: string; // tailwind gradient classes
  badge: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  estimatedTime: string;
  topics: GRCTopic[];
}

export const grcModules: GRCModule[] = [
  // ─────────────────────────────────────────────────────────────
  // MODULE 1: GRC FUNDAMENTALS
  // ─────────────────────────────────────────────────────────────
  {
    id: "grc-fundamentals",
    slug: "grc-fundamentals",
    title: "GRC Fundamentals",
    description:
      "Understand what Governance, Risk, and Compliance means, why it matters, and how the three pillars work together to protect organisations.",
    icon: "landmark",
    color: "from-red-600 to-rose-700",
    badge: "Start Here",
    difficulty: "Beginner",
    estimatedTime: "45 min",
    topics: [
      {
        id: "what-is-grc",
        title: "What Is GRC?",
        description: "A plain-English introduction to Governance, Risk, and Compliance.",
        icon: "book-open",
        lessons: [
          {
            id: "grc-overview",
            title: "GRC at a Glance",
            duration: "7 min read",
            content: `GRC stands for Governance, Risk, and Compliance — three disciplines that together help an organisation achieve its objectives reliably while managing uncertainty and acting with integrity.

**Governance** defines the rules of the road: who makes decisions, how policies are created, and how accountability is enforced at every level of the organisation.

**Risk** is about identifying and managing the things that could go wrong — before they do. Good risk management turns uncertainty into advantage by helping leaders make informed decisions.

**Compliance** ensures the organisation meets its legal, regulatory, and contractual obligations. Failing to comply can result in fines, sanctions, reputational damage, and — in serious cases — criminal liability.

The three pillars are intertwined. Governance sets the policy; Risk tells you what to protect and why; Compliance verifies you are doing it correctly.`,
            keyTakeaways: [
              "GRC = Governance + Risk + Compliance — three complementary disciplines.",
              "Governance defines authority and accountability structures.",
              "Risk management reduces uncertainty and informs decisions.",
              "Compliance ensures legal and regulatory obligations are met.",
            ],
          },
          {
            id: "why-grc-matters",
            title: "Why GRC Matters for Security",
            duration: "6 min read",
            content: `Without a GRC programme, security teams operate reactively — patching vulnerabilities after attacks happen, scrambling to meet audit deadlines, and struggling to communicate risk in business terms.

A mature GRC programme shifts your security posture from reactive to proactive. Here is why that matters:

**Business alignment** — GRC links security controls directly to business objectives, making it easier to justify budget and resources to executive leadership.

**Regulatory pressure** — Organisations in healthcare, finance, government contracting, and many other sectors face strict data protection laws. GRC frameworks provide a structured way to demonstrate compliance.

**Incident resilience** — Organisations with mature GRC programmes recover faster from incidents because responsibility chains, communication protocols, and escalation paths are defined in advance.

**Third-party trust** — Customers and partners increasingly require proof of compliance (SOC 2 reports, ISO certificates) before doing business. GRC documentation makes obtaining that proof systematic.`,
            keyTakeaways: [
              "GRC moves security from reactive to proactive.",
              "Strong GRC links technical controls to business objectives.",
              "Regulatory compliance is a legal necessity, not optional.",
              "Mature GRC programmes accelerate post-incident recovery.",
            ],
          },
        ],
      },
      {
        id: "governance-pillar",
        title: "The Governance Pillar",
        description: "Policies, procedures, roles, accountability, and ethical culture.",
        icon: "scale",
        lessons: [
          {
            id: "policies-and-procedures",
            title: "Policies, Standards, and Procedures",
            duration: "9 min read",
            content: `The governance hierarchy runs from broad to specific:

**Policies** are high-level statements of intent signed by senior leadership. Example: "All sensitive data must be encrypted at rest and in transit." Policies rarely change; they reflect organisational values.

**Standards** translate policies into measurable requirements. Example: "Sensitive data at rest must use AES-256 encryption." Standards change when technology or the threat landscape evolves.

**Procedures** are step-by-step instructions telling staff exactly how to implement standards. Example: A documented process for enabling disk encryption on new laptops during provisioning.

**Guidelines** are optional best-practice recommendations that supplement procedures without being mandatory.

When writing policies:
- Use clear, plain language that non-technical staff can understand.
- Assign clear ownership (the policy owner is accountable for its accuracy).
- Include review dates — stale policies are as dangerous as no policies.
- Obtain formal sign-off from executive leadership.`,
            keyTakeaways: [
              "Policy → Standard → Procedure → Guideline: each layer adds specificity.",
              "Policies express intent; procedures specify action.",
              "Assign explicit ownership and review cadences to every document.",
              "All governance documents need executive sign-off to carry authority.",
            ],
          },
          {
            id: "roles-and-responsibilities",
            title: "Roles, Responsibilities & the Three Lines of Defence",
            duration: "8 min read",
            content: `The **Three Lines of Defence** model is the most widely used framework for distributing GRC responsibility across an organisation:

**First Line — Operational Ownership**
Business units and IT teams own day-to-day controls. They implement policies, operate systems securely, and are the first to notice when something is wrong. Security is "everyone's job" at this line.

**Second Line — Risk and Compliance Functions**
The CISO, Risk team, and Compliance team set standards, monitor controls, and provide oversight without being responsible for operational decisions. They act as advisers and challengers to the first line.

**Third Line — Internal Audit**
Independent assurance. Internal auditors examine whether controls designed by the second line are actually operating as the first line claims. Their findings go directly to the board / audit committee, not to management.

**External Audit and Regulators** sit outside all three lines; they provide independent validation to stakeholders beyond the organisation.

Key roles to know:
- **CISO** — Chief Information Security Officer; owns the information security programme.
- **CRO** — Chief Risk Officer; owns enterprise risk management.
- **DPO** — Data Protection Officer (required under GDPR); ensures data privacy compliance.
- **GRC Analyst** — Day-to-day management of risk registers, policy libraries, and audit evidence.`,
            keyTakeaways: [
              "Three Lines of Defence: Operations → Risk/Compliance → Internal Audit.",
              "Each line provides independent assurance, preventing conflicts of interest.",
              "CISO, CRO, and DPO are key GRC leadership roles.",
              "External auditors and regulators sit outside all three lines.",
            ],
          },
        ],
      },
      {
        id: "risk-pillar",
        title: "The Risk Pillar",
        description: "Risk identification, assessment, appetite, and treatment.",
        icon: "alert-triangle",
        lessons: [
          {
            id: "risk-basics",
            title: "Risk Fundamentals: Threat, Vulnerability, Impact",
            duration: "8 min read",
            content: `Risk in cybersecurity is typically expressed as:

**Risk = Likelihood × Impact**

Understanding the components:

**Threat** — An agent or event that could exploit a vulnerability. Examples: ransomware gangs, insider threats, natural disasters, software bugs.

**Vulnerability** — A weakness that a threat can exploit. Examples: unpatched software, misconfigured S3 buckets, lack of MFA.

**Impact** — The consequences if the threat successfully exploits the vulnerability. Examples: data breach, operational downtime, regulatory fines.

**Risk** — The product of likelihood (how probable is exploitation?) and impact (how bad would it be?).

Qualitative vs Quantitative Risk Assessment:
- **Qualitative** — Uses descriptive scales (Low / Medium / High / Critical). Fast and easy but subjective.
- **Quantitative** — Uses monetary values (Annual Loss Expectancy = Single Loss Expectancy × Annual Rate of Occurrence). More precise but harder to implement consistently.

Most organisations combine both: qualitative for initial triage, quantitative for high-priority risks that need budget justification.`,
            keyTakeaways: [
              "Risk = Likelihood × Impact — always consider both dimensions.",
              "Threats exploit vulnerabilities to cause impact.",
              "Qualitative scales are fast; quantitative models justify spend.",
              "ALE = SLE × ARO is the core quantitative risk formula.",
            ],
          },
          {
            id: "risk-register",
            title: "Building and Maintaining a Risk Register",
            duration: "10 min read",
            content: `A **Risk Register** is the central GRC artefact — a living document that records every identified risk, its assessment, and the organisation's response.

**Typical columns in a risk register:**
1. **Risk ID** — A unique identifier (e.g. RISK-0042).
2. **Risk Description** — A clear statement of the risk in plain language.
3. **Asset / Process Affected** — What is at stake.
4. **Threat Source** — The agent that could cause the risk.
5. **Inherent Likelihood** (1–5 scale).
6. **Inherent Impact** (1–5 scale).
7. **Inherent Risk Score** — Likelihood × Impact.
8. **Current Controls** — What is already in place to reduce the risk.
9. **Residual Likelihood / Impact / Score** — After controls are applied.
10. **Risk Treatment** — Avoid, Accept, Transfer, or Mitigate (see below).
11. **Risk Owner** — The person accountable for managing this risk.
12. **Review Date** — Risks must be reviewed regularly, especially after significant changes.

**Risk Treatment Options (the four T's):**
- **Tolerate (Accept)** — Residual risk is within appetite; no further action is taken.
- **Treat (Mitigate)** — Implement controls to reduce likelihood or impact.
- **Transfer** — Shift the financial impact to a third party (e.g. cyber insurance, contractual indemnity).
- **Terminate (Avoid)** — Discontinue the activity that creates the risk entirely.

**Risk Appetite vs Risk Tolerance:**
- **Appetite** — The broad-level risk an organisation is willing to pursue to achieve objectives.
- **Tolerance** — The acceptable deviation around the appetite threshold before escalation is required.`,
            keyTakeaways: [
              "Risk registers are living documents — review them regularly.",
              "Every risk needs an owner, a score, and a treatment decision.",
              "Four treatment options: Tolerate, Treat, Transfer, Terminate.",
              "Risk Appetite is strategic; Risk Tolerance is operational.",
            ],
          },
        ],
      },
      {
        id: "compliance-pillar",
        title: "The Compliance Pillar",
        description: "Regulatory landscape, audit evidence, and compliance mapping.",
        icon: "check-circle",
        lessons: [
          {
            id: "compliance-overview",
            title: "The Compliance Landscape",
            duration: "9 min read",
            content: `Compliance is not a single destination — it is a continuous journey through a landscape of overlapping regulations, standards, and contractual obligations.

**Types of compliance obligations:**

1. **Legal / Regulatory** — Imposed by government bodies with legal force. Non-compliance can result in fines, sanctions, or criminal liability.
   - Examples: GDPR (EU data protection), HIPAA (US healthcare), PCI DSS (payment cards), SOX (US public companies).

2. **Contractual** — Requirements imposed by customers or partners as a condition of doing business.
   - Examples: A cloud vendor requiring SOC 2 Type II, a government contractor requiring CMMC.

3. **Industry Standards** — Voluntary frameworks that become de-facto requirements in certain sectors.
   - Examples: ISO/IEC 27001, NIST Cybersecurity Framework, CIS Controls.

4. **Internal Policy Compliance** — Ensuring staff follow the organisation's own policies and procedures.

**The Compliance Process:**
1. **Scoping** — Identify which obligations apply to your organisation.
2. **Gap Assessment** — Compare current state against each requirement.
3. **Remediation** — Implement controls to close gaps.
4. **Evidence Collection** — Document that controls are operating effectively.
5. **Audit / Assessment** — Internal or external verification.
6. **Continuous Monitoring** — Ongoing assurance that controls remain effective.`,
            keyTakeaways: [
              "Compliance spans legal, contractual, voluntary, and internal obligations.",
              "GDPR, HIPAA, SOX, and PCI DSS are major regulatory frameworks.",
              "ISO 27001 and NIST CSF are widely adopted voluntary standards.",
              "Compliance is a cycle: scope → assess → remediate → evidence → audit → monitor.",
            ],
          },
          {
            id: "evidence-and-audits",
            title: "Evidence Collection and Audit Readiness",
            duration: "10 min read",
            content: `Auditors do not take your word for it — they require **evidence** that controls exist and are operating effectively.

**Types of Evidence:**
- **Screenshots** — Timestamped captures of system configurations, dashboards, or settings.
- **System-generated reports** — Export logs from SIEM, vulnerability scanners, or access management tools.
- **Signed documents** — Policy acknowledgement forms, change management records.
- **Interview notes** — Documented evidence that staff understand their responsibilities.
- **Configuration exports** — Infrastructure-as-code files, system configuration backups.

**Evidence Quality Principles (the "CAVE" model):**
- **Complete** — Does the evidence cover the full period under review?
- **Accurate** — Is it free from errors or manipulation?
- **Valid** — Does it directly demonstrate the control's operation?
- **Evidential** — Could a reasonable person accept it as proof?

**Audit Readiness Tips:**
1. **Maintain a continuous evidence library** — Do not scramble at audit time. Collect evidence as controls operate.
2. **Map evidence to controls** — A control matrix (spreadsheet mapping each requirement to evidence) is indispensable.
3. **Assign evidence owners** — Someone must be responsible for each piece of evidence.
4. **Conduct pre-audit walkthroughs** — Simulate the auditor's process before they arrive.
5. **Automate where possible** — GRC tools can collect and timestamp evidence automatically.`,
            keyTakeaways: [
              "Auditors require documented evidence, not verbal assurances.",
              "Good evidence is Complete, Accurate, Valid, and Evidential (CAVE).",
              "Maintain a continuous evidence library — don't wait for audit season.",
              "Map every piece of evidence to the control it supports.",
            ],
          },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // MODULE 2: RISK MANAGEMENT
  // ─────────────────────────────────────────────────────────────
  {
    id: "risk-management",
    slug: "risk-management",
    title: "Risk Management Deep Dive",
    description:
      "Master the end-to-end risk management lifecycle — from identification and quantification through to treatment plans, metrics, and board reporting.",
    icon: "alert-triangle",
    color: "from-orange-600 to-amber-600",
    badge: "Core Skill",
    difficulty: "Intermediate",
    estimatedTime: "60 min",
    topics: [
      {
        id: "risk-identification",
        title: "Risk Identification Techniques",
        description: "How to surface risks systematically before they become incidents.",
        icon: "search",
        lessons: [
          {
            id: "threat-modelling",
            title: "Threat Modelling for GRC Professionals",
            duration: "11 min read",
            content: `Threat modelling is the process of systematically identifying threats to a system so that controls can be prioritised appropriately. While it originated in software development, GRC professionals apply it at the enterprise level.

**STRIDE — The Classic Threat Model:**
Developed by Microsoft, STRIDE categorises threats into six types:
- **S**poofing — Impersonating another entity.
- **T**ampering — Modifying data without authorisation.
- **R**epudiation — Denying having performed an action.
- **I**nformation Disclosure — Exposing data to unauthorised parties.
- **D**enial of Service — Making a system unavailable.
- **E**levation of Privilege — Gaining capabilities beyond what is authorised.

**PASTA (Process for Attack Simulation and Threat Analysis):**
A seven-stage risk-centric threat modelling methodology that aligns business objectives with technical threats. Preferred when a more formal, documented threat modelling output is required.

**Practical Threat Identification Techniques:**
1. **Asset inventory** — You cannot protect what you do not know exists.
2. **Data flow diagrams (DFDs)** — Map how data moves across systems and trust boundaries.
3. **Attack trees** — Visualise how an attacker could achieve their goal through a tree of sub-goals.
4. **Workshops and red-teaming** — Structured brainstorming with cross-functional teams.
5. **Threat intelligence feeds** — MITRE ATT&CK, sector-specific ISACs keep your model current.`,
            keyTakeaways: [
              "STRIDE provides a structured vocabulary for threat categories.",
              "Threat modelling requires a complete asset inventory as a starting point.",
              "Data flow diagrams reveal where trust boundaries exist.",
              "MITRE ATT&CK maps real attacker techniques to defensive gaps.",
            ],
          },
          {
            id: "bia",
            title: "Business Impact Analysis (BIA)",
            duration: "10 min read",
            content: `A **Business Impact Analysis** quantifies the consequences of disruption to critical business functions. It is the foundation of both risk management and business continuity planning.

**Key BIA Metrics:**

**RTO — Recovery Time Objective**
The maximum acceptable time for a process or system to be offline after a disruption. Example: "Our payment processing system must be restored within 4 hours."

**RPO — Recovery Point Objective**
The maximum acceptable amount of data loss, measured in time. Example: "We can tolerate losing up to 1 hour of transaction data."

**MTTR — Mean Time to Recover**
The average time it actually takes to restore a system (a historical metric used to validate whether RTO targets are achievable).

**MTBF — Mean Time Between Failures**
The average time between system failures — used to understand reliability and predict risk likelihood.

**BIA Process:**
1. Identify critical business processes.
2. For each process, document dependencies (systems, staff, third parties, physical infrastructure).
3. Estimate financial and operational impact at different downtime thresholds (1 hour, 4 hours, 24 hours, 1 week).
4. Determine RTO and RPO for each process (set by the business, not IT).
5. Validate that current recovery capabilities can meet stated RTO/RPO.
6. Identify gaps and feed them into the risk register and BCP.`,
            keyTakeaways: [
              "BIA quantifies the cost of disruption to inform risk priorities.",
              "RTO = maximum downtime; RPO = maximum data loss.",
              "MTTR and MTBF validate whether recovery targets are achievable.",
              "BIA outputs feed directly into risk registers and continuity plans.",
            ],
          },
        ],
      },
      {
        id: "risk-frameworks",
        title: "Risk Frameworks and Standards",
        description: "NIST RMF, ISO 31000, FAIR — choosing and implementing the right approach.",
        icon: "layers",
        lessons: [
          {
            id: "nist-rmf",
            title: "NIST Risk Management Framework (RMF)",
            duration: "12 min read",
            content: `The **NIST Risk Management Framework** provides a disciplined, structured, and flexible process for managing security and privacy risk. Originally developed for US government agencies, it is now widely used in commercial organisations.

**The Seven Steps of NIST RMF:**

1. **Prepare** — Establish context: identify key stakeholders, define risk tolerance, and set up the organisational infrastructure for RMF.

2. **Categorise** — Classify information systems based on the potential impact of a security breach (Low, Moderate, High) using FIPS 199 criteria: Confidentiality, Integrity, Availability.

3. **Select** — Choose an appropriate set of security controls from NIST SP 800-53 based on the system categorisation.

4. **Implement** — Put the selected controls into operation, documenting how they are deployed.

5. **Assess** — Determine whether controls are implemented correctly, operating as intended, and producing the desired outcome.

6. **Authorise** — A senior official (Authorising Official) formally accepts the risk of operating the system based on the assessment results.

7. **Monitor** — Continuously track control effectiveness, document changes, and reassess risk on an ongoing basis.

**Key NIST Publications for GRC:**
- **NIST SP 800-53** — Security and Privacy Controls for Federal Information Systems.
- **NIST SP 800-37** — Guide for Applying the RMF.
- **NIST SP 800-30** — Guide for Conducting Risk Assessments.
- **NIST Cybersecurity Framework (CSF)** — Identify, Protect, Detect, Respond, Recover.`,
            keyTakeaways: [
              "NIST RMF has seven steps: Prepare → Categorise → Select → Implement → Assess → Authorise → Monitor.",
              "System categorisation (Low/Moderate/High) drives control selection.",
              "SP 800-53 is the master catalogue of security controls.",
              "Authorisation is a formal risk acceptance decision by a senior official.",
            ],
          },
          {
            id: "fair-model",
            title: "FAIR: Quantitative Risk Analysis",
            duration: "10 min read",
            content: `**FAIR (Factor Analysis of Information Risk)** is the leading quantitative risk model. It translates qualitative risk descriptions into financial impact estimates, making risk conversations accessible to the board.

**The FAIR Ontology:**
Risk is decomposed into two primary factors:

**Loss Event Frequency (LEF)** — How often can we expect to experience a loss?
- Threat Event Frequency × Vulnerability Probability = LEF

**Probable Loss Magnitude (PLM)** — How much would we lose per event?
- Primary Loss + Secondary Loss = PLM

**Loss Forms in FAIR:**
1. Productivity — Lost revenue from operational disruption.
2. Response — Incident response costs (forensics, legal, PR).
3. Replacement — Cost to restore or replace assets.
4. Competitive Advantage — Revenue lost to competitors during downtime.
5. Fines and Judgments — Regulatory penalties and legal settlements.
6. Reputation — Long-term revenue impact from brand damage.

**FAIR in Practice:**
FAIR analysis outputs a probability distribution (e.g. "there is a 90% chance the annual loss from this risk is between $200K and $2M, with a most-likely estimate of $650K"). This range communicates uncertainty honestly, rather than false precision.

**Monte Carlo Simulation** is commonly used with FAIR to generate these distributions by running thousands of risk scenarios.`,
            keyTakeaways: [
              "FAIR produces financial risk estimates, not just colour-coded heat maps.",
              "Risk = Loss Event Frequency × Probable Loss Magnitude.",
              "FAIR recognises six types of loss: productivity, response, replacement, competitive, fines, reputation.",
              "Monte Carlo simulation generates probability distributions from FAIR models.",
            ],
          },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // MODULE 3: KEY FRAMEWORKS
  // ─────────────────────────────────────────────────────────────
  {
    id: "key-frameworks",
    slug: "key-frameworks",
    title: "Key GRC Frameworks",
    description:
      "ISO 27001, NIST CSF, SOC 2, PCI DSS, GDPR, and HIPAA — understand what each requires and how they fit together.",
    icon: "layout-grid",
    color: "from-blue-600 to-indigo-700",
    badge: "Essential",
    difficulty: "Intermediate",
    estimatedTime: "75 min",
    topics: [
      {
        id: "iso-27001",
        title: "ISO/IEC 27001",
        description: "The international standard for information security management systems.",
        icon: "globe",
        lessons: [
          {
            id: "iso-overview",
            title: "ISO 27001 Overview and Structure",
            duration: "12 min read",
            content: `**ISO/IEC 27001** is the global standard for establishing, implementing, maintaining, and continually improving an Information Security Management System (ISMS).

**The Plan-Do-Check-Act (PDCA) Cycle:**
ISO 27001 is built on PDCA:
- **Plan** — Establish the ISMS: define scope, conduct risk assessment, select controls.
- **Do** — Implement the ISMS: put controls into operation, run security awareness training.
- **Check** — Monitor and review: conduct internal audits, management reviews, and measure performance.
- **Act** — Improve continuously: correct nonconformities, implement improvements.

**The Standard's Structure:**
- **Clauses 4–10** — The mandatory requirements (what you must do).
- **Annex A** — 93 controls across 4 themes (not all need to be implemented; selection is risk-based).

**Annex A Themes (ISO 27001:2022):**
- **Organisational Controls (clause 5)** — 37 controls: policies, roles, threat intelligence, information security in projects.
- **People Controls (clause 6)** — 8 controls: screening, training, disciplinary process, remote working.
- **Physical Controls (clause 7)** — 14 controls: perimeter security, clean desk, equipment maintenance.
- **Technological Controls (clause 8)** — 34 controls: access control, malware protection, cryptography, vulnerability management.

**Certification Process:**
1. **Gap Assessment** — Compare current state to standard requirements.
2. **ISMS Implementation** — Build policies, procedures, risk register, and Statement of Applicability (SoA).
3. **Internal Audit** — Verify readiness.
4. **Stage 1 Audit** — Certification body reviews documentation.
5. **Stage 2 Audit** — On-site verification that the ISMS is operating.
6. **Certification** — Certificate issued (valid 3 years, with annual surveillance audits).`,
            keyTakeaways: [
              "ISO 27001 is a risk-based ISMS standard, not a prescriptive checklist.",
              "Clauses 4–10 are mandatory; Annex A controls are selected based on risk.",
              "PDCA drives continuous improvement of the ISMS.",
              "Certification requires two-stage external audit by an accredited body.",
            ],
          },
          {
            id: "soa",
            title: "Statement of Applicability (SoA)",
            duration: "8 min read",
            content: `The **Statement of Applicability (SoA)** is one of the most important documents in an ISO 27001 ISMS. It is a living spreadsheet or database that records:

1. **Every Annex A control** — All 93 controls must be listed.
2. **Applicability** — Is this control applicable to your organisation? (Yes/No)
3. **Justification for Exclusion** — If a control is excluded, you must document a clear business or risk-based reason. Unjustified exclusions are a finding in the audit.
4. **Implementation Status** — Not started / In progress / Implemented.
5. **Evidence Reference** — Link to the policy, procedure, or system that demonstrates the control is in place.

**Why the SoA matters:**
The SoA is the bridge between your risk assessment and your control set. Your auditor will trace a sample of risks from your risk register through to the corresponding controls in the SoA and then to the evidence that those controls are operating. If any link in this chain is broken, it is a nonconformity.

**Common SoA Mistakes:**
- Copying a generic SoA from the internet without tailoring it to your risk assessment.
- Marking controls as "implemented" when only a policy document exists (policies alone are not implementation evidence).
- Failing to update the SoA after significant changes to systems or the business.`,
            keyTakeaways: [
              "SoA lists all 93 Annex A controls with applicability and justification.",
              "Exclusions require documented, risk-based justification.",
              "Auditors trace risks → SoA → evidence: every link must hold.",
              "The SoA is a living document — update it when the business changes.",
            ],
          },
        ],
      },
      {
        id: "nist-csf",
        title: "NIST Cybersecurity Framework",
        description: "The flexible, outcome-based framework for managing cyber risk.",
        icon: "shield-check",
        lessons: [
          {
            id: "csf-overview",
            title: "NIST CSF 2.0: Core, Tiers, and Profiles",
            duration: "11 min read",
            content: `The **NIST Cybersecurity Framework (CSF)** is a voluntary framework developed in 2014 (updated to version 2.0 in 2024) to help organisations manage cybersecurity risk. It is widely used by US organisations but has become globally influential.

**The CSF Core — Six Functions (CSF 2.0):**
1. **Govern (GV)** — NEW in 2.0. Establish and monitor the organisation's cybersecurity risk management strategy, expectations, and policy.
2. **Identify (ID)** — Understand your assets, risks, and vulnerabilities.
3. **Protect (PR)** — Implement safeguards to ensure delivery of critical services.
4. **Detect (DE)** — Identify cybersecurity events as quickly as possible.
5. **Respond (RS)** — Take action when a cybersecurity incident is detected.
6. **Recover (RC)** — Restore capabilities and services impaired by a cybersecurity incident.

Each function contains **Categories** (outcomes) and **Subcategories** (specific activities). In CSF 2.0, there are 6 functions, 22 categories, and ~106 subcategories.

**CSF Implementation Tiers:**
- **Tier 1 — Partial** — Ad hoc, reactive. Limited awareness of cybersecurity risk.
- **Tier 2 — Risk-Informed** — Practices exist but are not consistently applied organisation-wide.
- **Tier 3 — Repeatable** — Formally approved processes consistently applied across the organisation.
- **Tier 4 — Adaptive** — Organisation actively adapts practices based on lessons learned and predictive analytics.

**CSF Profiles:**
A profile describes the current or desired state of cybersecurity outcomes. A **Current Profile** maps your existing controls to CSF subcategories; a **Target Profile** maps where you want to be. The gap between them is your improvement roadmap.`,
            keyTakeaways: [
              "CSF 2.0 added a Govern function, recognising GRC as the foundation.",
              "Six functions: Govern → Identify → Protect → Detect → Respond → Recover.",
              "Tiers describe process maturity, not compliance level.",
              "Current Profile vs Target Profile drives the improvement roadmap.",
            ],
          },
        ],
      },
      {
        id: "pci-gdpr",
        title: "PCI DSS & GDPR Essentials",
        description: "Payment card data security and personal data protection requirements.",
        icon: "lock",
        lessons: [
          {
            id: "pci-dss",
            title: "PCI DSS: Protecting Cardholder Data",
            duration: "10 min read",
            content: `**PCI DSS (Payment Card Industry Data Security Standard)** is a set of requirements designed to ensure that all companies that process, store, or transmit credit card information maintain a secure environment.

**The 12 PCI DSS Requirements (v4.0):**
1. Install and maintain network security controls.
2. Apply secure configurations to all system components.
3. Protect stored account data.
4. Protect cardholder data with strong cryptography during transmission over open, public networks.
5. Protect all systems and networks from malicious software.
6. Develop and maintain secure systems and software.
7. Restrict access to system components and cardholder data by business need to know.
8. Identify users and authenticate access to system components.
9. Restrict physical access to cardholder data.
10. Log and monitor all access to system components and cardholder data.
11. Test security of systems and networks regularly.
12. Support information security with organisational policies and programmes.

**Merchant Levels:**
- **Level 1** — >6 million transactions/year: annual on-site QSA audit + quarterly network vulnerability scans.
- **Level 2** — 1–6 million: annual SAQ + quarterly scans.
- **Level 3 & 4** — Smaller volumes: SAQ (Self-Assessment Questionnaire).

**Scope Reduction:**
Reducing the number of systems that touch cardholder data reduces compliance scope. Tokenisation and Point-to-Point Encryption (P2PE) are the most effective scope-reduction techniques.`,
            keyTakeaways: [
              "PCI DSS has 12 requirements covering network, data, access, monitoring, and policy.",
              "Assessment method depends on merchant level (transaction volume).",
              "Tokenisation and P2PE are the best tools for scope reduction.",
              "Version 4.0 emphasises customised implementation and continuous security.",
            ],
          },
          {
            id: "gdpr",
            title: "GDPR: Principles, Rights, and Obligations",
            duration: "12 min read",
            content: `**GDPR (General Data Protection Regulation)** came into force on 25 May 2018 and applies to any organisation that processes personal data of EU/EEA residents, regardless of where the organisation is located.

**Seven GDPR Principles (Article 5):**
1. **Lawfulness, Fairness, and Transparency** — Processing must have a legal basis and be transparent to data subjects.
2. **Purpose Limitation** — Data may only be used for the specific purpose it was collected.
3. **Data Minimisation** — Collect only data that is adequate, relevant, and necessary.
4. **Accuracy** — Keep personal data accurate and up to date.
5. **Storage Limitation** — Do not retain data longer than necessary.
6. **Integrity and Confidentiality** — Protect data with appropriate security measures.
7. **Accountability** — Be able to demonstrate compliance with all principles.

**Six Lawful Bases for Processing:**
1. Consent
2. Contractual necessity
3. Legal obligation
4. Vital interests
5. Public task
6. Legitimate interests

**Key Data Subject Rights:**
- Right of access (Subject Access Request / SAR)
- Right to rectification
- Right to erasure ("right to be forgotten")
- Right to restrict processing
- Right to data portability
- Right to object

**Breach Notification:**
Personal data breaches must be reported to the relevant supervisory authority within **72 hours** of becoming aware of the breach (if it poses a risk to individuals). High-risk breaches must also be notified to the affected individuals without undue delay.

**Penalties:**
- Up to €10M or 2% of global annual turnover (lower-tier violations).
- Up to €20M or 4% of global annual turnover (higher-tier violations, including breaches of core principles).`,
            keyTakeaways: [
              "GDPR applies globally if you process EU/EEA resident data.",
              "Seven principles: Lawful → Transparent → Minimal → Accurate → Limited → Secure → Accountable.",
              "Breach notification to supervisory authority: 72-hour deadline.",
              "Maximum fines: €20M or 4% of global annual turnover.",
            ],
          },
        ],
      },
      {
        id: "soc2",
        title: "SOC 2 Compliance",
        description: "Trust Services Criteria for service organisations.",
        icon: "check-circle",
        lessons: [
          {
            id: "soc2-overview",
            title: "SOC 2: Trust Services Criteria",
            duration: "11 min read",
            content: `**SOC 2 (System and Organization Controls 2)** is an auditing standard developed by the AICPA that evaluates a service organisation's controls relevant to security, availability, processing integrity, confidentiality, and privacy.

**The Five Trust Services Criteria (TSC):**

1. **Security (Common Criteria)** — The system is protected against unauthorised access, both physical and logical. This is the only mandatory criterion; every SOC 2 report must include it.

2. **Availability** — The system is available for operation and use as committed or agreed. Relevant for SaaS platforms with SLA obligations.

3. **Processing Integrity** — System processing is complete, valid, accurate, timely, and authorised. Critical for financial and transaction-processing systems.

4. **Confidentiality** — Information designated as confidential is protected as committed or agreed. Applies to trade secrets, IP, and business-sensitive data.

5. **Privacy** — Personal information is collected, used, retained, disclosed, and disposed of in conformity with the entity's privacy notice and AICPA GAPP. Overlaps with GDPR but is not a substitute.

**SOC 2 Type I vs Type II:**
- **Type I** — Point-in-time assessment: "Are the controls designed properly as of a specific date?"
- **Type II** — Period-of-time assessment (typically 6–12 months): "Are the controls operating effectively over time?" Type II is what customers and prospects expect.

**The SOC 2 Audit Process:**
1. **Readiness Assessment** — Gap analysis against TSC criteria.
2. **Remediation** — Fix gaps in controls and documentation.
3. **Observation Period** — Run controls consistently (minimum 3 months for first Type II, typically 6–12 months).
4. **Audit Fieldwork** — CPA firm tests a sample of controls and reviews evidence.
5. **Report Issuance** — The auditor issues the SOC 2 report with an opinion.

**Common Control Areas:**
- Access management and authentication (MFA, least privilege, access reviews)
- Change management (code review, approval workflows, version control)
- Incident response (documented plan, tabletop exercises)
- Vendor management (third-party risk assessments)
- Data encryption (at rest and in transit)
- Monitoring and alerting (SIEM, log retention)
- Employee onboarding and offboarding procedures`,
            keyTakeaways: [
              "SOC 2 evaluates controls across five Trust Services Criteria; Security is mandatory.",
              "Type II (operating effectiveness over time) is the market standard.",
              "Compliance automation tools (Vanta, Drata) can reduce audit prep from months to weeks.",
              "SOC 2 reports are shared under NDA — they are not public certifications.",
            ],
          },
        ],
      },
      {
        id: "hipaa",
        title: "HIPAA Compliance",
        description: "Protecting health information in the US healthcare ecosystem.",
        icon: "activity",
        lessons: [
          {
            id: "hipaa-overview",
            title: "HIPAA: Safeguarding Protected Health Information",
            duration: "11 min read",
            content: `**HIPAA (Health Insurance Portability and Accountability Act)** is a US federal law that establishes national standards for protecting sensitive patient health information (PHI). Any organisation that creates, receives, maintains, or transmits PHI must comply.

**Who Must Comply:**
- **Covered Entities** — Health plans, healthcare providers, and healthcare clearinghouses.
- **Business Associates** — Any third party that handles PHI on behalf of a covered entity (cloud providers, billing companies, IT vendors, shredding companies).
- **Subcontractors** — Business associates of business associates are also directly liable under the HITECH Act.

**The Three HIPAA Rules:**

**1. Privacy Rule**
Establishes standards for the use and disclosure of PHI. Key requirements:
- Minimum Necessary Standard: access only the PHI required for the task.
- Patient rights: access, amendment, accounting of disclosures.
- Notice of Privacy Practices (NPP) must be provided to patients.
- De-identification standards: Safe Harbor (remove 18 identifiers) or Expert Determination.

**2. Security Rule**
Requires administrative, physical, and technical safeguards for electronic PHI (ePHI):
- **Administrative** — Risk analysis, workforce training, contingency planning, assigned security officer.
- **Physical** — Facility access controls, workstation security, device disposal.
- **Technical** — Access controls, audit controls, integrity controls, transmission security (encryption).

**3. Breach Notification Rule**
- Breaches affecting 500+ individuals: notify HHS within 60 days and issue media notice.
- Breaches affecting fewer than 500: annual report to HHS.
- Individual notification within 60 days of discovery.
- Risk assessment determines whether a breach is reportable (four-factor test).

**HIPAA Penalties (HITECH Tier Structure):**
- Tier 1 (Did Not Know): $100–$50,000 per violation, max $25,000/year.
- Tier 2 (Reasonable Cause): $1,000–$50,000 per violation, max $100,000/year.
- Tier 3 (Wilful Neglect, Corrected): $10,000–$50,000 per violation, max $250,000/year.
- Tier 4 (Wilful Neglect, Not Corrected): $50,000 per violation, max $1.5M/year.
- Criminal penalties possible for knowing misuse of PHI.`,
            keyTakeaways: [
              "HIPAA covers Covered Entities and Business Associates handling PHI.",
              "Three rules: Privacy (use/disclosure), Security (safeguards for ePHI), Breach Notification.",
              "Security Rule requires administrative, physical, and technical controls.",
              "Breach notification timelines are strict: 60 days to individuals and HHS.",
            ],
          },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // MODULE 4: GRC IN PRACTICE
  // ─────────────────────────────────────────────────────────────
  {
    id: "grc-in-practice",
    slug: "grc-in-practice",
    title: "GRC in Practice",
    description:
      "Vendor risk management, supply chain security, GRC tooling, metrics and KPIs, and building a GRC programme from scratch.",
    icon: "wrench",
    color: "from-emerald-600 to-teal-700",
    badge: "Applied",
    difficulty: "Intermediate",
    estimatedTime: "55 min",
    topics: [
      {
        id: "vendor-risk",
        title: "Third-Party & Vendor Risk Management",
        description: "Managing risk that originates outside your boundaries.",
        icon: "users",
        lessons: [
          {
            id: "vrm-overview",
            title: "Vendor Risk Management (VRM) Essentials",
            duration: "11 min read",
            content: `Most modern organisations rely heavily on third parties — cloud providers, SaaS vendors, outsourced IT, legal firms, and logistics partners. Each of these relationships introduces risk into your environment that you cannot control directly.

**Why Third-Party Risk Matters:**
High-profile supply chain attacks (e.g. SolarWinds, Kaseya, 3CX) demonstrated that a trusted vendor can become your biggest threat vector. Regulators have responded: DORA (EU financial sector), NIS2, and HIPAA all impose third-party risk requirements.

**The Third-Party Risk Lifecycle:**
1. **Identification** — Maintain a inventory of all third parties and the data/systems they access.
2. **Classification (Tiering)** — Rank vendors by risk level based on data sensitivity + access level + criticality to business operations:
   - Tier 1: Critical vendors with access to sensitive data or systems (deep due diligence required).
   - Tier 2: Moderate risk vendors (standard due diligence).
   - Tier 3: Low-risk vendors (lightweight due diligence or self-assessment questionnaire).
3. **Due Diligence** — Before onboarding: security questionnaires (CAIQ, SIG), review of certifications (ISO 27001, SOC 2), contractual security requirements.
4. **Ongoing Monitoring** — Post-onboarding: periodic re-assessment, continuous monitoring tools, tracking of newsworthy events (breaches, financial instability).
5. **Offboarding** — Ensure data is returned or destroyed, access is revoked, and obligations are documented.

**Key Contractual Clauses to Include:**
- Data Processing Agreement (DPA) if the vendor processes personal data under GDPR.
- Right-to-audit clause giving you the right to assess vendor security posture.
- Breach notification requirements (faster than regulatory minimums recommended).
- Security incident notification timelines.
- Sub-contractor approval requirements.`,
            keyTakeaways: [
              "Third-party risk extends your attack surface beyond your direct control.",
              "Tier vendors by risk level: critical, moderate, low.",
              "Due diligence uses questionnaires (CAIQ, SIG) and certifications (SOC 2, ISO 27001).",
              "Contracts must include DPA, right-to-audit, and breach notification clauses.",
            ],
          },
        ],
      },
      {
        id: "grc-metrics",
        title: "GRC Metrics & Board Reporting",
        description: "KPIs, KRIs, and communicating risk to non-technical stakeholders.",
        icon: "bar-chart",
        lessons: [
          {
            id: "kpi-kri",
            title: "KPIs, KRIs, and Effective Board Reporting",
            duration: "10 min read",
            content: `A common failure in GRC programmes is collecting vast amounts of data but failing to communicate actionable insights to leadership. The solution is disciplined use of metrics.

**Key Performance Indicators (KPIs):**
KPIs measure how well your security controls are performing. They answer: "Are we doing the things we said we would do?"

Examples:
- % of systems with current vulnerability scans (target: 100%)
- % of critical patches applied within SLA (target: >95%)
- % of staff who have completed annual security training (target: 100%)
- Mean time to detect (MTTD) and mean time to respond (MTTR) to security events.

**Key Risk Indicators (KRIs):**
KRIs are early warning signals. They answer: "Are risk levels moving in the wrong direction?"

Examples:
- Number of critical vulnerabilities open >30 days (upward trend = risk increasing).
- Number of failed login attempts per week (spike = possible brute-force campaign).
- Number of third-party assessments overdue (indicates increasing supply chain risk).
- Employee satisfaction scores in security awareness surveys (declining = culture risk).

**Building an Effective Board Dashboard:**
The board is not interested in technical details — they want to understand:
1. **What is our current risk posture?** (Is our overall risk level acceptable?)
2. **Are things improving or deteriorating?** (Trend over time.)
3. **What are the top risks?** (The three risks most likely to cause material harm.)
4. **Are we compliant?** (Status of key regulatory requirements.)
5. **What are we doing about it?** (Remediation progress.)

Present risk in financial terms where possible. "We have 47 critical vulnerabilities" is less useful to the board than "Unpatched systems expose us to an estimated $2.4M annualised risk of ransomware disruption."`,
            keyTakeaways: [
              "KPIs measure control performance; KRIs signal rising risk.",
              "Track MTTD and MTTR as operational resilience KPIs.",
              "Board wants risk posture, trends, top risks, compliance status, and remediation.",
              "Translate technical metrics into financial impact for executive audiences.",
            ],
          },
        ],
      },
      {
        id: "grc-tools",
        title: "GRC Tooling Overview",
        description: "Platforms, automation, and building a lean GRC tech stack.",
        icon: "settings",
        lessons: [
          {
            id: "grc-platforms",
            title: "GRC Platforms and Automation",
            duration: "9 min read",
            content: `As GRC programmes mature, manual spreadsheets become unmanageable. GRC platforms provide centralised management of risks, controls, evidences, audits, and compliance mappings.

**Categories of GRC Tooling:**

**Integrated GRC (IGRM) Platforms:**
Full-suite platforms that manage the entire GRC lifecycle. Examples:
- ServiceNow GRC
- RSA Archer
- MetricStream
- OneTrust

**Compliance Automation Platforms:**
Focus on automating evidence collection for specific frameworks (SOC 2, ISO 27001, PCI DSS). Examples:
- Vanta
- Drata
- Tugboat Logic (OneTrust)
- Secureframe

**Risk Management Tools:**
Specialised tools for quantitative risk analysis. Examples:
- RiskLens (FAIR-based)
- LogicGate

**Vendor Risk Management Platforms:**
- SecurityScorecard
- CyberGRX (now CyberVadis)
- BitSight
- UpGuard

**Choosing a GRC Tool:**
Key selection criteria:
1. Framework coverage (which regulatory frameworks does it support out of the box?)
2. Integration capabilities (can it connect to your existing tech stack via API?)
3. Evidence collection automation (does it auto-collect vs. require manual uploads?)
4. Workflow and notification support.
5. Reporting quality (can you generate board-ready dashboards?)
6. Total cost of ownership (licences + implementation + ongoing administration).

**Small Organisations:**
Many effective GRC programmes start with a well-structured spreadsheet. A risk register in Google Sheets or Excel, combined with a document library and a clear review calendar, is entirely sufficient for organisations with fewer than 50 employees.`,
            keyTakeaways: [
              "GRC platforms centralise risk, controls, evidence, and compliance tracking.",
              "Compliance automation tools (Vanta, Drata) focus on evidence collection for specific frameworks.",
              "Vendor risk platforms (SecurityScorecard, BitSight) provide continuous third-party monitoring.",
              "Small organisations can start with well-structured spreadsheets and scale later.",
            ],
          },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // MODULE 5: CYBERSECURITY COMPLIANCE CAREERS
  // ─────────────────────────────────────────────────────────────
  {
    id: "grc-careers",
    slug: "grc-careers",
    title: "GRC Career Pathways",
    description:
      "Explore roles, certifications, salary benchmarks, and how to break into GRC from a technical or non-technical background.",
    icon: "target",
    color: "from-purple-600 to-violet-700",
    badge: "Career",
    difficulty: "Beginner",
    estimatedTime: "40 min",
    topics: [
      {
        id: "grc-roles",
        title: "GRC Roles and Career Paths",
        description: "Junior analyst to CISO — understand the career landscape.",
        icon: "briefcase",
        lessons: [
          {
            id: "roles-overview",
            title: "GRC Roles: From Analyst to CISO",
            duration: "10 min read",
            content: `GRC is one of the fastest-growing areas of cybersecurity. Unlike technical roles that require deep coding or hacking skills, GRC roles require analytical thinking, communication, and structured problem-solving — making them accessible to people from a variety of backgrounds.

**Entry-Level Roles (0–3 years):**
- **GRC Analyst** — Maintains risk registers, collects audit evidence, tracks remediation tasks. Starting salary: £35K–£50K / $55K–$80K.
- **Compliance Analyst** — Monitors regulatory requirements, tracks controls, prepares audit reports.
- **Security Awareness Coordinator** — Designs and delivers security training programmes.

**Mid-Level Roles (3–7 years):**
- **GRC Manager / Information Security Manager** — Owns specific compliance programmes (ISO 27001, SOC 2). Manages small teams. Salary: £55K–£80K / $90K–$130K.
- **Risk Manager** — Owns the enterprise risk register, runs risk workshops, reports to CRO / CISO.
- **Data Protection Officer (DPO)** — Required by GDPR for many organisations; advises on data privacy and manages compliance.

**Senior / Leadership Roles (7+ years):**
- **Head of GRC / VP of Compliance** — Leads the GRC function, manages the team, owns the GRC programme strategy.
- **Chief Risk Officer (CRO)** — C-suite role owning enterprise risk management.
- **Chief Information Security Officer (CISO)** — Owns the entire information security programme, including GRC. Salary: £120K–£250K+ / $180K–$400K+.

**Breaking In from a Technical Background:**
Technical professionals (sysadmins, developers, security engineers) bring huge value to GRC because they understand how controls actually work. Focus on developing communication, documentation, and business-risk communication skills.

**Breaking In from a Non-Technical Background:**
Law, audit, finance, and business administration backgrounds are highly valued. Focus on developing enough technical literacy to understand cyber threats and controls at a conceptual level.`,
            keyTakeaways: [
              "GRC roles range from Analyst (£35K) to CISO (£250K+).",
              "Both technical and non-technical backgrounds can transition into GRC.",
              "Key skills: analytical thinking, documentation, risk communication, stakeholder management.",
              "DPO is a legally required role under GDPR for many organisations.",
            ],
          },
          {
            id: "certifications",
            title: "GRC Certifications Worth Pursuing",
            duration: "9 min read",
            content: `Certifications validate your knowledge to employers and clients. Here is a practical guide to the most recognised GRC certifications.

**Foundation Level:**
- **CompTIA Security+** — Entry-level vendor-neutral security certification covering risk, compliance, and technical controls. Excellent first certification.
- **ISACA CISM foundations / IT Risk Fundamentals** — ISACA offers free online foundations courses as entry points.
- **ISO 27001 Foundation** — Available from multiple providers; demonstrates conceptual knowledge of the standard.

**Intermediate Level:**
- **CISA (Certified Information Systems Auditor)** — ISACA. The gold standard for IT audit, risk, and compliance. Requires 5 years of experience.
- **CRISC (Certified in Risk and Information Systems Control)** — ISACA. Focused on enterprise risk and control. Highly valued by employers.
- **ISO 27001 Lead Implementer** — Demonstrates ability to implement and manage an ISMS.
- **ISO 27001 Lead Auditor** — Demonstrates ability to audit an ISMS. Valuable for GRC assurance roles.

**Advanced / Leadership Level:**
- **CISSP (Certified Information Systems Security Professional)** — (ISC)². The most recognised senior security certification. Covers all domains including GRC. Requires 5 years of experience.
- **CISM (Certified Information Security Manager)** — ISACA. Management-focused ISMS certification. Highly valued for CISO track roles.
- **CGEIT (Certified in the Governance of Enterprise IT)** — ISACA. Senior IT governance certification.
- **CIPM (Certified Information Privacy Manager)** — IAPP. Specialised in privacy programme management; ideal if focused on GDPR/DPO track.

**Study Strategy:**
Start with Security+ to build a baseline, then pursue CISA or CRISC based on whether you lean toward audit or risk management. CISSP or CISM are long-term targets for leadership roles.`,
            keyTakeaways: [
              "Start with Security+ as an accessible baseline certification.",
              "CISA is the audit gold standard; CRISC leads the risk track.",
              "CISSP and CISM are the premier senior GRC certifications.",
              "ISO 27001 Lead Implementer/Auditor certifications are highly practical.",
            ],
          },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // MODULE 6: AUDIT & ASSURANCE
  // ─────────────────────────────────────────────────────────────
  {
    id: "audit-assurance",
    slug: "audit-assurance",
    title: "Audit & Assurance",
    description:
      "Internal audits, external assessments, continuous monitoring, and building an evidence-driven assurance programme.",
    icon: "clipboard-list",
    color: "from-cyan-600 to-sky-700",
    badge: "Core Skill",
    difficulty: "Intermediate",
    estimatedTime: "65 min",
    topics: [
      {
        id: "internal-audit",
        title: "Internal Audit Fundamentals",
        description: "Planning, executing, and reporting internal security audits.",
        icon: "search",
        lessons: [
          {
            id: "audit-lifecycle",
            title: "The Internal Audit Lifecycle",
            duration: "12 min read",
            content: `Internal audits are your organisation's quality check on its own controls. Unlike external audits (conducted by independent third parties), internal audits are performed by or on behalf of the organisation itself to identify weaknesses before an external auditor does.

**Why Internal Audits Matter:**
- **ISO 27001 Clause 9.2** mandates internal audits at planned intervals.
- **SOC 2** expects evidence of internal monitoring and testing of controls.
- **Regulators** view a mature internal audit function as a sign of a well-governed organisation.

**The Internal Audit Lifecycle:**

**1. Planning**
- Define audit scope (which controls, systems, or processes will be tested).
- Identify audit criteria (which standard or policy are you auditing against).
- Build the audit schedule (annual audit plan covering all relevant areas).
- Assign auditors who are independent of the area being audited (objectivity is non-negotiable).

**2. Preparation**
- Review prior audit findings and outstanding remediation items.
- Request relevant documentation (policies, procedures, system configurations, access lists).
- Prepare the audit checklist or test plan aligned to the standard's control objectives.

**3. Execution (Fieldwork)**
- **Document review** — Are policies current, approved, and communicated?
- **Interviews** — Do staff understand their roles and responsibilities?
- **Observation** — Are physical controls actually in place?
- **Technical testing** — Sample access reviews, configuration checks, log analysis.
- **Evidence collection** — Screenshot, export, or reference every finding.

**4. Reporting**
- Classify findings: **Nonconformity** (control is missing or failing), **Observation** (improvement opportunity), or **Positive Finding** (noteworthy good practice).
- Assign severity: Major Nonconformity (significant risk), Minor Nonconformity (limited risk).
- For each finding: describe what was expected, what was found, the evidence, and a recommended corrective action.

**5. Follow-Up**
- Track corrective actions to closure.
- Verify effectiveness of remediation (don't just tick "done" — retest).
- Feed findings into the risk register and management review.`,
            keyTakeaways: [
              "Internal audits are mandatory under ISO 27001 and expected by SOC 2.",
              "Auditor independence from the area being audited is non-negotiable.",
              "Findings are classified as Major NC, Minor NC, Observation, or Positive.",
              "Follow-up must verify that corrective actions actually fixed the issue.",
            ],
          },
          {
            id: "audit-evidence",
            title: "Building an Evidence Library",
            duration: "10 min read",
            content: `The difference between a painful audit season and a smooth one is almost always evidence management. Organisations that maintain a continuous evidence library are audit-ready at any time.

**What Counts as Evidence?**
Evidence must demonstrate that a control is designed correctly AND operating effectively. Types include:
- **Policies and procedures** — Must be approved, version-controlled, and communicated.
- **System screenshots** — Configuration settings, access control lists, encryption status.
- **Automated exports** — Vulnerability scan reports, SIEM alerts, training completion logs.
- **Meeting minutes** — Management review meetings, risk committee meetings, change advisory board records.
- **Sign-off records** — Approvals for access requests, change requests, exception requests.

**Evidence Quality Criteria:**
1. **Relevant** — Directly supports the control being tested.
2. **Complete** — Covers the full audit period (not just a single day).
3. **Accurate** — Reflects the actual state of the control.
4. **Timely** — Collected during (not before or after) the audit period.
5. **Tamper-evident** — Stored in a system where modifications are logged.

**Evidence Collection Strategies:**
- **Automated collection** — Compliance platforms (Vanta, Drata, Tugboat Logic) pull evidence directly from tools like AWS, GitHub, Okta, Jira. This is the gold standard.
- **Scheduled exports** — Monthly exports from key systems, stored in a structured folder hierarchy.
- **Event-driven capture** — Screenshot or export triggered by a specific event (e.g. quarterly access review completed).

**Organising Evidence:**
Map evidence to controls using a **control-evidence matrix**. Each control in your SoA or compliance framework maps to one or more pieces of evidence. This matrix becomes your auditor's roadmap.

**Common Mistakes:**
- Collecting evidence only when an audit is announced (audit panic).
- Saving evidence with no naming convention or folder structure.
- Storing evidence in personal drives instead of a shared, controlled repository.
- Assuming a policy document alone proves a control is operating.`,
            keyTakeaways: [
              "Continuous evidence collection eliminates audit-season panic.",
              "Evidence must be relevant, complete, accurate, timely, and tamper-evident.",
              "A control-evidence matrix maps each control to its supporting evidence.",
              "Automated evidence collection from tools like AWS and Okta is the gold standard.",
            ],
          },
        ],
      },
      {
        id: "external-audit",
        title: "External Audits & Assessments",
        description: "Preparing for and surviving third-party certification and compliance audits.",
        icon: "check-circle",
        lessons: [
          {
            id: "audit-preparation",
            title: "Preparing for an External Audit",
            duration: "11 min read",
            content: `External audits are conducted by independent third parties — certification bodies (ISO 27001), CPA firms (SOC 2), or Qualified Security Assessors (PCI DSS). The goal is to get a clean opinion with minimal findings.

**Before the Audit:**

**1. Readiness Assessment (3–6 months before)**
- Conduct a gap analysis against the audit criteria.
- Prioritise and remediate critical gaps.
- Ensure the internal audit programme has completed its cycle.
- Verify that management review has been conducted.

**2. Evidence Preparation (1–2 months before)**
- Compile the evidence library mapped to audit criteria.
- Confirm all policies are current and approved.
- Verify that training records are complete.
- Run access reviews and address any stale accounts.
- Test backup and recovery procedures.

**3. Team Preparation (2–4 weeks before)**
- Brief control owners on what they may be asked.
- Conduct mock interviews with key staff.
- Identify and brief an audit liaison (single point of contact for the auditor).
- Prepare a secure workspace for the auditor (if on-site).

**During the Audit:**
- Provide the audit liaison as a single point of contact.
- Respond to evidence requests promptly — delays raise red flags.
- If the auditor identifies a gap, do not argue. Acknowledge it, understand the expectation, and propose a corrective action.
- Take notes on every finding — the final report should not contain surprises.
- If you disagree with a finding, present evidence calmly. Auditors can and do change their mind when presented with clear evidence.

**After the Audit:**
- Review the draft report carefully for factual errors.
- Develop a Corrective Action Plan (CAP) for each finding with clear ownership and deadlines.
- Track CAP progress and report to management.
- For ISO 27001: surveillance audits occur annually; recertification every three years.`,
            keyTakeaways: [
              "Start readiness assessment 3–6 months before the external audit.",
              "An audit liaison should be the single point of contact for the auditor.",
              "Never argue with findings during the audit — present evidence calmly.",
              "Corrective Action Plans need clear ownership, deadlines, and tracking.",
            ],
          },
        ],
      },
      {
        id: "continuous-monitoring",
        title: "Continuous Control Monitoring",
        description: "Moving from point-in-time audits to continuous assurance.",
        icon: "activity",
        lessons: [
          {
            id: "ccm-overview",
            title: "Continuous Control Monitoring (CCM)",
            duration: "10 min read",
            content: `Traditional auditing is a snapshot — it tells you that controls were working at a point in time. Continuous Control Monitoring (CCM) shifts assurance from periodic to ongoing, catching control failures as they happen rather than months later.

**Why CCM Matters:**
- Point-in-time audits create a false sense of security between audit cycles.
- Attackers exploit the gap between "what the audit tested" and "what changed since."
- Regulators and customers increasingly expect continuous assurance, not annual certificates.

**CCM Architecture:**

**Layer 1: Automated Evidence Collection**
Integrate with operational tools to continuously pull evidence:
- **Identity/Access** — Okta, Azure AD, AWS IAM: monitor for privilege escalation, stale accounts, MFA exceptions.
- **Infrastructure** — AWS Config, Azure Policy, GCP Security Command Center: detect configuration drift.
- **Code/DevOps** — GitHub, GitLab: track code review compliance, branch protection, secrets scanning.
- **Endpoints** — CrowdStrike, SentinelOne, Intune: monitor agent coverage, patch status.

**Layer 2: Control Testing Rules**
Define automated checks against control objectives:
- "All production servers must have endpoint protection agent installed" → alert if any server lacks coverage.
- "No IAM user may have console access without MFA" → alert on exception.
- "All code changes require at least one approved review" → alert on direct pushes to main.

**Layer 3: Dashboard and Alerting**
- Real-time control health dashboard visible to GRC and security teams.
- Alerts on control failures routed to the responsible owner.
- Trend reporting for management review.

**Maturity Model:**
1. **Manual** — Spreadsheets, annual audits, manual evidence collection.
2. **Periodic Automation** — Monthly automated reports, some integrations.
3. **Continuous Monitoring** — Real-time dashboards, automated alerting on control failures.
4. **Predictive** — ML-driven anomaly detection, risk scoring, automated remediation workflows.`,
            keyTakeaways: [
              "CCM shifts assurance from annual snapshots to real-time monitoring.",
              "Three layers: automated evidence collection, control testing rules, dashboard/alerting.",
              "Integrate with identity, infrastructure, DevOps, and endpoint tools.",
              "Start with the highest-risk controls and expand coverage incrementally.",
            ],
          },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────
  // MODULE 7: INCIDENT RESPONSE & BUSINESS CONTINUITY
  // ─────────────────────────────────────────────────────────────
  {
    id: "incident-continuity",
    slug: "incident-continuity",
    title: "Incident Response & Business Continuity",
    description:
      "Incident response planning, breach management, business continuity, and disaster recovery from a GRC perspective.",
    icon: "activity",
    color: "from-rose-600 to-pink-700",
    badge: "Critical",
    difficulty: "Intermediate",
    estimatedTime: "70 min",
    topics: [
      {
        id: "incident-response",
        title: "Incident Response Planning",
        description: "Building and testing an incident response capability.",
        icon: "alert-triangle",
        lessons: [
          {
            id: "ir-plan",
            title: "Building an Incident Response Plan",
            duration: "12 min read",
            content: `An **Incident Response Plan (IRP)** is the documented procedure an organisation follows when a security incident occurs. It is not optional — ISO 27001, SOC 2, PCI DSS, HIPAA, and virtually every compliance framework requires one.

**NIST SP 800-61: The Four Phases of Incident Response:**

**Phase 1: Preparation**
Before an incident happens:
- Establish an Incident Response Team (IRT) with defined roles: incident commander, technical lead, communications lead, legal counsel.
- Document the IRP and ensure it is accessible (not locked behind the system that just went down).
- Equip the team with tools: forensics software, communication channels (out-of-band), evidence collection procedures.
- Conduct regular training and tabletop exercises.
- Maintain an up-to-date asset inventory and network diagrams.

**Phase 2: Detection and Analysis**
Identifying that an incident has occurred:
- **Detection sources**: SIEM alerts, IDS/IPS, endpoint detection, user reports, threat intelligence, vendor notifications.
- **Triage**: Is this a real incident or a false positive? Assign severity level.
- **Severity Classification**: Critical (business-threatening) → High (significant impact) → Medium (contained impact) → Low (minimal impact).
- **Document everything**: timeline of events, indicators of compromise (IoCs), affected systems, initial scope assessment.

**Phase 3: Containment, Eradication, and Recovery**
- **Short-term containment**: Isolate affected systems to prevent spread (e.g. network segmentation, disabling compromised accounts).
- **Evidence preservation**: Image affected systems before making changes (chain of custody matters for legal proceedings).
- **Eradication**: Remove the threat — patch vulnerabilities, remove malware, reset credentials.
- **Recovery**: Restore systems from clean backups, monitor for re-compromise, gradually return to normal operations.

**Phase 4: Post-Incident Activity**
- **Post-incident review** (within 72 hours): What happened? What worked? What didn't? What needs to change?
- **Lessons learned** fed back into risk register, controls, and the IRP itself.
- **Report to management and regulators** as required (breach notification timelines vary by regulation).
- **Evidence retention**: Preserve incident records for the period required by policy and regulation.`,
            keyTakeaways: [
              "NIST 800-61 defines four phases: Preparation, Detection, Containment/Eradication/Recovery, Post-Incident.",
              "The IRP must be accessible during an incident — not locked behind compromised systems.",
              "Evidence preservation before containment is critical for legal and regulatory purposes.",
              "Post-incident reviews must feed lessons back into the risk register and control set.",
            ],
          },
          {
            id: "tabletop-exercises",
            title: "Tabletop Exercises and IR Testing",
            duration: "10 min read",
            content: `An untested incident response plan is a plan that will fail when it matters. Tabletop exercises are the most cost-effective way to validate your IRP without disrupting production.

**What Is a Tabletop Exercise?**
A structured discussion-based exercise where the incident response team walks through a realistic scenario step by step, discussing how they would respond at each decision point. No actual systems are affected.

**Running an Effective Tabletop:**

**1. Design the Scenario (1 week before)**
Choose a realistic threat scenario relevant to your organisation:
- Ransomware attack encrypting production databases.
- Data breach: employee credentials compromised, customer PII exfiltrated.
- Supply chain attack: a trusted vendor's update contains malware.
- Insider threat: privileged admin exfiltrating intellectual property.
- Cloud misconfiguration: S3 bucket exposed to the internet.

**2. Set the Ground Rules**
- Facilitator presents the scenario in stages (injects) over 2–3 hours.
- Participants respond as they would in a real incident.
- No blame, no wrong answers — the goal is to find gaps.
- Record decisions, questions raised, and areas of confusion.

**3. Inject Progression (Example — Ransomware)**
- Inject 1: "SOC receives alert: unusual encryption activity on file server. What do you do?"
- Inject 2: "It's ransomware. 40% of file shares encrypted. Backup team reports last clean backup was 48 hours ago. CEO is asking for a status update."
- Inject 3: "Attackers contact you with a ransom demand. Media picks up the story. Customer starts asking questions."
- Inject 4: "Recovery is in progress but a second wave hits through a lateral movement path not yet closed."

**4. After-Action Report**
Document:
- Decisions made and their rationale.
- Gaps identified (missing playbooks, unclear escalation paths, communication breakdowns).
- Action items with owners and deadlines.
- Schedule the next exercise (at least annually, quarterly is ideal).

**Beyond Tabletops:**
- **Functional exercises** — Hands-on technical exercises where teams perform actual containment and recovery steps in a lab environment.
- **Full-scale exercises** — Organisation-wide simulations involving business leadership, legal, PR, and external partners.`,
            keyTakeaways: [
              "Tabletop exercises test the IRP without disrupting production systems.",
              "Use realistic scenarios relevant to your organisation's threat landscape.",
              "Inject-based progressions reveal gaps in escalation, communication, and decision-making.",
              "Conduct tabletops at least annually; quarterly is the recommended cadence.",
            ],
          },
        ],
      },
      {
        id: "breach-management",
        title: "Breach Notification & Regulatory Response",
        description: "Legal obligations, timelines, and stakeholder communication during a breach.",
        icon: "file-text",
        lessons: [
          {
            id: "breach-notification",
            title: "Breach Notification Requirements",
            duration: "11 min read",
            content: `When a data breach occurs, the clock starts immediately on multiple regulatory notification obligations. Getting this wrong — missing a deadline, under-reporting scope, or failing to notify — can turn a manageable incident into a regulatory crisis.

**Key Regulatory Notification Timelines:**

**GDPR (EU/EEA):**
- Supervisory authority: within **72 hours** of becoming aware.
- Affected individuals: "without undue delay" if high risk to rights and freedoms.
- Must document: nature of breach, categories of data, approximate number of records, likely consequences, measures taken.

**HIPAA (US Healthcare):**
- HHS and individuals: within **60 days** of discovery.
- Breaches affecting 500+ in a state: media notification required.
- Annual report to HHS for breaches affecting fewer than 500.

**PCI DSS:**
- Card brands and acquiring banks: **immediately** upon suspicion of compromise.
- Forensic investigation (PFI) required by the card brands.

**US State Laws:**
- **California (CCPA/CPRA)**: "expeditiously" and "without unreasonable delay," not to exceed 45 days.
- **New York (SHIELD Act)**: "in the most expedient time possible."
- Most US states have their own breach notification laws with varying definitions and timelines.

**NIS2 (EU Critical Infrastructure):**
- **24-hour** early warning to CSIRT.
- **72-hour** incident notification with initial assessment.
- **1-month** final report.

**Practical Breach Response Steps:**
1. **Confirm the breach**: Distinguish between a security incident and a notifiable breach.
2. **Assess scope**: What data was exposed? How many records? Who is affected?
3. **Engage legal counsel**: They guide notification obligations and can establish legal privilege.
4. **Prepare notification content**: Explain what happened, what data was affected, what you are doing about it, and what individuals should do (e.g. change passwords, monitor credit).
5. **Execute notifications**: Supervisory authority, affected individuals, media (if required), business partners.
6. **Document everything**: Maintain a breach register and retain records per regulatory requirements.`,
            keyTakeaways: [
              "GDPR: 72 hours to supervisory authority; HIPAA: 60 days; NIS2: 24-hour early warning.",
              "Engage legal counsel immediately — they guide obligations and establish privilege.",
              "Notification content must include: what happened, data affected, actions taken, what to do.",
              "A breach register is a regulatory requirement and an audit expectation.",
            ],
          },
        ],
      },
      {
        id: "bcp-drp",
        title: "Business Continuity & Disaster Recovery",
        description: "BCP, DRP, and ensuring organisational resilience.",
        icon: "shield-check",
        lessons: [
          {
            id: "bcp-overview",
            title: "Business Continuity Planning (BCP)",
            duration: "12 min read",
            content: `**Business Continuity Planning (BCP)** ensures an organisation can continue operating during and after a disruption. While IT disaster recovery focuses on technology, BCP addresses the entire business: people, processes, facilities, and technology.

**BCP vs DRP:**
- **BCP (Business Continuity Plan)** — The overarching strategy for maintaining business operations during a disruption. Covers all business functions.
- **DRP (Disaster Recovery Plan)** — A subset of BCP focused specifically on restoring IT systems and data after a disaster.

**ISO 22301: The BCP Standard**
ISO 22301 is the international standard for Business Continuity Management Systems (BCMS). Its structure mirrors ISO 27001 (Plan-Do-Check-Act) and is often implemented alongside it.

**The BCP Development Process:**

**1. Business Impact Analysis (BIA)** (covered in Module 2)
- Identify critical business processes.
- Determine RTO and RPO for each.
- Document dependencies and single points of failure.

**2. Risk Assessment**
- Identify threats that could disrupt critical processes (natural disaster, cyberattack, pandemic, supplier failure, power outage).
- Assess likelihood and impact.
- Prioritise mitigation efforts.

**3. Strategy Development**
For each critical process, define a recovery strategy:
- **People**: Cross-training, succession planning, remote work capability.
- **Facilities**: Alternate work locations, hot sites, cloud-first architecture.
- **Technology**: Redundant systems, failover, backup and restore, cloud DR.
- **Suppliers**: Alternate suppliers identified, contractual recovery obligations.

**4. Plan Documentation**
The BCP document should include:
- Activation criteria (when does the plan get invoked?).
- Roles and responsibilities (who does what during a crisis?).
- Communication plan (internal notifications, customer communications, media response).
- Recovery procedures for each critical process.
- Contact lists (key personnel, vendors, emergency services).

**5. Testing and Exercise**
- **Walkthrough/Tabletop** — Discussion-based review (annually at minimum).
- **Functional Test** — Actually failover to backup systems and test recovery procedures.
- **Full Interruption Test** — Simulate a complete outage (high-risk, high-value, done rarely).

**6. Maintenance**
Review and update the BCP after:
- Any significant business change (new systems, restructuring, new locations).
- After every test or real activation.
- At least annually as part of management review.`,
            keyTakeaways: [
              "BCP covers the entire business; DRP is the IT-specific subset.",
              "ISO 22301 is the international standard for Business Continuity Management.",
              "Recovery strategies must address people, facilities, technology, and suppliers.",
              "BCP must be tested (at least annually) and updated after every change or activation.",
            ],
          },
          {
            id: "drp-essentials",
            title: "Disaster Recovery Planning Essentials",
            duration: "10 min read",
            content: `The **Disaster Recovery Plan (DRP)** is the technical playbook for restoring IT systems after a disaster. It translates the BIA's RTO and RPO targets into concrete recovery procedures.

**DR Site Types:**
- **Cold Site** — An empty facility with power and connectivity. Cheapest, but slowest to activate (days to weeks). Suitable for non-critical systems with long RTOs.
- **Warm Site** — Partially equipped with hardware and connectivity; data must be restored from backups. Activation: hours to a day.
- **Hot Site** — Fully equipped and running mirror copies of production systems. Near-instant failover. Most expensive. Required for critical systems with RTOs measured in minutes.
- **Cloud DR** — AWS, Azure, or GCP regions used for failover. Pay-as-you-go model makes hot-site-level DR accessible to smaller organisations.

**Backup Strategies:**
- **3-2-1 Rule** — 3 copies of data, on 2 different media, with 1 copy offsite.
- **Full Backup** — Complete copy of all data. Longest backup time, fastest restore.
- **Incremental Backup** — Only data changed since the last backup. Fast backup, slower restore.
- **Differential Backup** — All data changed since the last full backup. Balance of speed and restore simplicity.
- **Immutable Backups** — Backups that cannot be modified or deleted (critical protection against ransomware).

**Key DRP Components:**
1. **System inventory** — Every system classified by criticality tier (Tier 1 = mission critical, Tier 2 = important, Tier 3 = deferrable).
2. **Recovery procedures** — Step-by-step instructions for restoring each Tier 1 system, written so someone unfamiliar could follow them.
3. **Data restoration** — Procedures for restoring from backups, including verification steps.
4. **Network recovery** — DNS changes, firewall rules, VPN configurations for the DR environment.
5. **Communication plan** — Who to notify when DR is activated, escalation paths, vendor contacts.
6. **Testing schedule** — Quarterly backup restore tests, annual full DR failover test.

**DR Testing Realities:**
- Test backup restores monthly — an untested backup is not a backup.
- Measure actual RTO during tests and compare to stated targets.
- Document lessons learned from every test.
- Involve application owners, not just the infrastructure team, in DR tests.`,
            keyTakeaways: [
              "DR sites range from Cold (cheapest, slowest) to Hot (expensive, instant failover).",
              "The 3-2-1 backup rule: 3 copies, 2 media, 1 offsite.",
              "Immutable backups are essential protection against ransomware.",
              "An untested backup is not a backup — test restores monthly.",
            ],
          },
        ],
      },
    ],
  },
];

// Helper to get a module by slug
export function getModuleBySlug(slug: string): GRCModule | undefined {
  return grcModules.find((m) => m.slug === slug);
}

// Helper to get a topic by moduleSlug and topicId
export function getTopicById(moduleSlug: string, topicId: string): GRCTopic | undefined {
  const mod = getModuleBySlug(moduleSlug);
  return mod?.topics.find((t) => t.id === topicId);
}

// Helper to get a lesson
export function getLessonById(
  moduleSlug: string,
  topicId: string,
  lessonId: string
): GRCLesson | undefined {
  const topic = getTopicById(moduleSlug, topicId);
  return topic?.lessons.find((l) => l.id === lessonId);
}

// Count total lessons across all modules
export function countTotalLessons(): number {
  return grcModules.reduce(
    (total, mod) =>
      total + mod.topics.reduce((t2, topic) => t2 + topic.lessons.length, 0),
    0
  );
}
