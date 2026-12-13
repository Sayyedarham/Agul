# APEX — Role Information Matrix

| Role | Scope | Primary Question | Restricted Information |
|---|---|---|---|
| **Computer Administrator** (`/computer/*`) | 1 assigned workstation | "What is happening with my computer, and what should I do about it?" | Other workstations, lab/dept/org analytics, AMC approvals |
| **Lab Guardian** (`/lab/*`) | Assigned laboratories | "Are my laboratories operational, secure, and properly maintained?" | Unrelated labs, org-wide admin/audit logs |
| **Department HOD** (`/department/*`) | Assigned department | "Is my department's computing infrastructure healthy, secure, and operating efficiently?" | Other departments, AMC approval actions (by default) |
| **Central IT Director** (`/it/*`) | Entire organization | "How is the organization's entire IT infrastructure performing, and where should we intervene?" | Respects explicit AMC approval separation |
| **Field Technician** (`/technician/*`) | Assigned repair jobs | "What work is assigned to me, what is wrong with the device, and what must I do next?" | Unrelated workstations, fleet analytics, AMC approvals |
