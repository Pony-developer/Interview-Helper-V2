/**
 * The tables of the simulated Dataverse environment: a small, faithful subset of the real ones
 * (logical names, choice values and status reasons match Dynamics 365).
 */
export type ColumnType = "id" | "text" | "memo" | "int" | "decimal" | "money" | "bool" | "datetime" | "choice" | "lookup" | "state" | "status";
export type RequiredLevel = "none" | "recommended" | "required";
export type Option = { value: number; label: string; /** Status reasons: the state they belong to. */ state?: number };

export type Column = {
  name: string;
  label: string;
  type: ColumnType;
  required?: RequiredLevel;
  /** Lookups: the tables they may point at. */
  targets?: string[];
  options?: Option[];
  /** Set by the platform; forms and API calls can't change it. */
  readonly?: boolean;
  custom?: boolean;
};

export type Section = { name: string; label: string; columns: string[] };
export type Tab = { name: string; label: string; sections: Section[] };
export type ViewFilter = { column: string; op: string; value?: string };
export type ViewDef = { name: string; columns: string[]; filters: ViewFilter[]; order?: { column: string; desc?: boolean } };

export type Table = {
  name: string;
  /** Entity set name: the plural the Web API uses. */
  set: string;
  label: string;
  plural: string;
  id: string;
  primary: string;
  ownership: "user" | "organization";
  custom?: boolean;
  /** Platform tables (users, teams…): readable by everyone, no privilege checks. */
  system?: boolean;
  columns: Record<string, Column>;
  tabs: Tab[];
  views: ViewDef[];
};

export type CascadeDelete = "cascade" | "remove-link" | "restrict";
export type Relationship = { name: string; parent: string; child: string; column: string; onDelete: CascadeDelete };

const col = (name: string, label: string, type: ColumnType, extra: Partial<Column> = {}): Column => ({ name, label, type, ...extra });
const opts = (...pairs: [number, string][]): Option[] => pairs.map(([value, label]) => ({ value, label }));
const status = (...rows: [number, string, number][]): Option[] => rows.map(([value, label, state]) => ({ value, label, state }));

const byName = (cols: Column[]) => Object.fromEntries(cols.map((c) => [c.name, c]));

/** Columns every business table has. */
function common(states: Option[], statuses: Option[], ownership: Table["ownership"] = "user"): Column[] {
  return [
    col("statecode", "Status", "state", { options: states }),
    col("statuscode", "Status Reason", "status", { options: statuses }),
    ...(ownership === "user"
      ? [
          col("ownerid", "Owner", "lookup", { targets: ["systemuser", "team"], required: "required" }),
          col("owningbusinessunit", "Owning Business Unit", "lookup", { targets: ["businessunit"], readonly: true }),
        ]
      : []),
    col("createdon", "Created On", "datetime", { readonly: true }),
    col("createdby", "Created By", "lookup", { targets: ["systemuser"], readonly: true }),
    col("modifiedon", "Modified On", "datetime", { readonly: true }),
    col("modifiedby", "Modified By", "lookup", { targets: ["systemuser"], readonly: true }),
  ];
}

const ACTIVE = opts([0, "Active"], [1, "Inactive"]);
const ACTIVE_REASONS = status([1, "Active", 0], [2, "Inactive", 1]);
const RATING = opts([1, "Hot"], [2, "Warm"], [3, "Cold"]);
const PRIORITY = opts([1, "High"], [2, "Normal"], [3, "Low"]);
export const INDUSTRIES = opts([1, "Accounting"], [2, "Agriculture"], [7, "Consulting"], [16, "Financial"], [20, "Healthcare"], [30, "Retail"], [35, "Technology"]);

