import { createEnum } from "./utilities/misc";

export const projectStatus = createEnum(['ACTIVE', 'ARCHIVED']);
export const projectListDisplayType = createEnum(['Grid', 'List']);
export const shortNameIconType = createEnum(['Dark', 'Light', 'DarkSmall']);
export const entityType = createEnum(['STUDY']);
export const taskStatusEnum = createEnum(['Draft', 'Active', 'Disabled']);
export const computingApplicationEnum = createEnum(['Matlab', 'Python']);
export const computingOSEnum = createEnum(['Window', 'Linux']);
export const computingMesureEnum = createEnum(['Milliseconds', 'Seconds', 'Minutes', 'Hours']);
export const taskNodeStates = createEnum(['Executed', 'NotExecuted', 'InProgress']);
export const taskNodeTypes = createEnum(['text', 'task', "intAggNode", 'aggregator', 'integrator']);
export const workspaceStageType = createEnum(['TENDER', 'EXPERT_GROUP', 'EXECUTION']);
export const dataModelInputTypeEnum = createEnum(['Checkbox', 'Number', 'Dropdown', 'Textbox']);
export const taskExecutionStatus = createEnum(['NotSaved', 'Initiated', 'FailedToInitiate', 'Queued', 'Calculating', 'Success', 'Failed', 'Uninitialized', 'New', 'Draft', 'CopiedNotSaved']);
export const vectorType = createEnum(['ROWSCOLUMNS', 'ONLYROWS', 'ONLYCOLUMNS', 'SCALAR', 'INVALID_VECTOR']);
export const publishType = createEnum(['Preliminary', 'Approved']);
export const parameterFilterRuleType = createEnum(['FormulaDialogue', 'ArresterDialogue']);
export const integratorStatus = createEnum(['Latest', 'Available', 'Outdated', 'NotAvailable']);