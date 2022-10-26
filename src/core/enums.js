import { createEnum } from "./utilities/misc";



export const projectStatus = createEnum(['DRAFT', 'ACTIVE', 'COMPLETED', 'ON_HOLD']);
export const projectListDisplayType = createEnum(['Grid', 'List']);
export const shortNameIconType = createEnum(['Dark', 'Light', 'DarkSmall']);
export const entityType = createEnum(['STUDY']);