export function baseTables(): Table[] {
  const table = (t: Omit<Table, "columns"> & { columns: Column[] }): Table => ({
    ...t,
    columns: byName([col(t.id, t.label, "id", { readonly: true }), ...t.columns]),
  });
  const activeView = (plural: string, columns: string[], order?: ViewDef["order"]): ViewDef => ({
    name: `Active ${plural}`,
    columns,
    filters: [{ column: "statecode", op: "eq", value: "0" }],
    order,
  });

  return [
    table({
      name: "account", set: "accounts", label: "Account", plural: "Accounts", id: "accountid", primary: "name", ownership: "user",
      columns: [
        col("name", "Account Name", "text", { required: "required" }),
        col("accountnumber", "Account Number", "text"),
        col("telephone1", "Main Phone", "text", { required: "recommended" }),
        col("emailaddress1", "Email", "text"),
        col("websiteurl", "Website", "text"),
        col("address1_city", "City", "text"),
        col("industrycode", "Industry", "choice", { options: INDUSTRIES }),
        col("customertypecode", "Relationship Type", "choice", { options: opts([3, "Customer"], [8, "Prospect"], [10, "Supplier"], [12, "Other"]) }),
        col("revenue", "Annual Revenue", "money"),
        col("numberofemployees", "Number of Employees", "int"),
        col("creditlimit", "Credit Limit", "money"),
        col("creditonhold", "Credit Hold", "bool"),
        col("description", "Description", "memo"),
        col("primarycontactid", "Primary Contact", "lookup", { targets: ["contact"] }),
        col("parentaccountid", "Parent Account", "lookup", { targets: ["account"] }),
        ...common(ACTIVE, ACTIVE_REASONS),
      ],
      tabs: [
        {
          name: "SUMMARY_TAB", label: "Summary",
          sections: [
            { name: "ACCOUNT_INFORMATION", label: "Account information", columns: ["name", "accountnumber", "telephone1", "emailaddress1", "websiteurl", "address1_city", "primarycontactid", "parentaccountid"] },
            { name: "COMPANY_PROFILE", label: "Company profile", columns: ["customertypecode", "industrycode", "revenue", "numberofemployees", "description"] },
          ],
        },
        { name: "BILLING_TAB", label: "Billing", sections: [{ name: "CREDIT", label: "Credit", columns: ["creditlimit", "creditonhold"] }] },
        { name: "ADMIN_TAB", label: "Administration", sections: [{ name: "ADMIN", label: "Administration", columns: ["ownerid", "statuscode", "createdon", "modifiedon"] }] },
      ],
      views: [
        activeView("Accounts", ["name", "address1_city", "telephone1", "primarycontactid", "ownerid"], { column: "name" }),
        { name: "My Active Accounts", columns: ["name", "address1_city", "telephone1"], filters: [{ column: "statecode", op: "eq", value: "0" }, { column: "ownerid", op: "eq-userid" }], order: { column: "name" } },
        { name: "Inactive Accounts", columns: ["name", "address1_city", "statuscode"], filters: [{ column: "statecode", op: "eq", value: "1" }], order: { column: "name" } },
      ],
    }),
    table({
      name: "contact", set: "contacts", label: "Contact", plural: "Contacts", id: "contactid", primary: "fullname", ownership: "user",
      columns: [
        col("firstname", "First Name", "text"),
        col("lastname", "Last Name", "text", { required: "required" }),
        col("fullname", "Full Name", "text", { readonly: true }),
        col("jobtitle", "Job Title", "text"),
        col("emailaddress1", "Email", "text"),
        col("mobilephone", "Mobile Phone", "text"),
        col("address1_city", "City", "text"),
        col("birthdate", "Birthday", "datetime"),
        col("donotemail", "Do not allow Emails", "bool"),
        col("preferredcontactmethodcode", "Preferred Method of Contact", "choice", { options: opts([1, "Any"], [2, "Email"], [3, "Phone"]) }),
        col("parentcustomerid", "Company Name", "lookup", { targets: ["account"] }),
        col("description", "Description", "memo"),
        ...common(ACTIVE, ACTIVE_REASONS),
      ],
      tabs: [
        {
          name: "SUMMARY_TAB", label: "Summary",
          sections: [
            { name: "CONTACT_INFORMATION", label: "Contact information", columns: ["firstname", "lastname", "jobtitle", "parentcustomerid", "emailaddress1", "mobilephone", "address1_city"] },
            { name: "PERSONAL", label: "Personal and preferences", columns: ["birthdate", "preferredcontactmethodcode", "donotemail", "description"] },
          ],
        },
        { name: "ADMIN_TAB", label: "Administration", sections: [{ name: "ADMIN", label: "Administration", columns: ["ownerid", "statuscode", "createdon", "modifiedon"] }] },
      ],
      views: [
        activeView("Contacts", ["fullname", "jobtitle", "parentcustomerid", "emailaddress1", "mobilephone"], { column: "fullname" }),
        { name: "Inactive Contacts", columns: ["fullname", "parentcustomerid", "statuscode"], filters: [{ column: "statecode", op: "eq", value: "1" }], order: { column: "fullname" } },
      ],
    }),
    table({
      name: "lead", set: "leads", label: "Lead", plural: "Leads", id: "leadid", primary: "fullname", ownership: "user",
      columns: [
        col("subject", "Topic", "text", { required: "required" }),
        col("firstname", "First Name", "text"),
        col("lastname", "Last Name", "text", { required: "required" }),
        col("fullname", "Name", "text", { readonly: true }),
        col("companyname", "Company Name", "text"),
        col("jobtitle", "Job Title", "text"),
        col("emailaddress1", "Email", "text"),
        col("telephone1", "Business Phone", "text"),
        col("leadsourcecode", "Lead Source", "choice", { options: opts([1, "Advertisement"], [3, "Partner"], [7, "Trade Show"], [8, "Web"], [9, "Word of Mouth"]) }),
        col("leadqualitycode", "Rating", "choice", { options: RATING }),
        col("estimatedamount", "Est. Value", "money"),
        col("numberofemployees", "No. of Employees", "int"),
        col("description", "Description", "memo"),
        ...common(
          opts([0, "Open"], [1, "Qualified"], [2, "Disqualified"]),
          status([1, "New", 0], [2, "Contacted", 0], [3, "Qualified", 1], [4, "Lost", 2], [5, "Cannot Contact", 2], [6, "No Longer Interested", 2], [7, "Canceled", 2]),
        ),
      ],
      tabs: [
        {
          name: "SUMMARY_TAB", label: "Summary",
          sections: [
            { name: "LEAD_INFORMATION", label: "Contact", columns: ["subject", "firstname", "lastname", "jobtitle", "emailaddress1", "telephone1"] },
            { name: "COMPANY", label: "Company", columns: ["companyname", "numberofemployees", "leadsourcecode", "leadqualitycode", "estimatedamount", "description"] },
          ],
        },
        { name: "ADMIN_TAB", label: "Administration", sections: [{ name: "ADMIN", label: "Administration", columns: ["ownerid", "statuscode", "createdon", "modifiedon"] }] },
      ],
      views: [
        { name: "Open Leads", columns: ["fullname", "subject", "companyname", "leadqualitycode", "statuscode", "createdon"], filters: [{ column: "statecode", op: "eq", value: "0" }], order: { column: "fullname" } },
        { name: "Closed Leads", columns: ["fullname", "subject", "statuscode"], filters: [{ column: "statecode", op: "ne", value: "0" }], order: { column: "fullname" } },
      ],
    }),
    table({
      name: "opportunity", set: "opportunities", label: "Opportunity", plural: "Opportunities", id: "opportunityid", primary: "name", ownership: "user",
      columns: [
        col("name", "Topic", "text", { required: "required" }),
        col("parentaccountid", "Account", "lookup", { targets: ["account"] }),
        col("parentcontactid", "Contact", "lookup", { targets: ["contact"] }),
        col("originatingleadid", "Originating Lead", "lookup", { targets: ["lead"], readonly: true }),
        col("estimatedvalue", "Est. Revenue", "money"),
        col("actualvalue", "Actual Revenue", "money"),
        col("estimatedclosedate", "Est. Close Date", "datetime"),
        col("actualclosedate", "Actual Close Date", "datetime"),
        col("closeprobability", "Probability", "int"),
        col("opportunityratingcode", "Rating", "choice", { options: RATING }),
        col("stepname", "Pipeline Phase", "text"),
        col("description", "Description", "memo"),
        ...common(
          opts([0, "Open"], [1, "Won"], [2, "Lost"]),
          status([1, "In Progress", 0], [2, "On Hold", 0], [3, "Won", 1], [4, "Canceled", 2], [5, "Out-Sold", 2]),
        ),
      ],
      tabs: [
        {
          name: "SUMMARY_TAB", label: "Summary",
          sections: [
            { name: "OPPORTUNITY_INFORMATION", label: "Opportunity information", columns: ["name", "parentaccountid", "parentcontactid", "originatingleadid", "description"] },
            { name: "SALES", label: "Sales", columns: ["estimatedvalue", "estimatedclosedate", "closeprobability", "opportunityratingcode", "stepname"] },
            { name: "OUTCOME", label: "Outcome", columns: ["actualvalue", "actualclosedate"] },
          ],
        },
        { name: "ADMIN_TAB", label: "Administration", sections: [{ name: "ADMIN", label: "Administration", columns: ["ownerid", "statuscode", "createdon", "modifiedon"] }] },
      ],
      views: [
        { name: "Open Opportunities", columns: ["name", "parentaccountid", "estimatedvalue", "estimatedclosedate", "opportunityratingcode", "ownerid"], filters: [{ column: "statecode", op: "eq", value: "0" }], order: { column: "estimatedvalue", desc: true } },
        { name: "Won Opportunities", columns: ["name", "parentaccountid", "actualvalue", "actualclosedate"], filters: [{ column: "statecode", op: "eq", value: "1" }], order: { column: "name" } },
        { name: "Lost Opportunities", columns: ["name", "parentaccountid", "statuscode"], filters: [{ column: "statecode", op: "eq", value: "2" }], order: { column: "name" } },
      ],
    }),
    table({
      name: "incident", set: "incidents", label: "Case", plural: "Cases", id: "incidentid", primary: "title", ownership: "user",
      columns: [
        col("title", "Case Title", "text", { required: "required" }),
        col("ticketnumber", "Case Number", "text", { readonly: true }),
        col("customerid", "Customer", "lookup", { targets: ["account", "contact"], required: "required" }),
        col("prioritycode", "Priority", "choice", { options: PRIORITY }),
        col("caseorigincode", "Origin", "choice", { options: opts([1, "Phone"], [2, "Email"], [3, "Web"]) }),
        col("casetypecode", "Case Type", "choice", { options: opts([1, "Question"], [2, "Problem"], [3, "Request"]) }),
        col("followupby", "Follow Up By", "datetime"),
        col("escalated", "Is Escalated", "bool"),
        col("resolution", "Resolution", "text", { readonly: true }),
        col("description", "Description", "memo"),
        ...common(
          opts([0, "Active"], [1, "Resolved"], [2, "Canceled"]),
          status([1, "In Progress", 0], [2, "On Hold", 0], [3, "Waiting for Details", 0], [4, "Researching", 0], [5, "Problem Solved", 1], [1000, "Information Provided", 1], [6, "Canceled", 2]),
        ),
      ],
      tabs: [
        {
          name: "SUMMARY_TAB", label: "Summary",
          sections: [
            { name: "CASE_DETAILS", label: "Case details", columns: ["title", "ticketnumber", "customerid", "casetypecode", "caseorigincode", "description"] },
            { name: "HANDLING", label: "Handling", columns: ["prioritycode", "escalated", "followupby", "resolution"] },
          ],
        },
        { name: "ADMIN_TAB", label: "Administration", sections: [{ name: "ADMIN", label: "Administration", columns: ["ownerid", "statuscode", "createdon", "modifiedon"] }] },
      ],
      views: [
        activeView("Cases", ["title", "ticketnumber", "customerid", "prioritycode", "statuscode", "ownerid"], { column: "ticketnumber" }),
        { name: "Resolved Cases", columns: ["title", "ticketnumber", "customerid", "statuscode", "resolution"], filters: [{ column: "statecode", op: "eq", value: "1" }], order: { column: "ticketnumber" } },
      ],
    }),
    table({
      name: "task", set: "tasks", label: "Task", plural: "Tasks", id: "activityid", primary: "subject", ownership: "user",
      columns: [
        col("subject", "Subject", "text", { required: "required" }),
        col("regardingobjectid", "Regarding", "lookup", { targets: ["account", "contact", "lead", "opportunity", "incident"] }),
        col("scheduledend", "Due Date", "datetime"),
        col("prioritycode", "Priority", "choice", { options: opts([0, "Low"], [1, "Normal"], [2, "High"]) }),
        col("description", "Description", "memo"),
        ...common(
          opts([0, "Open"], [1, "Completed"], [2, "Canceled"]),
          status([2, "Not Started", 0], [3, "In Progress", 0], [4, "Waiting on someone else", 0], [5, "Completed", 1], [6, "Canceled", 2], [7, "Deferred", 0]),
        ),
      ],
      tabs: [
        { name: "TASK_TAB", label: "Task", sections: [{ name: "TASK", label: "Task", columns: ["subject", "regardingobjectid", "scheduledend", "prioritycode", "description"] }] },
        { name: "ADMIN_TAB", label: "Administration", sections: [{ name: "ADMIN", label: "Administration", columns: ["ownerid", "statuscode", "createdon", "modifiedon"] }] },
      ],
      views: [
        { name: "Open Tasks", columns: ["subject", "regardingobjectid", "scheduledend", "prioritycode", "ownerid"], filters: [{ column: "statecode", op: "eq", value: "0" }], order: { column: "scheduledend" } },
        { name: "Completed Tasks", columns: ["subject", "regardingobjectid", "statuscode"], filters: [{ column: "statecode", op: "eq", value: "1" }], order: { column: "subject" } },
      ],
    }),
    table({
      name: "systemuser", set: "systemusers", label: "User", plural: "Users", id: "systemuserid", primary: "fullname", ownership: "organization", system: true,
      columns: [
        col("fullname", "Full Name", "text", { readonly: true }),
        col("domainname", "User Name", "text", { readonly: true }),
        col("jobtitle", "Title", "text", { readonly: true }),
        col("businessunitid", "Business Unit", "lookup", { targets: ["businessunit"], readonly: true }),
      ],
      tabs: [{ name: "USER_TAB", label: "Summary", sections: [{ name: "USER", label: "Account information", columns: ["fullname", "domainname", "jobtitle", "businessunitid"] }] }],
      views: [{ name: "Enabled Users", columns: ["fullname", "jobtitle", "businessunitid", "domainname"], filters: [], order: { column: "fullname" } }],
    }),
    table({
      name: "businessunit", set: "businessunits", label: "Business Unit", plural: "Business Units", id: "businessunitid", primary: "name", ownership: "organization", system: true,
      columns: [col("name", "Name", "text", { readonly: true }), col("parentbusinessunitid", "Parent Business", "lookup", { targets: ["businessunit"], readonly: true })],
      tabs: [{ name: "BU_TAB", label: "Summary", sections: [{ name: "BU", label: "Business unit", columns: ["name", "parentbusinessunitid"] }] }],
      views: [{ name: "Active Business Units", columns: ["name", "parentbusinessunitid"], filters: [], order: { column: "name" } }],
    }),
    table({
      name: "team", set: "teams", label: "Team", plural: "Teams", id: "teamid", primary: "name", ownership: "organization", system: true,
      columns: [col("name", "Team Name", "text", { readonly: true }), col("businessunitid", "Business Unit", "lookup", { targets: ["businessunit"], readonly: true })],
      tabs: [{ name: "TEAM_TAB", label: "Summary", sections: [{ name: "TEAM", label: "Team", columns: ["name", "businessunitid"] }] }],
      views: [{ name: "All Teams", columns: ["name", "businessunitid"], filters: [], order: { column: "name" } }],
    }),
  ];
}

