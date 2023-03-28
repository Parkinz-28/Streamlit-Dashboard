import { HvButton } from "@hitachivantara/uikit-react-core";
import { Save } from "@hitachivantara/uikit-react-icons";
import useSaveDraft from "./useSaveDraft";
import SnackBarView from "../../../../../../components/snackBar/SnackBarView";

const SaveDraftView = (props)=>{
  const { handleSaveClick, openSnack, variant, handleSnackClose, snackMessage} = useSaveDraft(props);
  return(<>
    {(props.executionStatus === "Draft" || props.executionStatus === "NotExecuted") && props.isDirty &&
    <HvButton category="ghost" startIcon={<Save />} aria-label="Save" onClick={handleSaveClick}>Save Draft</HvButton>}
    <SnackBarView
        openSnack={openSnack}
        handleSnackClose={handleSnackClose}
        snackMessage={snackMessage}
        variant={variant}
    />
  </>);
};

export default SaveDraftView;