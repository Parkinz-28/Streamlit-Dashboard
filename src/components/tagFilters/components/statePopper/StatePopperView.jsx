import { useTranslation } from "react-i18next";
import { makeStyles } from "@mui/styles";
import {
  HvButton,
  HvPanel,
  HvList,
  HvGrid,
} from "@hitachivantara/uikit-react-core";
import useStatePoppers from "./useStatePoppers";
import { v4 as uuidv4 } from 'uuid';

const useStyles = makeStyles((theme) => ({
  buttonsGroup: {
    display: "flex",
    gap: "10px",
    marginTop: "10px",
  },
  tagList: {
    maxHeight: "220px",
    overflowY: "auto",
    padding: 4,
  },
  topContainer: {
    maxHeight: "170px",
    overflowY: "auto",
  },
  listStyle:{
    "& .HvIsFocused":{
      boxShadow: "none"
    }
  }
}));

const StatePopperView = ({
  setShowContextMenu,
  applyFilterData,
  setApplyFilterData,
  setAnchorEl,
  data,
  setApplyHandler,
  setFilterGroupOpen,
}) => {
  const { t } = useTranslation();

  const {
    stateClearData,
    stateApplyFilter,
    temporaryArray,
    setTemporaryArray,
    checkBoxFlag
  } = useStatePoppers({
    setShowContextMenu,
    applyFilterData,
    setApplyFilterData,
    setAnchorEl,
    data,
    setApplyHandler,
    setFilterGroupOpen,
  });

  const pageStyles = useStyles();
  const uid = uuidv4();
  return (
    <HvPanel className={pageStyles.tagList}>
      <HvGrid className={pageStyles.topContainer}>
        <HvList
          multiSelect
          useSelector
          selectable
          values={temporaryArray}
          key = {uid}
          onChange={(evt) => {
            setTemporaryArray(evt);
          }}
          className={pageStyles.listStyle}
        ></HvList>
      </HvGrid>
      <HvGrid className={pageStyles.buttonsGroup}>
        <HvButton category="secondary" onClick={() => stateClearData()}>
          {" "}
          {t("Clear")}
        </HvButton>
        <HvButton disabled={checkBoxFlag === undefined} category="primary" onClick={() => stateApplyFilter()}>
          {" "}
          {t("ApplyFilter")}
        </HvButton>
      </HvGrid>
    </HvPanel>
  );
};

StatePopperView.propTypes = {};

export { StatePopperView };
