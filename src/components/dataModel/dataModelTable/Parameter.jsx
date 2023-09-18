import {
  HvCheckBox,
  HvGrid,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
// import {
//   removeDisabledValues,
//   setControlPanelDirty,
//   updateControlPanelConditionalRendering,
//   updateControlPanelValues,
// } from "pages/workspace/store/workspaceSlice";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
// import DropdownDisplay from "./DropdownDisplay";
// import InputBoxDisplay from "./InputBoxDisplay";
import { DropRightXS, Caution } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "assets/icons/icons";
import useStyles from "./styles";
import { updateControlPanelValues } from "pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";

function Parameter(props) {
  const styling = useStyles();
  const parameterDetails = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Input.Input_jsonb[
        props.groupKey
      ][props.parameterKey]
  );
  const checkBoxDisplay =
    parameterDetails[props.parameterKey] !== undefined
      ? props.parameterKey
      : `${props.parameterKey}cb`;
  const dispatch = useDispatch();

  const getToolTip = (errorMessages) => {
    return (
      <div>
        {/* <div className={styling.headerStyles}> */}
        <Caution />
        <HvTypography variant="xsTitle">Data Validation</HvTypography>
        {/* </div> */}
        {/* {errorMessages.map((e) => (
          <div className={styling.bodyStyles}>
            <HvTypography
              style={{ color: "#CC0000" }}
              className={styling.bodyTextStyles}
            >
              {e}
            </HvTypography>
          </div>
        ))} */}
      </div>
    );
  };

  return (
    <HvGrid container spacing={0}>
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        spacing={0}
        style={{
          display: "flex",
          height: "32px",
          alignItems: "center",
        }}
      >
        <div
          style={{
            flex: "auto",
            "& .HvTypography-normalText": {
              width: 170,
            },
          }}
        >
          <HvTooltip
            title={<HvTypography>{parameterDetails?.description}</HvTypography>}
            placement="top-start"
          >
            <HvTypography id={parameterDetails?.displayName}>
              {parameterDetails?.displayName}
            </HvTypography>
          </HvTooltip>
        </div>
        {parameterDetails[checkBoxDisplay]?.ui_type === "Checkbox" && (
            <div
              className={`${!("guiunit" in parameterDetails) &&
                !("value") in parameterDetails
                ? styling.checkBox
                : styling.checkBoxProperty
                }`}
            >
              <HvCheckBox
                id={parameterDetails[checkBoxDisplay]?.path?.split(".")[1] + "-checkbox"}
                checked={parameterDetails[checkBoxDisplay]?.value
                }
                disabled={false}
                onChange={(e) => {
                  dispatch(
                    updateControlPanelValues({
                      groupKey: props.groupKey,
                      parameterKey: props.parameterKey,
                      valueKey: checkBoxDisplay,
                      updateKey: "value",
                      value: e.target.checked,
                    })
                  );
                  // updateValue(
                  //   value,
                  //   parameter.groupKey,
                  //   parameter.valueKey,
                  //   parameter[`${parameter.valueKey}cb`]?.value !== undefined
                  //     ? `${parameter.valueKey}cb`
                  //     : parameter.valueKey
                  // );
                  // updateModelJson(
                  //   parameter[`${parameter.valueKey}cb`]?.value !== undefined
                  //     ? parameter[`${parameter.valueKey}cb`] + ".value"
                  //     : parameter[parameter.valueKey] + ".value",
                  //   value,
                  //   false,
                  //   parameter[`${parameter.valueKey}cb`]?.value !== undefined
                  //     ? parameter[`${parameter.valueKey}cb`]?.rules
                  //     : parameter[parameter.valueKey]?.rules
                  // );
                  // handleIsDirty();
                }}
              />
            </div>
          )}
      </HvGrid>
    </HvGrid>
  );
}

export default React.memo(Parameter);
