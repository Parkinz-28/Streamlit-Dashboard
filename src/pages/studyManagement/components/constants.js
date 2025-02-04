// task table columns
export const columns = [
  {
    header: "Name",
    accessor: "name",
  },
  {
    header: "Configuration",
    accessor: "configuration",
  },
  {
    header: "Environment",
    accessor: "environment",
  },
  {
    header: "Version",
    accessor: "version",
  },
  {
    header: "Revision",
    accessor: "revision",
  },
  {
    header: "State",
    accessor: "state",
  },
];

export const DEFAULT_EXECUTABLE_TYPE = "CLI";
export const TASK_STATUS = {
  Active : "Active",
  Decommissioned : "Decommissioned",
}
export const GET_EXECUTABLES_LIST_ENDPOINT = "/api/Executable/GetExecutableList";