# RESEARCH PROJECT PROPOSAL

**Project Title:** ReseArchon: An Intelligent Collaborative Research Lifecycle Management Platform  
**Target Submission:** Final Year Capstone Project Proposal (B.Tech Computer Science & Engineering)  
**Proposed By:** Arjun Mehta, Simran Kaur, Rohan Das  
**Supervisor:** anjaiah pole  
**Institutional Affiliation:** Department of Computer Science and Engineering, Vellore Institute of Technology  

---

> [!NOTE]
> This proposal presents the design, architecture, and mathematical frameworks for **ReseArchon**, a collaborative platform that unifies the academic research lifecycle. It serves as a formal project blueprint for institutional approval.

---

## 1. Project Domain

### 1.1 Main Domain
The project lies within the domain of **Computer Science & Engineering**, specifically under **Collaborative Computing** and **Software Engineering Methodologies**. It merges principles of Computer-Supported Cooperative Work (CSCW) with automated software engineering governance.

### 1.2 Sub-Domain
The core sub-domains include:
1. **Research Information Management Systems (RIMS)**: Designing centralized metadata repositories for research tracking.
2. **Applied Natural Language Processing (NLP)**: Utilizing semantic embeddings to validate document novelty.
3. **Data Engineering**: Version control structures for heterogeneous scientific datasets.

### 1.3 Application Area
The primary application area is **Higher Education Institutions (HEIs)**, specifically managing final year capstone projects, post-graduate theses, and institutional research group projects.

### 1.4 Target Users
- **Undergraduate and Postgraduate Students**: For project proposal submissions, task tracking, dataset hosting, and document uploads.
- **Faculty Guides (Research Mentors)**: To monitor student group progress, audit code bases, review deliverables, and approve milestones.
- **Project Coordinators**: To track cohort performance, verify guidelines compliance, and schedule milestone reviews.
- **Department Administrators / Head of Department (HOD)**: For auditing overall publication rates, checking project duplicate metrics, and reviewing access control logs.

### 1.5 Domain Importance
Higher Education Institutions are the primary incubators for technological innovations. However, the governance of student-led research remains fragmented. Transitioning this domain from unstructured tracking to data-driven, intelligent lifecycle management is critical to:
- Enhancing institutional research rankings (e.g., NIRF, QS rankings) by improving publication output quality.
- Protecting intellectual property (IP) by scanning and preventing internal project duplicate proposals.
- Instilling software development best practices (version control, reproducible data pipelines) in engineering students.

---

## 2. Problem Statement

### 2.1 Current Situation
Universities currently manage student research projects through a disjointed assembly of generic tools. The workflow from initial domain brainstorming to final thesis submission relies on manual coordination, spreadsheet logs, and localized file sharing. 

### 2.2 Fragmented Research Management
Research tracking is highly complex. While software developers use Jira or GitHub, and researchers use Zotero or Mendeley, there is no system that links these worlds. Consequently:
- **Proposal Auditing is Superficial**: Project coordinators manually review titles and abstracts. This makes it impossible to detect semantic overlaps with projects completed in previous semesters or other departments.
- **Contribution Evaluation is Unfair**: In group projects, grading is often uniform across all members due to a lack of precise tracking of who contributed what to the codebase or manuscript.
- **Reproducibility Crisis**: Codebases and datasets are frequently lost when students graduate, leading to wasted effort as subsequent batches rebuild identical baselines.

### 2.3 Challenges Faced by Students
- **Feedback Latency**: Review cycles for project proposals, synopses, and drafts are slow due to email overload on faculty members.
- **Lack of Writing Guidance**: Students struggle to identify styling, formatting, and structural flaws in their drafts before formal submissions, leading to high rejection rates.
- **File Versioning Mess**: Maintaining drafts like `Synopsis_v1_final_edit_revised.pdf` via chats or shared drives leads to loss of data.

