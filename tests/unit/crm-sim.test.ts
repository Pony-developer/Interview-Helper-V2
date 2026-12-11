/**
 * The Dynamics CRM emulator (src/lib/crm-sim) and every CRM practice of the courses: the reference solution
 * passes its checklist, and the starter doesn't.
 */
import { describe, expect, it } from "vitest";
import { courseModules } from "@content/course-modules";
import { CrmSession, parseCrmSpec, passingCrmOutput, runCrmChecks, splitCommands } from "@/lib/crm-sim";
import { CRM_SCENARIOS } from "@/lib/crm-sim/scenarios";

const CONTOSO = "acc00000-0000-4000-8000-000000000001";

/** Runs a script in a fresh environment and returns the last answer. */
async function crm(script: string, code: { plugins?: string; script?: string } = {}) {
  const session = new CrmSession();
  if (code.plugins) session.loadPlugins(code.plugins);
  if (code.script) session.loadScript(code.script);
  const entries = await session.runAll(script);
  return { session, entries, last: entries[entries.length - 1] };
}

const json = (text: string) => JSON.parse(text.slice(text.indexOf("{"))) as { value: Record<string, unknown>[] };
const account = (session: CrmSession, name: string) => [...session.org.rows("account").values()].find((r) => r.name === name);

describe("commands", () => {
  it("are one per line, and a request keeps its body", () => {
    expect(splitCommands('# a comment\nopen account "Contoso"\n\nPOST contacts\n{\n  "lastname": "A"\n}\nsave')).toEqual(['open account "Contoso"', 'POST contacts\n{\n  "lastname": "A"\n}', "save"]);
  });

  it("give the same environment every time", async () => {
    const script = 'open lead "Anna Marchenko"\nqualify\nnew contact\nset lastname "Test"\nsave';
    const [a, b] = [await crm(script), await crm(script)];
    expect(JSON.stringify([...a.session.org.data].map(([t, rows]) => [t, [...rows]]))).toBe(JSON.stringify([...b.session.org.data].map(([t, rows]) => [t, [...rows]])));
  });

  it("report an unknown command instead of stopping", async () => {
    const { entries } = await crm("open account Nobody\nview accounts");
    expect(entries.map((e) => e.error)).toEqual([true, false]);
  });

  it.each(Object.entries(CRM_SCENARIOS))("the playground scenario %s starts without errors", async (_, scenario) => {
    const s = scenario as { seed: string; plugins?: string; script?: string };
    const { entries, session } = await crm(s.seed, s);
    expect(entries.filter((e) => e.error)).toEqual([]);
    expect(session.dialogs).toEqual([]);
  });
});

describe("records", () => {
  it("become read-only when they're inactive", async () => {
    const { last } = await crm('open account "Northwind Traders"\nset telephone1 1');
    expect(last.text).toMatch(/read-only/);
  });

  it("keep statecode and statuscode consistent", async () => {
    expect((await crm(`PATCH accounts(${CONTOSO}) {"statecode":1,"statuscode":1}`)).last.text).toMatch(/not a valid status code/);
    expect(account((await crm(`PATCH accounts(${CONTOSO}) {"statecode":1}`)).session, "Contoso")).toMatchObject({ statecode: 1, statuscode: 2 });
  });

  it("need their own message to close an opportunity or a case", async () => {
    expect((await crm('PATCH opportunities(0bb00000-0000-4000-8000-000000000001) {"statecode":1,"statuscode":3}')).last.text).toMatch(/WinOpportunity/);
    expect((await crm('open opportunity "Contoso: 200 licences"\nwin\nwin')).last.text).toMatch(/already closed/);
  });

  it("cascade deletes to children and only unlink lookups", async () => {
    const { session } = await crm('open account "Litware"\ndelete');
    expect([...session.org.rows("contact").values()].some((r) => r.fullname === "Daria Lysenko")).toBe(false);
    const contact = await crm('open contact "Olena Koval"\ndelete');
    expect(account(contact.session, "Contoso")?.primarycontactid).toBeNull();
  });

  it("enforce required columns on the form only", async () => {
    expect((await crm("new account\nsave")).last.text).toMatch(/Account Name: Required/);
    expect((await crm('column require account telephone1 required\nPOST accounts {"name":"X"}')).last.error).toBe(false);
  });
});

