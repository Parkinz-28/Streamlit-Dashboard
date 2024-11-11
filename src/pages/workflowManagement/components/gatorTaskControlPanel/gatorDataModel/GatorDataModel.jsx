import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import useGatorDataModel from "./useGatorDataModel";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import EditDataBindingPopup from "@components/dataModel/dataBinding/EditDataBindingPopup";
import GatorTableCell from "./components/GatorTableCell";
import PropTypes from "prop-types";
import GatorDataTableHeader from "./components/GatorDataTableHeader";
import GatorDataTableParameterCell from "./components/GatorDataTableParameterCell";

const useStyles = makeStyles((theme) => ({
  inputOutputContainer: {
    marginTop: "5px",
    overflowX: "auto",
    height: "calc(100% - 52px)",
  },
  gatorTable: {
    borderSpacing: "7px",
    marginTop: -7,
    marginLeft: "auto",
    marginRight: "auto",
  },
}));
function GatorDataModel(props) {
  const {
    handleBinidngBtnClick,
    openDataBindingDialog,
    setOpenDataBindingDialog,
    setUnitValue,
    unitValue,
    setBindingItemData,
    bindingItemData,
    setSourceNodeName,
    sourceNodeName,
    selectedTaskNodeDetails,
    boundDataCallBack,
    gatorData,
    inputMetaDataDetails,
    handleBindingRightClick,
    anchorEl,
    setAnchorEl,
    onDeleteBindingHandler,
    onEditBindingHandler,
    currentParam,
    rowColAutoScroll,
    handleAutoBindResponse,
    setSourceNodeId,
    sourceNodeId,
  } = useGatorDataModel(props);

  let { readOnly, pulledStatus, nodeType } = props;
  const classes = useStyles();
  const { t } = useTranslation();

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
                      handleBindingRightClick={handleBindingRightClick}
                      readOnly={readOnly}
                      handleBinidngBtnClick={handleBinidngBtnClick}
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
      {openDataBindingDialog && (
        <DataBindingView
          setSourceNodeId={setSourceNodeId}
          sourceNodeId={sourceNodeId}
          openDataBindingDialog={openDataBindingDialog}
          setOpenDataBindingDialog={setOpenDataBindingDialog}
          unitValue={unitValue}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          title={currentParam?.sourceDisplayName}
          isAggregator={false}
          taskLabel={selectedTaskNodeDetails?.data?.label}
          boundDataCallBack={boundDataCallBack}
          valueType={currentParam?.value_type}
          aliasesData={inputMetaDataDetails}
          isVector={true}
        ></DataBindingView>
      )}
      <EditDataBindingPopup
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
      />
    </div>
  );
}

GatorDataModel.propTypes = {
  readOnly: PropTypes.bool,
  pulledStatus: PropTypes.string,
  nodeType: PropTypes.string,
};
export default React.memo(GatorDataModel);
