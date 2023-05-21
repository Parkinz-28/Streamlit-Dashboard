import { HvDialogTitle, HvTooltip, HvTypography, HvButton, HvPanel, HvListItem } from "@hitachivantara/uikit-react-core";
import { Close } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import Divider from '@mui/material/Divider';
import { ICONS } from "../../../../assets/icons/icons";
import { useTranslation } from 'react-i18next';
import {INPUT} from "../../../../core/constants";
import DataModelTable from "../../../../components/dataModel/DataModelTable";
import useWorkspaceIntegratorDrawer from "./useWorkspaceIntegratorDrawer";
import { HvLoading } from "@hitachivantara/uikit-react-core";

const useStyles = makeStyles((theme) => ({
  wrapper: {
    minWidth: "40%",
    height: "100%",
    left: 0,
    marginTop: 2,
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
  },
  latestBorder:{
    borderRight: `3px solid ${theme.hv.palette.semantic.sema1}`
  },

  notLatestBorder:{
    borderRight: `3px solid ${theme.hv.palette.semantic.sema3}`
  },

  dialogHeader:{
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },

  updateInformationMsg:{
    display: "flex",
    alignItems: "center",
    gap: 10,
  },

  updateInformation:{
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: theme.hv.palette.semantic.sema3,
    marginLeft: 15,
    marginRight: 15,
    paddingLeft: 5
  },

  divider: {
    marginTop: 15,
  },

  verDivider: {
    marginTop: 5,
    height: 40,
    marginLeft: 10
  },
  
  releaseNoteInfo:{
    marginLeft: 34,
    marginBottom: 20,
    marginTop: 15
  },

  panelStyle:{
    height: "80%",
    overflow: 'auto',
    padding: 0
  },

  pullBtnStyle:{
    marginLeft: 15,
    marginTop: 10
  },
  releaseNote:{
    marginLeft: 22,
    marginTop: 10,
    font: "icon"
  },
  loader: {
    height: "100%"
  },
}));

const WorkspaceIntegratorDrawer = (props) => {
 const classes = useStyles();
 const { t } = useTranslation();
 const {resourceIntLoading, modelData, inputMetaData, setInputMetaData, handlePullClick, errorCounter, 
  setErrorCounter, checkError, setShowError, showError, hidePullBtn, specificIntDetails, specificIntDataLoading, localCopyLoading} = useWorkspaceIntegratorDrawer(props);

 const handleCloseIntegrator = ()=>{
  props.setOpenIntregtorDrawer(false);
 }
 
 return (
    <>  
    <div className={`${classes.wrapper} ${props?.selectedInegratorBtnData?.is_latest ? classes.latestBorder : classes.notLatestBorder}`}>
      {specificIntDataLoading ? <HvLoading  /> :
        <> 
          <div className={classes.dialogHeader}>
            <HvDialogTitle id="integration-title"  customIcon={<img src={ICONS.INTEGRATOR} />}>
                {t("integrationTitle")} </HvDialogTitle>
            <div className={classes.dialogHeader}>
              <HvTypography variant="highlightText">{`${specificIntDetails?.study_name}-V${specificIntDetails?.version_num} ${specificIntDetails?.output_status}`}</HvTypography>
              <Divider orientation="vertical" flexItem className={classes.verDivider}/>
              <HvTooltip placement="bottom" title={<HvTypography position="bottom">{t("Close")}</HvTypography>}>
                  <HvButton startIcon={ <Close
                      id="closeBtn"
                      iconSize="S"
                      />} category="semantic" onClick= {handleCloseIntegrator}/>
              </HvTooltip>
            </div>    
          </div>
          { !specificIntDetails?.is_latest &&
            <div className={classes.updateInformation}>
              <div className={classes.updateInformationMsg}>
                  <img src={ICONS.WARNING}></img>
                  <HvTypography>{t("updateInfoMsg")}</HvTypography>
              </div>
              <HvButton variant="ghost" >{t("updateBtnTitle")}</HvButton>
            </div>
          }
          { (!specificIntDetails?.already_pulled && !hidePullBtn) &&
            <div className= {classes.pullBtnStyle}>
              <HvButton onClick={handlePullClick}>
              {(!localCopyLoading && t("Pull")) || <HvLoading small hidden={!localCopyLoading} />}
                </HvButton>
            </div>
          }
          <Divider className={classes.divider}></Divider>
          <HvPanel className= {classes.panelStyle}>
          <HvTypography  className={classes.releaseNote}>{t("releaseNotes")}</HvTypography>  
          <HvTypography className={classes.releaseNoteInfo}>{specificIntDetails?.release_notes}</HvTypography>    
          {resourceIntLoading ? <HvLoading className= {classes.loader} /> : 
              <DataModelTable  modelData={modelData.input} type={INPUT} isIntregrator = {true} setInputMetaData={setInputMetaData} inputMetaData={inputMetaData} dataBindingNodes={props.dataBindingNodes} nodes={props.nodes} errorCounter={errorCounter} setErrorCounter={setErrorCounter}
              checkError={checkError}  setShowError={setShowError} showError={showError}/>
          }
          </HvPanel>
        </>
      }       
    </div>
  </>
 );
};

export default WorkspaceIntegratorDrawer;
