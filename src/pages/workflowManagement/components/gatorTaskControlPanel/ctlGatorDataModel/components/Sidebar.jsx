import React from "react";
import { useSelector } from "react-redux";
import { css } from "@emotion/css";
import { theme } from "@hitachivantara/uikit-react-core";

const styles = {
  sidebar: css({
    width: "18%",
    backgroundColor: theme.colors.atmo1,
    borderRight: `1px solid ${theme.colors.atmo4}`,
    padding: "10px",
    overflowY: "auto",
  }),
  item: css({
    padding: "10px",
    marginBottom: "5px",
    border: "none",
    fontWeight: "600",
    borderRadius: "4px",
    cursor: "pointer",
    transition: "background-color 0.3s",
    "&:hover": {
      backgroundColor: theme.colors.atmo2,
    },
  }),
  selectedItem: css({
    backgroundColor: "rgba(23, 117, 224, 0.10)",
    color: "#2064B4",
    fontWeight: "bold",
  }),
};

const Sidebar = ({ selectedColumn, onSelect }) => {
  // Fetch column data from Redux store
  const gatorData = useSelector((state) => state.gatorStore.gatorRenderData);
  const columns = gatorData.columns || [];

  return (
    <div className={styles.sidebar}>
      {columns.map((column, index) => (
        <div
          key={column.key}
          className={`${styles.item} ${
            selectedColumn === column.key ? styles.selectedItem : ""
          }`}
          onClick={() => {
            console.log('Sidebar selected column and index:', column.key, index);
            if (onSelect) onSelect(column, index); // Notify parent about selection
          }}
        >
          {column.sourceDisplayName}
        </div>
      ))}
    </div>
  );
};

export default Sidebar;