### 2.4 Challenges Faced by Faculty
- **Cognitive Overload**: Faculty guides supervise 5 to 10 project groups concurrently. Manually verifying codebase integrity, dataset validity, and writing progress across multiple channels is highly challenging.
- **Duplicate Proposals Detection**: Mentors must rely on memory to check if a newly proposed project overlaps with past works.
- **Plagiarism vs. Semantic Redundancy**: Traditional plagiarism checkers (e.g., Turnitin) detect syntactic matches but fail to identify semantic duplicates where different wording is used to describe the same methodology.

```
[Fragmented Workflow: Emails/Chats] -> [Unstructured Storage] -> [Manual Plagiarism Audits] -> [Duplicate Proposals]
```

### 2.5 Importance of Resolving the Problem
By integrating NLP-based duplication filters, version-controlled dataset hosting, and automated contribution analytics into a single platform, universities can transition from passive file-collection systems to an active research ecosystem. This directly increases high-quality IEEE/ACM publications, reduces administrative overhead by 95%, and creates a reproducible repository of institutional knowledge.

---

## 3. Existing System

Currently, universities manage research projects through a combination of standard platforms:

```
┌────────────────────────────────────────────────────────┐
│                   Existing System                      │
├─────────────┬──────────────────────────────────────────┤
│ Tool        │ Primary Use Case                         │
├─────────────┼──────────────────────────────────────────┤
│ Google Drive│ Storing drafts, presentations, source code│
│ GitHub      │ Versioning codebase files                │
│ Email       │ Sharing documents and reviews            │
│ WhatsApp    │ Informal group communications            │
│ Institutional│ Storing final PDF theses (static archive)│
│ Repositories│                                          │
└─────────────┴──────────────────────────────────────────┘
```

The typical workflow proceeds as follows:
1. Students form groups and propose a project title via Google Sheets.
2. The project coordinator checks the titles for obvious duplicates manually.
3. Once approved, students upload drafts to shared folders.
4. Coding files are pushed to GitHub, while dataset files are often kept on local hard drives.
5. Milestone reviews are conducted in person, with grades logged in separate spreadsheets.

---

## 4. Drawbacks of Existing System

1. **Scattered Information Silos**: Project artifacts are split across Google Drive (documents), GitHub (code), and local storage (datasets), preventing a unified project view.
2. **Lack of Semantic Duplicate Detection**: Existing portals only flag identical titles, failing to catch projects with different titles but identical methodologies (e.g., "Pneumonia Detection using CNN" vs. "Deep Learning Framework for Chest X-Ray Classifications").
3. **Black-Box Group Contributions**: Mentors cannot audit individual student commits or document contributions from the platform, leading to unbalanced grading.
4. **Poor Dataset Preservation**: Datasets are stored without proper metadata, version control, or persistent URLs, making research replication impossible.
5. **No Publication Readiness Assessment**: Students have no tools to check if their draft complies with IEEE margins, references layout, or writing standards before submitting.
6. **No Audit Trail**: Modifications to project scopes, group members, or guides are undocumented, opening avenues for compliance gaps.
7. **Manual Faculty Reviews**: Faculty must download large email attachments, review them locally, and upload feedback files, causing delays.
8. **Communication Breakdown**: Critical instructions shared via WhatsApp or email chains get lost, leaving no traceable history of decisions.
9. **Static Archives**: Institutional repositories (like DSpace) store final projects as static PDFs, with no access to the underlying code, datasets, or run configurations.
10. **Lack of Analytics**: Project coordinators cannot track cohort progress, milestone completion rates, or research output trends in real-time.

---

## 5. Research Gap

Many existing systems focus either on general project management or post-facto publication archiving. A comparative analysis highlights the research gap:

| Feature / Capability | Generic PM Tools (Jira / Trello) | Institutional Archives (DSpace / EPrints) | Proposed ReseArchon Platform |
| :--- | :--- | :--- | :--- |
| **Workflow Management** | Task/Kanban boards only | Post-publication archiving | Structured 10-Milestone Academic Roadmap |
| **Semantic Duplication Check** | None | Simple keyword queries | Sentence-BERT Vector Cosine Similarity Scan |
| **Contribution Auditing** | Story point tracking | None | Git Commit Mapping + Manuscript Contribution Audits |
| **Dataset Versioning** | Lacks support (file limit) | Lacks dynamic updates | Hash-based Dataset Version Control System |
| **Publication Readiness** | None | None | Automated PRI (Formatting/Grammar/References) Analysis |

