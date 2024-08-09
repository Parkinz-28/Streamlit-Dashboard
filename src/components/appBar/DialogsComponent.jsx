import React from "react";
import { useSelector } from "react-redux";
import ConfirmationView from "@components/confirmationDialog/ConfirmationView";
import RequestToJoinProject from "@pages/projectDashboard/dialog/RequestToJoin/RequestToJoinProject";
import HistoryDialogView from "@components/HistoryDialog/HistoryDialogView";
import AutoBindView from "@components/dataModel/autoBind/AutoBindView";

const DialogsComponent = () => {
  const openConfirmation = useSelector((state) => state.confirmationStore.openConfirmation);
  const isOpenRequestToJoinDialog = useSelector((state) => state.requestToJoinStore.isOpenRequestToJoinDialog);
  const isOpenProjectHistoryDialog = useSelector((state) => state.projectHistoryStore.isOpenProjectHistoryDialog);
  const openAutobind = useSelector((state) => state.autoBindStore.openAutobind);
  
  return (<>
    {openConfirmation && <ConfirmationView />}
    {isOpenRequestToJoinDialog && <RequestToJoinProject />}
    {isOpenProjectHistoryDialog && <HistoryDialogView />}
    {openAutobind && <AutoBindView /> }
  </>)
};

export default React.memo(DialogsComponent);