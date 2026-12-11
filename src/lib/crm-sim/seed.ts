/** The starting data of the simulated environment: business units, users, roles and sample records. */
import { Org, PRIVILEGES, type Depth, type Privilege, type Rec, type Ref, type Role } from "./org";

/** The same depth for every privilege, with exceptions. */
const privileges = (all: Depth, extra: Partial<Record<Privilege, Depth>> = {}): Partial<Record<Privilege, Depth>> => ({
  ...Object.fromEntries(PRIVILEGES.map((p) => [p, all])),
  ...extra,
});

const roles = (): Role[] => [
  { name: "System Administrator", admin: true, privileges: {} },
  {
    name: "Salesperson",
    privileges: {
      account: privileges("user", { read: "bu", append: "bu", appendto: "bu", delete: "none" }),
      contact: privileges("user", { read: "bu", append: "bu", appendto: "bu", delete: "none" }),
      lead: privileges("user", { read: "bu", delete: "none" }),
      opportunity: privileges("user", { read: "bu", delete: "none" }),
      incident: { read: "bu" },
      task: privileges("user"),
    },
  },
  {
    name: "Sales Manager",
    privileges: {
      account: privileges("deep"),
      contact: privileges("deep"),
      lead: privileges("deep"),
      opportunity: privileges("deep"),
      incident: { read: "deep" },
      task: privileges("deep"),
    },
  },
  {
    name: "Customer Service Representative",
    privileges: {
      account: { read: "org", append: "org", appendto: "org" },
      contact: { read: "org", create: "user", write: "org", append: "org", appendto: "org" },
      incident: privileges("bu", { read: "org", delete: "none" }),
      task: privileges("user"),
    },
  },
];

const BUSINESS_UNITS: [string, string | null][] = [
  ["Assay CRM", null],
  ["Sales", "Assay CRM"],
  ["Sales Kyiv", "Sales"],
  ["Sales Lviv", "Sales"],
  ["Service", "Assay CRM"],
];

const USERS: [name: string, title: string, unit: string, role: string][] = [
  ["Nina Savchuk", "System administrator", "Assay CRM", "System Administrator"],
  ["Viktor Hrytsenko", "Sales manager", "Sales", "Sales Manager"],
  ["Roman Petrenko", "Salesperson", "Sales Kyiv", "Salesperson"],
  ["Kateryna Moroz", "Salesperson", "Sales Lviv", "Salesperson"],
  ["Yulia Danylenko", "Support agent", "Service", "Customer Service Representative"],
];

const TEAMS: [name: string, unit: string, members: string[]][] = [
  ["Key Accounts", "Sales", ["Viktor Hrytsenko", "Roman Petrenko"]],
  ["Service Desk", "Service", ["Yulia Danylenko"]],
];

type Row = { fields: Rec; refs?: Record<string, [table: string, name: string]>; owner: string };

const ROMAN = "Roman Petrenko";
const KATERYNA = "Kateryna Moroz";
const VIKTOR = "Viktor Hrytsenko";
const YULIA = "Yulia Danylenko";

const ACCOUNTS: Row[] = [
  { fields: { name: "Contoso", accountnumber: "ACC-001", telephone1: "+380 44 111 1111", emailaddress1: "info@contoso.example", address1_city: "Kyiv", industrycode: 35, customertypecode: 3, revenue: 12_000_000, numberofemployees: 500, creditlimit: 50_000 }, refs: { primarycontactid: ["contact", "Olena Koval"] }, owner: ROMAN },
  { fields: { name: "Fabrikam", accountnumber: "ACC-002", telephone1: "+380 32 222 2222", emailaddress1: "hello@fabrikam.example", address1_city: "Lviv", industrycode: 30, customertypecode: 3, revenue: 3_500_000, numberofemployees: 120, creditlimit: 20_000 }, refs: { primarycontactid: ["contact", "Maksym Kravets"] }, owner: KATERYNA },
  { fields: { name: "Northwind Traders", accountnumber: "ACC-003", address1_city: "Kyiv", industrycode: 30, customertypecode: 10, revenue: 900_000, numberofemployees: 80, statecode: 1, statuscode: 2 }, owner: VIKTOR },
  { fields: { name: "Adventure Works", accountnumber: "ACC-004", telephone1: "+380 48 444 4444", address1_city: "Odesa", industrycode: 30, customertypecode: 8, revenue: 1_200_000, numberofemployees: 45 }, owner: KATERYNA },
  { fields: { name: "Litware", accountnumber: "ACC-005", emailaddress1: "office@litware.example", address1_city: "Kyiv", industrycode: 35, customertypecode: 8 }, refs: { primarycontactid: ["contact", "Daria Lysenko"] }, owner: ROMAN },
  { fields: { name: "Alpine Ski House", accountnumber: "ACC-006", telephone1: "+380 32 666 6666", address1_city: "Lviv", industrycode: 7, customertypecode: 3, revenue: 400_000, numberofemployees: 30, creditonhold: true, creditlimit: 5_000 }, owner: VIKTOR },
];