> [!IMPORTANT]
> **Research Gap Statement:**  
> *Existing systems focus on individual functionalities (e.g., archiving or task tracking) in isolation. The proposed platform fills this gap by integrating the complete research lifecycle—from duplicate detection and dataset version control to publication readiness audits and contribution tracking—into a single collaborative framework.*

---

## 6. Proposed System

**ReseArchon** addresses the fragmented research lifecycle by combining project management with intelligent quality checks.

```
                     ┌──────────────────────────┐
                     │    Next.js UI Frontend   │
                     └─────────────┬────────────┘
                                   │
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    API Gateway / Router (Port 8000)                  │
├──────────────────────────┬───────────────────────────────────────────┤
│ FastAPI AI Service       │ Spring Boot SQLite Controller (Port 8080) │
│ - Semantic Similarity    │ - User Registry & Session Persister       │
│ - Writing Rephraser      │ - Milestones & Submissions Manager        │
│ - Publication Readiness  │ - Activity Auditing & Logs                │
└──────────────────────────┴───────────────────────────────────────────┘
```

### 6.1 Solution Matrix
- ** Centralization**: All code, manuscripts, and datasets are hosted under a single project space.
- **Automated Novelty Audits**: The FastAPI service scans new abstracts against the SQLite database using Sentence-BERT to flag semantic overlap before project registration.
- **Dataset Hosting**: Integrated repository structures track hashes of scientific files, ensuring version-controlled reproducibility.
- **Academic Milestone Engine**: A 10-milestone roadmap guides students from proposal to publication, keeping guides and coordinators aligned.

---

## 7. Novel Contribution

### 7.1 Duplicate Proposal Detection Framework
Utilizes a deep learning bi-encoder architecture (**Sentence-BERT**) to map project abstracts into a 768-dimensional vector space. Novelty is calculated using Cosine Similarity against all pre-existing project vectors:

$$\text{Similarity}(A, B) = \frac{\mathbf{A} \cdot \mathbf{B}}{\|\mathbf{A}\| \|\mathbf{B}\|}$$

Proposals exceeding a threshold similarity (e.g., $\ge 0.75$) are automatically flagged for review.

### 7.2 Publication Readiness Index (PRI)
Estimates draft suitability for IEEE submission by analyzing:
1. **Formatting Compliance**: Margin checks, font sizing, and double-column constraints.
2. **Reference Integrity**: Verifies citation mapping using regex checks for IEEE style (e.g., `[1]`, `[2]`).
3. **Grammar & Tone Quality**: Flags informal phrasing and passive voice.

### 7.3 Git-Based Contribution Audit System
Parses repository commit logs and maps contributions to individual team members. It tracks code lines added, deleted, and file modifications to generate a contribution index:

$$C_i = w_1 \cdot \text{Commits}_i + w_2 \cdot \text{Lines Added}_i + w_3 \cdot \text{Manuscript Pages}_i$$

This ensures fair grading based on verifiable, performance-based metrics.

---

## 8. Objectives

### 8.1 General Objective
To design, implement, and validate an intelligent, unified collaborative research lifecycle management platform that improves academic integrity, publication quality, and resource reuse.

### 8.2 Specific Objectives
1. Build a responsive, multi-role (Student, Guide, Coordinator, Admin) web portal.
2. Implement a secure JWT authentication system with encrypted SQLite persistence.
3. Develop an NLP proposal similarity checker using Sentence-BERT embeddings.
4. Establish a Git-based code and document contribution tracking parser.
5. Create a version-controlled dataset repository system.
6. Design an automated checker to evaluate draft readiness for IEEE formatting.
7. Build a collaborative project workspace featuring discussion feeds.
8. Create an administrative audit trail to log all system actions.
9. Deliver real-time analytics dashboards for cohort tracking.
10. Integrate real-time notification alerts for deadlines and milestones.

---

## 9. Scope

### 9.1 Current Scope
- Academic research lifecycle management within a single university department.
- Core NLP analysis for similarity checks and writing improvements.
- Dataset metadata registration and version tracking.

