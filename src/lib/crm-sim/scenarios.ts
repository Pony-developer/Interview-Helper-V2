import type { CrmSpec } from "./checks";

export const SAMPLE_SCRIPT = `// A form script: a JavaScript web resource of the Account form.
var Contoso = window.Contoso || {};
Contoso.Account = {
  onLoad: function (executionContext) {
    var formContext = executionContext.getFormContext();
    var name = formContext.getAttribute("name").getValue();
    if (name) formContext.ui.setFormNotification("You are looking at " + name, "INFO", "hello");
    Contoso.Account.toggleCredit(executionContext);
  },

  toggleCredit: function (executionContext) {
    var formContext = executionContext.getFormContext();
    var isCustomer = formContext.getAttribute("customertypecode").getValue() === 3;
    formContext.ui.tabs.get("BILLING_TAB").setVisible(isCustomer);
  },

  onSave: function (executionContext) {
    var formContext = executionContext.getFormContext();
    var phone = formContext.getAttribute("telephone1");
    if (!phone.getValue()) {
      executionContext.getEventArgs().preventDefault();
      formContext.getControl("telephone1").setNotification("Add a phone number", "phone");
    } else {
      formContext.getControl("telephone1").clearNotification("phone");
    }
  }
};
`;

export const SAMPLE_PLUGINS = `// Plug-ins in JavaScript, with the names of the C# SDK.
// Register them with: step add CreditLimit Update of account preoperation filter creditlimit

plugin("CreditLimit", (context, service, trace) => {
  const target = context.InputParameters["Target"];
  if (!target.Contains("creditlimit")) return;
  const limit = target.GetAttributeValue("creditlimit");
  trace.Trace("Credit limit: {0}", limit ? limit.Value : "empty");
  if (limit && limit.Value > 100000) {
    throw new InvalidPluginExecutionException("The credit limit can't be above 100 000.");
  }
});

plugin("FollowUpTask", (context, service, trace) => {
  const task = new Entity("task");
  task["subject"] = "Call the new customer";
  task["prioritycode"] = new OptionSetValue(2);
  task["regardingobjectid"] = new EntityReference("account", context.PrimaryEntityId);
  const id = service.Create(task);
  trace.Trace("Created task {0}", id);
});
`;

type Scenario = Omit<CrmSpec, "checks" | "mode">;

/** Starting points of the CRM playground. */
export const CRM_SCENARIOS = {
  sales: { seed: "view accounts" },
  scripts: {
    script: SAMPLE_SCRIPT,
    seed: `handler add account onload Contoso.Account.onLoad
handler add account onchange customertypecode Contoso.Account.toggleCredit
handler add account onsave Contoso.Account.onSave
open account "Contoso"`,
  },
  plugins: {
    plugins: SAMPLE_PLUGINS,
    seed: `step add CreditLimit Update of account preoperation filter creditlimit
step add FollowUpTask Create of account postoperation async
open account "Contoso"`,
  },
  security: {
    seed: `runas "Roman Petrenko"
view opportunities`,
  },
  maker: {
    seed: `table add new_project "Project" "Projects"
column add new_project new_accountid lookup "Account" account
column add new_project new_stage choice "Stage" "Planning, In progress, Done"
column add new_project new_budget money "Budget"
rule add new_project "Budget before work" when new_stage eq "In progress" then require new_budget
new new_project`,
  },
} satisfies Record<string, Scenario>;

export type CrmScenario = keyof typeof CRM_SCENARIOS;
export const CRM_SCENARIO_KEYS = Object.keys(CRM_SCENARIOS) as CrmScenario[];
