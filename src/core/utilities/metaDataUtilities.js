import { ALIAS_START, ALIAS_END } from "@core/constants"

export const getAliasKey = (input) => {
    return input
        ?.replace(ALIAS_START, "")
        .replace(ALIAS_END, "")
}
