import { createEnum } from "./utilities/misc";


export const projectStatus = createEnum(['Draft', 'Active', 'Abandon', 'Archived']);
export const projectListDisplayType = createEnum(['Grid', 'List']);
export const shortNameIconType = createEnum(['Dark', 'Light', 'DarkSmall']);
export const entityType = createEnum(['STUDY']);