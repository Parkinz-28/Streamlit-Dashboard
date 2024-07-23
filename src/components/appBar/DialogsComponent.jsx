import React from "react";
import { useSelector } from "react-redux";
import ConfirmationView from "@components/confirmationDialog/ConfirmationView";

const DialogsComponent = () => {
  const openConfirmation = useSelector((state) => state.confirmationStore.openConfirmation);
  return (<>
    {openConfirmation && <ConfirmationView />}
  </>)
};

export default React.memo(DialogsComponent);