describe("security", () => {
  it("limits what a user reads to the depth of the role", async () => {
    const { last } = await crm('runas "Roman Petrenko"\nGET accounts?$select=name');
    expect(json(last.text).value.map((r) => r.name)).toEqual(["Contoso", "Litware"]);
    expect((await crm('runas "Viktor Hrytsenko"\nGET accounts/$count')).last.text).toMatch(/\n6$/);
  });

  it("tells a missing privilege from a record out of reach", async () => {
    expect((await crm('runas "Roman Petrenko"\nopen account Contoso\ndelete')).last.text).toMatch(/prvDeleteAccount/);
    expect((await crm('runas "Roman Petrenko"\nopen account Fabrikam')).last.text).toMatch(/AccessCheckEx/);
  });

  it("needs Append and Append To to link records", async () => {
    const post = `runas "Roman Petrenko"\nPOST incidents {"title":"T","customerid_account@odata.bind":"/accounts(${CONTOSO})"}`;
    expect((await crm(`role set Salesperson incident create user\n${post}`)).last.text).toMatch(/prvAppendIncident/);
    expect((await crm(`role set Salesperson incident create,append user\n${post}`)).last.error).toBe(false);
  });

  it("keeps sharing useless without any privilege", async () => {
    const share = 'open account Contoso\nshare "Yulia Danylenko" read,write\nrunas "Yulia Danylenko"\n';
    expect((await crm(`${share}PATCH accounts(${CONTOSO}) {"telephone1":"1"}`)).last.text).toMatch(/prvWriteAccount/);
  });

  it("masks secured columns and refuses to change them", async () => {
    const secured = 'secure account.creditlimit\nrunas "Roman Petrenko"\n';
    expect((await crm(`${secured}GET accounts(${CONTOSO})?$select=creditlimit`)).last.text).toMatch(/"creditlimit": null/);
    expect((await crm(`${secured}PATCH accounts(${CONTOSO}) {"creditlimit":1}`)).last.text).toMatch(/HTTP\/1.1 403/);
  });

  it("doesn't let ordinary users customize", async () => {
    expect((await crm('runas "Roman Petrenko"\nrole set Salesperson account read org')).last.error).toBe(true);
  });
});