/** 1:N relationships and what deleting the parent does to the children. */
export function baseRelationships(): Relationship[] {
  return [
    { name: "contact_customer_accounts", parent: "account", child: "contact", column: "parentcustomerid", onDelete: "cascade" },
    { name: "account_primary_contact", parent: "contact", child: "account", column: "primarycontactid", onDelete: "remove-link" },
    { name: "account_parent_account", parent: "account", child: "account", column: "parentaccountid", onDelete: "remove-link" },
    { name: "opportunity_parent_account", parent: "account", child: "opportunity", column: "parentaccountid", onDelete: "cascade" },
    { name: "opportunity_parent_contact", parent: "contact", child: "opportunity", column: "parentcontactid", onDelete: "remove-link" },
    { name: "opportunity_originating_lead", parent: "lead", child: "opportunity", column: "originatingleadid", onDelete: "remove-link" },
    { name: "incident_customer_accounts", parent: "account", child: "incident", column: "customerid", onDelete: "cascade" },
    { name: "incident_customer_contacts", parent: "contact", child: "incident", column: "customerid", onDelete: "cascade" },
    { name: "Account_Tasks", parent: "account", child: "task", column: "regardingobjectid", onDelete: "cascade" },
    { name: "Contact_Tasks", parent: "contact", child: "task", column: "regardingobjectid", onDelete: "cascade" },
    { name: "Lead_Tasks", parent: "lead", child: "task", column: "regardingobjectid", onDelete: "cascade" },
    { name: "Opportunity_Tasks", parent: "opportunity", child: "task", column: "regardingobjectid", onDelete: "cascade" },
    { name: "Incident_Tasks", parent: "incident", child: "task", column: "regardingobjectid", onDelete: "cascade" },
  ];
}

/** Record ids look like GUIDs but start with a prefix that tells the table. */
export const ID_PREFIX: Record<string, string> = {
  account: "acc00000",
  contact: "c0a00000",
  lead: "1ead0000",
  opportunity: "0bb00000",
  incident: "ca5e0000",
  task: "7a5c0000",
  systemuser: "5e200000",
  businessunit: "b0000000",
  team: "7ea00000",
};
