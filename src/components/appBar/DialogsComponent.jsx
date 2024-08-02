import React from "react";
import { useSelector } from "react-redux";
import ConfirmationView from "@components/confirmationDialog/ConfirmationView";
import RequestToJoinProject from "@pages/projectDashboard/dialog/RequestToJoin/RequestToJoinProject";
import HistoryDialogView from "@components/HistoryDialog/HistoryDialogView";

const DialogsComponent = () => {
  const openConfirmation = useSelector((state) => state.confirmationStore.openConfirmation);
  const isOpenRequestToJoinDialog = useSelector((state) => state.requestToJoinStore.isOpenRequestToJoinDialog);
  const isOpenProjectHistoryDialog = useSelector((state) => state.projectHistoryStore.isOpenProjectHistoryDialog);
  
  return (<>
    {openConfirmation && <ConfirmationView />}
    {isOpenRequestToJoinDialog && <RequestToJoinProject />}
    {isOpenProjectHistoryDialog && <HistoryDialogView />}
  </>)
};

export default React.memo(DialogsComponent);