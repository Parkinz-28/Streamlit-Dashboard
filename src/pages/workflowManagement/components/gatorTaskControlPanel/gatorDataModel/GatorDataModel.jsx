import React from "react";
import useGatorDataModel from "./useGatorDataModel";
import {
  theme,
  HvLoading,  
  HvEmptyState
} from "@hitachivantara/uikit-react-core";
import GatorTableCell from "./components/GatorTableCell";
import PropTypes from "prop-types";
import GatorDataTableHeader from "./components/GatorDataTableHeader";
import GatorDataTableParameterCell from "./components/GatorDataTableParameterCell";
import { css } from "@emotion/css";
import { Info } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { CONTROL_PANEL_ID } from "@core/constants";

const styles = {
  tableRow: css({
    // this won't be used by browser, but it's only there to activate the 100% height styles of children. Do not remove. Actual value does't matter"
    height: "1px",
  }),
  tableCell: css({
    height:"inherit",
    border: `1px solid ${theme.colors.atmo4}`,
    padding: 0,
    width: '243px',
    transform: "scale(0.97)",
    // Conditional border color when child has errors
    "&:has(.tableColumnCellError)": {
      border: `1px solid ${theme.colors.negative}`,
    },
  }),
  inputOutputContainer: css({
    marginTop: "5px",
    overflowX: "auto",
    height: "calc(100% - 52px)",
  }),
  gatorTable: css({
    borderSpacing: "7px",
    marginTop: -7,
    marginLeft: "auto",
    marginRight: "auto",
  }),
  loading: css({
    height: "100%"
  }),
  searchtext: css({
    alignItems:"flex-start",
    paddingTop:"10px"
  })
};
function GatorDataModel(props) {

  const { t } = useTranslation();
  const {
    gatorData,
    rowColAutoScroll,
    handleAutoBindResponse,
    filteredParams
  } = useGatorDataModel(props);

  let { readOnly, pulledStatus, nodeType } = props;
  const classes = styles;

  const parameters = gatorData.parameters;
  const getGatorTable = () => {

    return (
      <table className={classes.gatorTable}>
         <GatorDataTableHeader
          readOnly={readOnly}
          handleAutoBindResponse={handleAutoBindResponse}
        />
        <tbody>
          {filteredParams.map((param, paramIndex) => (
              <tr key={param.key}
              className={styles.tableRow}
              >
                <GatorDataTableParameterCell
                  param={param}
                  nodeType={nodeType}
                  readOnly={readOnly}
                >  
                </GatorDataTableParameterCell>
                {gatorData.columns.map((column, index) => {
                  let cellKey = `${column.key}.${param.key}`;
                  return (
                    <td key={cellKey}
                      className={styles.tableCell}
                      id={`cell_${paramIndex}_${index}`}>
                      <GatorTableCell 
                        key={`${column.key}.${param.key}`} 
                        cellKey={cellKey}
                        param={param}
                        column={column}
                        paramIndex={paramIndex}
                        columnIndex={index}
                        nodeType={nodeType}
                        pulledStatus={pulledStatus}
                        readOnly={readOnly}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
        </tbody>
      </table>
    );
  };

  return (
    <div className={classes.inputOutputContainer} id={CONTROL_PANEL_ID} ref={rowColAutoScroll}>
      <style>
        {`
            #input_output_floating_canvas::-webkit-scrollbar-track{
            margin-top: 1.9rem;
            margin-left: 14.5rem;
            }`}
      </style>
      {filteredParams?.length > 0 && getGatorTable()}
      {filteredParams?.length === 0 && parameters && props.searchTerm && <HvEmptyState className={classes.searchtext} message={t("ControlPanel.SearchEmptyMessage",{ searchText:props.searchTerm })} icon={<Info />}/>}
      {filteredParams?.length === 0 && !parameters && <HvLoading className={classes.loading} /> }
    </div>
  );
}

GatorDataModel.propTypes = {
  readOnly: PropTypes.bool,
  pulledStatus: PropTypes.string,
  nodeType: PropTypes.string,
  searchTerm: PropTypes.string,
};
export default React.memo(GatorDataModel);
