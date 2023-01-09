import { HvHeader, HvTabs, HvTab, HvButton, HvDropdown, HvGrid } from "@hitachivantara/uikit-react-core";
import { useState } from "react";
import { makeStyles } from "@mui/styles";

const useStyles = makeStyles((theme) => ({
  appBorder: {
    borderTop: `2px solid ${theme.hv.palette.atmosphere.atmo2}`,
    "& .HvHeader-header": {
      padding: "0px 10px"
    }
  },
  separator: {
    marginRight: "20px",
    marginLeft: "20px",
  },
  noBoxShadow: {
    boxShadow: "none",
  }
}));

const WorkspaceHeader = () => {
  const classes = useStyles();
  const [value, setValue] = useState(0);
  const handleChange = (e, newValue) => setValue(newValue);
  return (
    <HvHeader
      position="absolute"
      className={classes.appBorder}
      classes={{
        header: classes.noBoxShadow,
      }}>
      <HvGrid container spacing={1}>
        <HvGrid item xs={1}>
          <HvDropdown
            values={[
              { id: "id-1", label: "value 1", selected: true },
              { id: "id-2", label: "value 2" },
              { id: "id-3", label: "value 3" },
              { id: "id-4", label: "value 4" },
            ]}
          />
        </HvGrid>
        <HvGrid item xs={10}>
          <HvTabs id="tabs-main" value={value} onChange={handleChange}>
            <HvTab id="tabs-tab1" label="Clickable tab 1" />
            <HvTab id="tabs-tab2" label="Clickable tab 2" />
            <HvTab id="tabs-tab3" label="Clickable tab 3" />
          </HvTabs>
        </HvGrid>
        <HvGrid item xs={1}>
          <HvButton>Save</HvButton>
        </HvGrid>
      </HvGrid>
    </HvHeader>
  )
};
export default WorkspaceHeader; 