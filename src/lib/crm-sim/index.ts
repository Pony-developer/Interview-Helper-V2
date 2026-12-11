/**
 * The Dynamics CRM emulator of the "Dynamics CRM Development" course: a small, deterministic, in-memory
 * Dataverse (tables, security roles, the plug-in pipeline, FetchXML, the Web API) with a model-driven app
 * on top. It runs the same in a Web Worker (practices, playground) and in Node (tests, the verify script).
 */
export { CrmSession, quote, splitCommands, type ActionModel, type CrmModel, type Entry, type FieldModel, type Grid, type ScreenModel } from "./session";
export { applyWork, parseCrmSpec, passingCrmOutput, prepareSession, runCrmChecks, type CrmCheck, type CrmMode, type CrmRule, type CrmRun, type CrmSpec } from "./checks";
