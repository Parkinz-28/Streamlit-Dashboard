import { createEnum } from "./utilities/misc";



export const projectStatus = createEnum(['DRAFT', 'ACTIVE', 'COMPLETED', 'ON_HOLD', 'ARCHIVED']);
export const projectListDisplayType = createEnum(['Grid', 'List']);
export const shortNameIconType = createEnum(['Dark', 'Light', 'DarkSmall']);
export const entityType = createEnum(['STUDY']);
export const taskStatusEnum = createEnum(['Draft', 'Active', 'Disabled']);
export const computingApplicationEnum = createEnum(['Matlab', 'Python']);
export const computingOSEnum = createEnum(['Window', 'Linux']);
export const computingMesureEnum = createEnum(['Milliseconds', 'Seconds', 'Minutes', 'Hours']);
export const dataModelInputTypeEnum = createEnum(['checkBox', 'Number', 'dropdown']);
export const taskNodeStates = createEnum(['Executed', 'NotExecuted', 'InProgress']);