### 9.2 Future Scope
- **Federated Institutional Search**: Extending similarity searches across multiple partner universities.
- **LLM-Powered Literature Synthesis**: Generating automated literature review drafts from connected reference archives.
- **Blockchain IP Registry**: Logging research proposals on a ledger to secure patent priority timestamps.

### 9.3 Academic Scope
- Standardizing final year capstone project processes.
- Building a reusable repository of academic code and datasets.

### 9.4 Industrial Scope
- Adapting the system for corporate R&D divisions to track internal projects, patents, and technical document reviews.

---

## 10. System Modules

### 10.1 Student Module
Allows students to register project groups (strictly limited to 3 members), submit project proposals, upload datasets, and update milestone deliverables.

### 10.2 Faculty Module
Provides guides with a dashboard of assigned groups, enabling them to evaluate drafts, update milestone statuses, and audit individual student contributions.

### 10.3 Admin Module
Enables administrators to manage accounts, toggle user statuses (Active/Disabled), and inspect system audit logs.

### 10.4 Proposal & Duplication Module
Handles abstract submissions, runs NLP semantic similarity checks, and generates novelty reports.

### 10.5 Dataset Repository Module
Manages datasets with metadata descriptors, file sizes, version numbers, and hash verifications.

```
[Upload Dataset File] -> [Generate MD5/SHA256 Hash] -> [Save Version v1.0.0 to Database]
```

### 10.6 Publication & Writing Module
Houses the IEEE styling checker, writing tone improver, and citation validation tools.

---

## 11. System Architecture

ReseArchon follows a modern 3-Tier Architecture designed for reliability, modularity, and security:

```
┌────────────────────────────────────────────────────────────────┐
│                        Presentation Layer                      │
│                (Next.js React Client Application)              │
└───────────────────────────────┬────────────────────────────────┘
                                │
                                │ HTTP REST Requests / JWT Bearer
                                ▼
┌────────────────────────────────────────────────────────────────┐
│                          Business Layer                        │
│                                                                │
│  ┌──────────────────────────────┐  ┌────────────────────────┐  │
│  │ FastAPI Services Router      │  │ Spring Boot Controller │  │
│  │ (Port 8000)                  │  │ (Port 8080)            │  │
│  │ - NLP Engines                │  │ - Auth Filters         │  │
│  │ - Similarity Checks          │  │ - Milestone Workflows  │  │
│  └──────────────────────────────┘  └────────────────────────┘  │
└───────────────────────────────┬────────────────────────────────┘
                                │
                                │ SQLite Parameterized Queries
                                ▼
┌────────────────────────────────────────────────────────────────┐
│                        Persistence Layer                       │
│                   (SQLite Database: researchon.db)             │
└────────────────────────────────────────────────────────────────┘
```

### 11.1 Communication Flows
1. **User Request**: The Next.js frontend sends a request containing a JWT token in the `Authorization: Bearer` header.
2. **Auth Verification**: The Spring Boot Controller validates the signature of the token and checks the user's role.
3. **NLP Processing**: The FastAPI server handles similarity scans and text formatting audits, returning scores to the client.
4. **Data Updates**: The SQLite database engine writes the transaction, and the activity logger registers the action in the audit logs.

---

## 12. Research Methodology

```
[Problem Discovery] ──> [Literature Review] ──> [Gap Analysis] ──> [System Design]
        │                                                                │
        ▼                                                                ▼
[Evaluation & UI Tests] <── [Integration Checks] <── [Development] <── [Database Seed]
```

1. **Problem Identification**: Analyzing the challenges in university research tracking.
2. **Literature Survey**: Reviewing academic lifecycle management research and NLP duplicate detection techniques.
3. **System Design**: Defining schemas and API routes.
4. **Development**: Implementing frontend views, FastAPI backend, and SQLite persistence.
5. **Testing**: Running unit tests and validating mock API responses.
6. **Evaluation**: Measuring accuracy metrics for similarity checks and compliance checks.
7. **Deployment**: Setting up local servers and validating cross-origin sharing rules.

---

## 13. Expected Outcomes

