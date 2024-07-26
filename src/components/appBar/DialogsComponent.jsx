import React from "react";
import { useSelector } from "react-redux";
import ConfirmationView from "@components/confirmationDialog/ConfirmationView";
import RequestToJoinProject from "@pages/projectDashboard/dialog/RequestToJoin/RequestToJoinProject";

const DialogsComponent = () => {
  const openConfirmation = useSelector((state) => state.confirmationStore.openConfirmation);
  const isOpenRequestToJoinDialog = useSelector((state) => state.requestToJoinStore.isOpenRequestToJoinDialog);
  
  return (<>
    {openConfirmation && <ConfirmationView />}
    {isOpenRequestToJoinDialog && <RequestToJoinProject />}
  </>)
};

export default React.memo(DialogsComponent);