describe("the plug-in pipeline", () => {
  const PLUGINS = `
plugin("Fail", () => { throw new InvalidPluginExecutionException("No way"); });
plugin("Task", (context, service) => { const t = new Entity("task"); t["subject"] = "Made by a plug-in"; service.Create(t); });
plugin("Loop", (context, service) => { const a = new Entity("account", context.PrimaryEntityId); a["telephone1"] = String(context.Depth); service.Update(a); });
plugin("Bug", () => { null.x; });
plugin("Key", (context) => { context.InputParameters["Target"]["creditlimit"]; });
plugin("Choice", (context) => { context.InputParameters["Target"]["industrycode"] = 7; });
plugin("Wait", async () => {});
`;
  const update = `PATCH accounts(${CONTOSO}) {"telephone1":"1"}`;
  const tasks = (s: CrmSession) => [...s.org.rows("task").values()].filter((t) => t.subject === "Made by a plug-in").length;

  it("rolls everything back when a synchronous step fails, but keeps the trace", async () => {
    const { session, last } = await crm(`step add Task Update of account preoperation\nstep add Fail Update of account postoperation\n${update}`, { plugins: PLUGINS });
    expect(last.text).toMatch(/No way/);
    expect(tasks(session)).toBe(0);
    expect(account(session, "Contoso")?.telephone1).toBe("+380 44 111 1111");
    expect(session.org.traces.map((t) => t.plugin)).toEqual(["Task", "Fail"]);
  });

  it("runs asynchronous steps after the save, which they can't undo", async () => {
    const { session, last } = await crm(`step add Task Update of account postoperation async\nstep add Fail Update of account postoperation async\n${update}`, { plugins: PLUGINS });
    expect(last.error).toBe(false);
    expect(tasks(session)).toBe(1);
    expect(account(session, "Contoso")?.telephone1).toBe("1");
  });

  it("stops an endless loop by depth", async () => {
    const { session, last } = await crm(`step add Loop Update of account postoperation\n${update}`, { plugins: PLUGINS });
    expect(last.text).toMatch(/infinite loop/);
    expect(Math.max(...session.org.traces.map((t) => t.depth))).toBe(8);
  });

  it("respects filtering attributes", async () => {
    expect((await crm(`step add Fail Update of account preoperation filter creditlimit\n${update}`, { plugins: PLUGINS })).last.error).toBe(false);
  });

  it.each([
    ["Bug", /Unexpected exception from plug-in.*TypeError/],
    ["Key", /given key was not present/],
    ["Choice", /new OptionSetValue\(7\)/],
    ["Wait", /don't use async/],
  ])("explains the mistake of %s", async (name, message) => {
    expect((await crm(`step add ${name} Update of account preoperation\n${update}`, { plugins: PLUGINS })).last.text).toMatch(message);
  });

  it.each([
    ["Fail Create of account preoperation async", /only run in PostOperation/],
    ["Fail Create of account preoperation preimage name", /pre-image isn't available on Create/],
    ["Fail Create of account postoperation filter name", /only work on the Update/],
    ["Nobody Update of account preoperation", /No plug-in named/],
  ])("refuses the registration %s", async (step, message) => {
    expect((await crm(`step add ${step}`, { plugins: PLUGINS })).last.text).toMatch(message);
  });
});

describe("form scripts", () => {
  const open = async (code: string, then = "") => crm(`handler add account onload My.onLoad\nopen account Contoso\n${then}`, { script: `var My = window.My || {};\nMy.onLoad = ${code};` });

  it("wait for the server", async () => {
    const { session } = await open(`async function (ctx) { const r = await Xrm.WebApi.retrieveMultipleRecords("account", "?$select=name&$top=2"); ctx.getFormContext().ui.setFormNotification(String(r.entities.length), "INFO", "n"); }`);
    const screen = session.model().screen;
    expect(screen.kind === "form" && screen.notes).toEqual([{ id: "n", level: "INFO", text: "2" }]);
  });

  it("show a dialog when they fail, also asynchronously", async () => {
    expect((await open("function () { undefinedFunction(); }")).session.dialogs[0].text).toMatch(/undefinedFunction is not defined/);
    expect((await open(`async function () { await Xrm.WebApi.retrieveRecord("account", "00000000-0000-0000-0000-000000000000"); }`)).session.dialogs[0].text).toMatch(/Does Not Exist/);
  });

  it("can't touch the page or the network", async () => {
    expect((await open("function () { document.getElementById('x'); }")).session.dialogs[0].text).toMatch(/must not touch the DOM/);
    expect((await open("function () { fetch('/'); }")).session.dialogs[0].text).toMatch(/fetch is not a function/);
  });

  it("don't fire OnChange from setValue", async () => {
    const script = `var My = {}; My.onLoad = (c) => c.getFormContext().getAttribute("revenue").setValue(1); My.onChange = () => { throw new Error("fired"); };`;
    const { session } = await crm("handler add account onload My.onLoad\nhandler add account onchange revenue My.onChange\nopen account Contoso", { script });
    expect(session.dialogs).toEqual([]);
  });

  it("can't set a hidden or locked field by hand", async () => {
    const code = `function (c) { const f = c.getFormContext(); f.getControl("telephone1").setVisible(false); f.getControl("revenue").setDisabled(true); }`;
    expect((await open(code, "set telephone1 1")).last.text).toMatch(/hidden/);
    expect((await open(code, "set revenue 1")).last.text).toMatch(/locked/);
  });
});

describe("FetchXML", () => {
  const rows = async (inner: string, attrs = "") => (await crm(`FETCH <fetch ${attrs}>${inner}</fetch>`)).last;

  it("drops unmatched rows in an inner join and keeps them in an outer one", async () => {
    const query = (type: string) => `<entity name="contact"><attribute name="fullname"/><link-entity name="account" from="accountid" to="parentcustomerid" link-type="${type}" alias="a"><attribute name="name"/></link-entity></entity>`;
    expect((await rows(query("inner"))).grid?.rows).toHaveLength(7);
    expect((await rows(query("outer"))).grid?.rows).toContainEqual(["Petro Hnatiuk", ""]);
  });

  it("pages", async () => {
    const page = async (n: number) => (await rows('<entity name="contact"><attribute name="fullname"/><order attribute="fullname"/></entity>', `count="3" page="${n}"`)).grid?.rows.map((r) => r[0]);
    expect(await page(1)).toEqual(["Andrii Shevchenko", "Daria Lysenko", "Iryna Bondar"]);
    expect(await page(3)).toEqual(["Sofia Tkachenko", "Taras Melnyk"]);
  });

  it("counts empty results as one row of zero", async () => {
    const r = await rows('<entity name="lead"><attribute name="leadid" aggregate="count" alias="n"/><filter><condition attribute="subject" operator="eq" value="?"/></filter></entity>', 'aggregate="true"');
    expect(r.grid?.rows).toEqual([["0"]]);
  });

  it.each([
    ['<entity name="accounts"/>', /'accounts' was not found/],
    ['<entity name="account"><attribute name="city"/></entity>', /doesn't contain attribute with Name = 'city'/],
    ['<entity name="account"><filter><condition attribute="statecode" operator="eq" value="Active"/></filter></entity>', /Expected a number: 0 \(Active\)/],
    ['<entity name="account"><atribute name="name"/></entity>', /unknown element <atribute>/],
    ['<entity name="account"><attribute name="name"></entity>', /doesn't match/],
  ])("explains the mistake in %s", async (query, message) => {
    const r = await rows(query);
    expect(r.error).toBe(true);
    expect(r.text).toMatch(message);
  });
});

describe("the Web API", () => {
  it.each([
    ["GET account", 404],
    ["GET accounts?$select=nme", 400],
    ["GET contacts?$select=parentcustomerid", 400],
    ["GET accounts?$filter=statecode eq 'Active'", 400],
    ["GET accounts?$filter=name eq Contoso", 400],
    ["GET accounts(00000000-0000-0000-0000-000000000000)", 404],
    ['POST accounts {"nme":"X"}', 400],
    ['POST accounts {"name":5}', 400],
    ['POST accounts {"name":"X"', 400],
    [`PATCH accounts(${CONTOSO}) {"industrycode":99}`, 400],
    ['PATCH accounts {"name":"X"}', 405],
    ["GET accounts(accountnumber='ACC-001')", 400],
    ['POST incidents {"title":"No customer"}', 400],
    [`GET accounts(${CONTOSO})?$select=name`, 200],
    [`DELETE accounts(${CONTOSO})/primarycontactid/$ref`, 204],
  ])("%s answers %d", async (request, status) => {
    expect((await crm(request)).last.text).toMatch(new RegExp(`^HTTP/1.1 ${status} `));
  });

  it("filters by related and child records", async () => {
    const names = async (filter: string) => json((await crm(`GET accounts?$select=name&$filter=${filter}`)).last.text).value.map((r) => r.name);
    expect(await names("primarycontactid/fullname eq 'Olena Koval'")).toEqual(["Contoso"]);
    expect(await names("opportunity_parent_account/any(o:o/estimatedvalue gt 50000 and o/statecode eq 0)")).toEqual(["Contoso", "Adventure Works"]);
    expect(await names("not contains(name,'o') and (revenue gt 1 or revenue eq null)")).toEqual(["Fabrikam", "Litware"]);
    expect(await names("Microsoft.Dynamics.CRM.In(PropertyName='address1_city',PropertyValues=['Odesa','Lviv'])")).toEqual(["Fabrikam", "Adventure Works", "Alpine Ski House"]);
  });

  it("checks the ETag", async () => {
    const patch = (tag: string) => `PATCH accounts(${CONTOSO})\nIf-Match: ${tag}\n{"revenue":1}`;
    expect((await crm(patch('W/"100001"'))).last.text).toMatch(/ 204 /);
    expect((await crm(`${patch('W/"100001"')}\n${patch('W/"100001"')}`)).last.text).toMatch(/ 412 /);
  });

  it("rolls a deep insert back as a whole", async () => {
    const { session, last } = await crm('POST accounts {"name":"Half","contact_customer_accounts":[{"lastname":"A"},{"nope":1}]}');
    expect(last.error).toBe(true);
    expect(account(session, "Half")).toBeUndefined();
  });
});

describe("CRM practices", () => {
  const practices = Object.entries(courseModules).flatMap(([course, modules]) =>
    modules.flatMap((m) => m.slides).flatMap((s) => (s.kind === "practice" && s.language === "crm" ? [{ name: `${course}/${s.slug}`, slide: s }] : [])),
  );

  it("exist", () => {
    expect(practices.length).toBeGreaterThan(50);
  });

  it.each(practices)("$name: the solution passes and the starter doesn't", async ({ slide }) => {
    const spec = parseCrmSpec(slide.setup ?? "");
    expect(spec).not.toBeNull();
    expect(slide.expectedOutput).toBe(passingCrmOutput(spec!.checks));

    const solved = await runCrmChecks(spec!, slide.solution);
    expect(solved.ok ? solved.results.filter((r) => !r.ok).map((r) => spec!.checks.find((c) => c.id === r.id)?.label.en) : solved.error).toEqual([]);
    if (spec!.mode !== "fetch") expect(solved.ok && solved.output).toBe(slide.expectedOutput);

    const started = await runCrmChecks(spec!, slide.starter);
    expect(started.ok && started.passed).toBe(false);
  });
});