- **Zero Project Redundancy**: 100% of newly proposed projects are scanned to ensure no overlapping methodologies are approved.
- **Improved Publication Rates**: Aiming for a 30% increase in IEEE-ready student drafts.
- **Accurate Grading**: Guides can evaluate contributions objectively using code commit data.
- **Administrative Efficiency**: Reduces milestone coordination overhead by 95%.
- **High User Satisfaction**: Achieved through a responsive, modern interface.

---

## 14. Advantages

1. **Unified Platform**: Consolidates code, drafts, datasets, and milestone reviews in one place.
2. **Active Duplication Scans**: Identifies overlapping projects early, before registration.
3. **Fair Contribution Tracking**: Visualizes individual member commits for objective grading.
4. **IEEE Template Compliance**: Checks drafts against formatting guidelines automatically.
5. **Version-Controlled Datasets**: Preserves data files with version histories and hash verifications.
6. **Detailed Audit Trails**: Logs all modifications to projects and milestones for security.
7. **Responsive UI**: Glassmorphic dashboard built using Next.js.
8. **Faster Review Cycles**: Guides can provide inline feedback and approve milestones instantly.
9. **Centralized Academic Archive**: Preserves research artifacts for future student cohorts.
10. **Role-Based Security**: Restricts actions based on roles (Student, Guide, Coordinator, Admin).
11. **JWT Session Management**: Secure authentication with HttpOnly cookies.
12. **Parameterized Database Security**: Protects against SQL injection attacks.
13. **Local Database Autonomy**: Lightweight SQLite database requires zero database server setup.
14. **Custom AI Writing Helpers**: Suggests tone and grammatical fixes for manuscripts.
15. **Collaborative Discussions**: Built-in team comments thread on project dashboards.

---

## 15. Limitations

- **Dataset Size Limits**: SQLite stores metadata and file references, but hosting massive raw dataset files (e.g., >1GB) requires external cloud integration.
- **Local Model Constraints**: Running advanced NLP models (like BERT) locally depends on CPU/GPU hardware resources.
- **User Adoption Curve**: Requires guides and coordinators to transition away from legacy spreadsheet-based workflows.

---

## 16. Future Enhancements

- **Federated Search Nodes**: Connecting platforms across universities to search external research archives.
- **Automated Literature Surveys**: Using RAG (Retrieval-Augmented Generation) to compile literature reviews from uploaded reference libraries.
- **IP Registry Integration**: Registering projects on-chain for priority timestamps.

---

## 17. Existing System vs. Proposed System

| Parameter | Existing System | Proposed ReseArchon System |
| :--- | :--- | :--- |
| **Centralization** | Fragmented (Drive, GitHub, Email, WhatsApp) | Single unified collaborative workspace |
| **Duplication Audit** | Manual title checks (often missed) | Vector-based Sentence-BERT similarity scans |
| **Milestones Workflow** | Ad-hoc emails and paper sheets | 10-Milestone structured progression engine |
| **Dataset Hosting** | Local hard drives or unversioned drives | Hash-verified Dataset Version Control repository |
| **Contribution Tracking** | Peer reviews (highly subjective) | Git Commit parser mapping work to individuals |
| **Compliance Audits** | Manual formatting checks by guides | Automated publication readiness checking tool |
| **Audit Trails** | No system logs | Database-level administrative activity logging |
| **Grading** | Flat group grading | Contribution-weighted grading |
| **Archival Integrity** | Static PDF files stored post-facto | Reusable project code, files, and dataset states |

---

## 18. Research Contribution (IEEE Style)

```
ReseArchon addresses the institutional reproducibility crisis and semantic project drift by unifying project tracking into a single, collaborative framework. The platform's contribution lies in the integration of Sentence-BERT semantic models for duplicate proposal detection and Git contribution mapping. By automating quality checks and contribution auditing, ReseArchon provides an active, data-driven environment that ensures research integrity, academic transparency, and reproducibility in higher education.
```

---
**Approved for Review By:**  
*Project Coordinator, Department of Computer Science & Engineering*  
*Head of Department (HOD), Department of Computer Science & Engineering*  
