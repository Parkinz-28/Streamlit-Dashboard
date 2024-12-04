import React from "react";
import useGatorDataModel from "./useGatorDataModel";
import {
  theme,
} from "@hitachivantara/uikit-react-core";
import GatorTableCell from "./components/GatorTableCell";
import PropTypes from "prop-types";
import GatorDataTableHeader from "./components/GatorDataTableHeader";
import GatorDataTableParameterCell from "./components/GatorDataTableParameterCell";
import { css } from "@emotion/css";

const styles = {
  tableRow: css({
    border: `1px solid ${theme.colors.atmo4}`,
    padding: 0,
    width: '243px',
    transform: "scale(0.97)"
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
};
function GatorDataModel(props) {
  const {
    gatorData,
    rowColAutoScroll,
    handleAutoBindResponse,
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
          {parameters &&
            parameters.map((param, paramIndex) => (
              <tr key={paramIndex}>
                <GatorDataTableParameterCell
                  param={param}
                  nodeType={nodeType}
                  readOnly={readOnly}
                >  
                </GatorDataTableParameterCell>
                {gatorData.columns.map((column, index) => {
                  let cellKey = `${column.key}.${param.key}`;
                  return (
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
                  );
                })}
              </tr>
            ))}
        </tbody>
      </table>
    );
  };

  return (
    <div className={classes.inputOutputContainer} id="inputOutput" ref={rowColAutoScroll}>
      <style>
        {`
            #inputOutput::-webkit-scrollbar-track{
            margin-top: 1.9rem;
            margin-left: 14.5rem;
            }`}
      </style>
      {getGatorTable()}
    </div>
  );
}

GatorDataModel.propTypes = {
  readOnly: PropTypes.bool,
  pulledStatus: PropTypes.string,
  nodeType: PropTypes.string,
};
export default React.memo(GatorDataModel);
