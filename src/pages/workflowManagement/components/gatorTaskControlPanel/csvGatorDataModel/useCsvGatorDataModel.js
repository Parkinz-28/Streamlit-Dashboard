import { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { applySearchOnParametersList } from "@core/utilities/searchDataModelUtilities";

export const useCsvGatorDataModel = (props) => {
  const { readOnly, pulledStatus, nodeType, searchTerm } = props;
  const { t } = useTranslation();

  // Fetch data from Redux store
  const gatorData = useSelector((state) => state.gatorStore.gatorRenderData);
  const parameters = gatorData.parameters || [];
  const columns = gatorData.columns || [];

  // Initialize state with the first column
  const [selectedColumn, setSelectedColumn] = useState(
    columns.length > 0 ? columns[0] : null
  );
  const [selectedColumnIndex, setSelectedColumnIndex] = useState(0);


  const transformedColumns = columns.map((col, index) => ({
    id: col.key,
    label: col.sourceDisplayName,
  }));

  // Handle column selection from HvVerticalNavigationTree
  const handleColumnSelect = (data) => {
    const selectedItem = columns.find((col) => col.key === data.id);
    if (selectedItem) {
    setSelectedColumn(selectedItem);
    setSelectedColumnIndex(transformedColumns.findIndex((item) => item.id === data.id));
    console.log('Selected column and index passed to CsvGatorDataModel:', selectedItem, data.id);
  }}

  // Filter parameters based on the search term
  const filteredParams = useMemo(() => {
    return applySearchOnParametersList(parameters, searchTerm, nodeType);
  }, [parameters, searchTerm]);

  return {
    t,
    selectedColumn,
    selectedColumnIndex,
    handleColumnSelect,
    transformedColumns,
    filteredParams,
    parameters,
    searchTerm,
    readOnly,
    pulledStatus,
    nodeType,
  };
};
