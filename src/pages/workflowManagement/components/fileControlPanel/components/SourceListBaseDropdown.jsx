import React, { useState, useCallback } from "react";
import { HvBaseDropdown } from "@hitachivantara/uikit-react-core";
import SourceListDropdownView from "./SourceListDropdownView";
import { css } from "@emotion/react";
import PropTypes from "prop-types";

const styles = {
  inputExtensionOpenShadow: css({
    boxShadow: "none"
  }),
}

function SourceListBaseDropdown({ buttonHeader }) {
  const [dropdownExpanded, setDropdownExpanded] = useState(false);
  const toggleDropdown = () => setDropdownExpanded((prevState) => !prevState);
  const closeDropdown = useCallback(() => setDropdownExpanded(false));

  return (
    <HvBaseDropdown
      component={buttonHeader}
      expanded={dropdownExpanded}
      onToggle={toggleDropdown}
      placement={"right"}
      classes={{
        inputExtensionOpenShadow: styles.inputExtensionOpenShadow
      }}
      variableWidth
    >
      <SourceListDropdownView closeDropdown={closeDropdown}/>
    </HvBaseDropdown>
  )
}

SourceListBaseDropdown.propTypes = {
  buttonHeader : PropTypes.element,
};

export default React.memo(SourceListBaseDropdown);