const CONTACTS: Row[] = [
  { fields: { firstname: "Olena", lastname: "Koval", jobtitle: "Sales Manager", emailaddress1: "olena@contoso.example", mobilephone: "+380 50 100 0001", address1_city: "Kyiv" }, refs: { parentcustomerid: ["account", "Contoso"] }, owner: ROMAN },
  { fields: { firstname: "Taras", lastname: "Melnyk", jobtitle: "Developer", emailaddress1: "taras@contoso.example", address1_city: "Kyiv" }, refs: { parentcustomerid: ["account", "Contoso"] }, owner: ROMAN },
  { fields: { firstname: "Iryna", lastname: "Bondar", jobtitle: "Analyst", address1_city: "Kyiv", statecode: 1, statuscode: 2 }, refs: { parentcustomerid: ["account", "Contoso"] }, owner: ROMAN },
  { fields: { firstname: "Maksym", lastname: "Kravets", jobtitle: "Sales Director", emailaddress1: "maksym@fabrikam.example", address1_city: "Lviv" }, refs: { parentcustomerid: ["account", "Fabrikam"] }, owner: KATERYNA },
  { fields: { firstname: "Sofia", lastname: "Tkachenko", jobtitle: "Accountant", address1_city: "Lviv" }, refs: { parentcustomerid: ["account", "Fabrikam"] }, owner: KATERYNA },
  { fields: { firstname: "Andrii", lastname: "Shevchenko", jobtitle: "Sales Representative", emailaddress1: "andrii@northwind.example", address1_city: "Kyiv" }, refs: { parentcustomerid: ["account", "Northwind Traders"] }, owner: VIKTOR },
  { fields: { firstname: "Daria", lastname: "Lysenko", jobtitle: "CEO", emailaddress1: "daria@litware.example", address1_city: "Kyiv" }, refs: { parentcustomerid: ["account", "Litware"] }, owner: ROMAN },
  { fields: { firstname: "Petro", lastname: "Hnatiuk", jobtitle: "Consultant", emailaddress1: "petro@mail.example", address1_city: "Odesa" }, owner: YULIA },
];

const LEADS: Row[] = [
  { fields: { subject: "New store in Kharkiv", firstname: "Anna", lastname: "Marchenko", companyname: "Blue Yonder", emailaddress1: "anna@blueyonder.example", leadsourcecode: 8, leadqualitycode: 2, estimatedamount: 40_000, numberofemployees: 60 }, owner: ROMAN },
  { fields: { subject: "CRM rollout", firstname: "Bohdan", lastname: "Lytvyn", companyname: "Proseware", jobtitle: "IT Director", telephone1: "+380 44 777 7777", leadsourcecode: 7, leadqualitycode: 1, estimatedamount: 90_000, numberofemployees: 250 }, owner: ROMAN },
  { fields: { subject: "Question from the website", firstname: "Halyna", lastname: "Rudenko", companyname: "Trey Research", leadsourcecode: 8, leadqualitycode: 3, estimatedamount: 5_000, statuscode: 2 }, owner: KATERYNA },
  { fields: { subject: "Old enquiry", firstname: "Ivan", lastname: "Kozak", companyname: "Wingtip Toys", leadsourcecode: 1, leadqualitycode: 3, statecode: 2, statuscode: 6 }, owner: KATERYNA },
];

const OPPORTUNITIES: Row[] = [
  { fields: { name: "Contoso: 200 licences", estimatedvalue: 120_000, estimatedclosedate: "2026-04-15T00:00:00Z", closeprobability: 70, opportunityratingcode: 1 }, refs: { parentaccountid: ["account", "Contoso"], parentcontactid: ["contact", "Olena Koval"] }, owner: ROMAN },
  { fields: { name: "Fabrikam: warehouse rollout", estimatedvalue: 45_000, estimatedclosedate: "2026-05-20T00:00:00Z", closeprobability: 40, opportunityratingcode: 2 }, refs: { parentaccountid: ["account", "Fabrikam"], parentcontactid: ["contact", "Maksym Kravets"] }, owner: KATERYNA },
  { fields: { name: "Litware: pilot", estimatedvalue: 15_000, estimatedclosedate: "2026-03-31T00:00:00Z", closeprobability: 20, opportunityratingcode: 3 }, refs: { parentaccountid: ["account", "Litware"] }, owner: ROMAN },
  { fields: { name: "Adventure Works: POS upgrade", estimatedvalue: 60_000, estimatedclosedate: "2026-06-30T00:00:00Z", closeprobability: 50, opportunityratingcode: 2 }, refs: { parentaccountid: ["account", "Adventure Works"] }, owner: KATERYNA },
  { fields: { name: "Contoso: training", estimatedvalue: 8_000, actualvalue: 8_000, actualclosedate: "2026-02-10T00:00:00Z", opportunityratingcode: 2, statecode: 1, statuscode: 3 }, refs: { parentaccountid: ["account", "Contoso"] }, owner: ROMAN },
  { fields: { name: "Alpine Ski House: booking system", estimatedvalue: 30_000, actualclosedate: "2026-01-25T00:00:00Z", opportunityratingcode: 3, statecode: 2, statuscode: 5 }, refs: { parentaccountid: ["account", "Alpine Ski House"] }, owner: VIKTOR },
];

