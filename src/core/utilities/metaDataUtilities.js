import { ALIAS_END, ALIAS_START, STRING } from "@core/constants"

export const wrapAlias = (input) => { return ALIAS_START + input.toString() + ALIAS_END }
export const extractAliasName = (input) => {
  if (typeof input === STRING)
    return input.replace(ALIAS_START, "").replace(ALIAS_END, "")
  return input;
}
export const hasBinding = (input) => { return (input ?? "").toString()?.includes(ALIAS_START) }