const CASES: Row[] = [
  { fields: { title: "Cannot sign in", ticketnumber: "CAS-1001", prioritycode: 1, caseorigincode: 1, casetypecode: 2 }, refs: { customerid: ["account", "Contoso"] }, owner: YULIA },
  { fields: { title: "Invoice is wrong", ticketnumber: "CAS-1002", prioritycode: 2, caseorigincode: 2, casetypecode: 2 }, refs: { customerid: ["account", "Fabrikam"] }, owner: YULIA },
  { fields: { title: "How to export data", ticketnumber: "CAS-1003", prioritycode: 3, caseorigincode: 3, casetypecode: 1 }, refs: { customerid: ["contact", "Daria Lysenko"] }, owner: YULIA },
  { fields: { title: "Slow reports", ticketnumber: "CAS-1004", prioritycode: 2, caseorigincode: 1, casetypecode: 2, statecode: 1, statuscode: 5, resolution: "Added an index" }, refs: { customerid: ["account", "Contoso"] }, owner: YULIA },
];

const TASKS: Row[] = [
  { fields: { subject: "Call about the renewal", scheduledend: "2026-03-05T00:00:00Z", prioritycode: 2 }, refs: { regardingobjectid: ["account", "Contoso"] }, owner: ROMAN },
  { fields: { subject: "Send a quote", scheduledend: "2026-03-10T00:00:00Z", prioritycode: 1 }, refs: { regardingobjectid: ["opportunity", "Fabrikam: warehouse rollout"] }, owner: KATERYNA },
  { fields: { subject: "Check the server log", prioritycode: 1, statecode: 1, statuscode: 5 }, refs: { regardingobjectid: ["incident", "Slow reports"] }, owner: YULIA },
];

const GROUPS: [table: string, rows: Row[]][] = [
  ["account", ACCOUNTS],
  ["contact", CONTACTS],
  ["lead", LEADS],
  ["opportunity", OPPORTUNITIES],
  ["incident", CASES],
  ["task", TASKS],
];

/** A fresh environment with sample data, signed in as the system administrator. */
export function newOrg(): Org {
  const org = new Org();
  const ids = new Map<string, string>();
  const ref = (table: string, name: string): Ref => {
    const id = ids.get(`${table}:${name}`);
    if (!id) throw new Error(`seed: no ${table} "${name}"`);
    return { table, id };
  };
  const put = (table: string, name: string, rec: Rec) => {
    const id = org.newId(table);
    ids.set(`${table}:${name}`, id);
    org.rows(table).set(id, { [org.table(table).id]: id, ...rec });
    return id;
  };

  for (const role of roles()) org.roles.set(role.name, role);
  for (const [name, parent] of BUSINESS_UNITS) put("businessunit", name, { name, parentbusinessunitid: parent ? ref("businessunit", parent) : null });
  for (const [fullname, jobtitle, unit, role] of USERS) {
    const id = put("systemuser", fullname, { fullname, jobtitle, domainname: `${fullname.split(" ")[0].toLowerCase()}@assay.example`, businessunitid: ref("businessunit", unit) });
    org.userRoles.set(id, new Set([role]));
  }
  for (const [name, unit, members] of TEAMS) {
    const id = put("team", name, { name, businessunitid: ref("businessunit", unit) });
    org.teamMembers.set(id, new Set(members.map((m) => ref("systemuser", m).id)));
  }

  let day = 0;
  const links: (() => void)[] = [];
  for (const [tableName, rows] of GROUPS) {
    const table = org.table(tableName);
    for (const { fields, refs, owner } of rows) {
      const rec: Rec = {};
      for (const c of Object.values(table.columns)) if (c.type !== "id") rec[c.name] = c.type === "bool" ? false : null;
      Object.assign(rec, fields);
      if (table.columns.fullname) rec.fullname = `${fields.firstname} ${fields.lastname}`;
      rec.statecode ??= 0;
      rec.statuscode ??= table.columns.statuscode.options!.find((o) => o.state === rec.statecode)!.value;
      const user = ref("systemuser", owner);
      const created = `${new Date(Date.UTC(2026, 0, 5) + 86_400_000 * day++).toISOString().slice(0, 10)}T08:30:00Z`;
      Object.assign(rec, {
        ownerid: user,
        owningbusinessunit: org.find("systemuser", user.id)!.businessunitid,
        createdon: created,
        createdby: user,
        modifiedon: created,
        modifiedby: user,
        versionnumber: 1,
      });
      const id = put(tableName, String(rec[table.primary]), rec);
      // Accounts and contacts point at each other, so lookups are set once every record exists.
      links.push(() => {
        const saved = org.find(tableName, id)!;
        for (const [column, [t, name]] of Object.entries(refs ?? {})) saved[column] = ref(t, name);
      });
    }
  }
  for (const link of links) link();

  org.userId = ref("systemuser", "Nina Savchuk").id;
  return org;
}
