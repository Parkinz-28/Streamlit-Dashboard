// export const PI = 3.14159;
export const INF = "Inf";
export const NEGATIVE_INF = "-Inf";
export const INVALID = "invalid";
export const EMPTY_VALUE = "";
export const SHORT_NAME_SCHEMA = "shortName";
export const NAME_SCHEMA = "name";
export const VALID = "valid";
export const ERROR = "error";
export const SUCCESS = "success";
export const SNACKBAR_AUTO_HIDE_DURATION = 6000;
export const MAX_CHAR_CTRL_PANAL_INPUT = 6;
export const CLICK_AWAY = "clickaway";
export const DESCRIPTION = "description";
export const INFO = "info";
export const STATION_NAME_SCHEMA = "stationName";
export const STATION_ENVIRONMENT_SCHEMA = "stationEnvironment";
export const STATION_CONFIGURATION_SCHEMA = "stationConfiguration";
export const ONSHORE = "On-Shore";
export const MAX_TAGS = 3;
export const ROLE_ACCESS_APPLICATION = "Application";
export const ROLE_ACCESS_STUDY = "Study";
export const PROJECT = "Project";
export const PROGRESS = "progress";
export const FAIL = "fail";
export const SIMPLE_POPPER = "simple-popper";
export const ACTIVE = "ACTIVE";
export const ARCHIVED = "ARCHIVED";

export const FILTER_SELECTION_LIST = "filterSelectionList";
export const DATE = "Date";
export const TASK = "TASK";
export const FLIP = "flip";
export const RIGHT_START = "right-start";
export const VIEWPORT = "viewport";
export const ARCHIVE = "Archive";
export const UNARCHIVE = "unarchive";
export const DROPDOWN = "Dropdown";
export const STUDY = "Study";
export const EDIT = "Edit";

export const DELETE = "Delete";
export const OUTPUT = "Output";


export const ROLE_PRIVILEGES = {
  CREATE_PUBLIC_PROJECT: "CREATE_PUBLIC_PROJECT",
  EDIT_WORKSPACE: "EDIT_WORKSPACE",
  VIEW_ALL_PROJECTS: "VIEW_ALL_PROJECTS",
  CREATE_PUBLIC_TEMPLATE: "CREATE_PUBLIC_TEMPLATE",
  EDIT_PROJECT: "EDIT_PROJECT",
  APPROVE_REJECT_VISIBILITY_REQUEST: "APPROVE_REJECT_VISIBILITY_REQUEST",
  VIEW_ALL_PRIVATE_TEMPLATES: "VIEW_ALL_PRIVATE_TEMPLATES"
};
export const DROPDOWN_MENU = "DROPDOWN_MENU";
export const PROJECT_DATE = "date";
export const PERMISSION_ERROR = "permission-error";
export const EDIT_PROJECT = "editProject";
export const PROJECT_INFO = "projectInfo";
export const ENTER = "Enter";
export const ESCAPE = "Escape";
export const MID = "mid";
export const SMALL = "small";
export const BIG = "big";
export const PARAMETER = "Parameter";
export const NODES = "nodes";
export const PROPS = "props";
export const GROUP = "Group";
export const BIND_TASK = "task";
export const BIND_PARAM = "parameter";
export const BIND_VALUE = "boundValue";
export const EMPTY_VAL = "null";
export const DUPLICATE_PROJECT = "duplicateProject";
export const TASK_STATUS_FAILED = "Failed";
export const NODE_TEXT = "text";
export const NODE_TASK = "task";
export const ROWS = {
  ONE_ROW: 1,
  TWO_ROW: 2,
  THREE_ROW: 3,
  FOUR_ROW: 4,
};
export const DROP_EFFECT = "move";
export const GUIUNIT = "guiunit";
export const VALUE = "value";
export const OBJECT = "object";
export const CHECKBOX = "Checkbox";
export const ORDER = "order";
export const DEFAULT_VALUE = "defaultValue";

export const INPUT = "input";

export const NEXT_NODEID = 1;

export const ERRORS_MESSAGES = {
  Required: "This field is required",
  InvalidInput: "Invalid Input type",
  InvalidInputArrester: "Invalid input type. Regenerate Arrester Table.",
  RangeMismatch: [
    "The value should not be less than [MIN]",
    "The value should not be greater than [MAX]",
    "Value should not be equal to [VALUE]",
  ],
  DimensionMismatch: "Dimensions mismatch",
  InvalidVector: "Invalid vector",
  UniqueAliasName: "Alias name should be unique",
};

export const DEFAULTVECTORTABNAME = "tabName1";
export const BINDING = "binding";
export const FLOAT = "float";
export const TEXTBOX = "Textbox";
export const COMPLEX = "complex";
export const STRING = "string";
export const BLUR = "Blur";
export const DOWNLOAD_ASSETS = "DownloadAssets";
export const EXPORT_TO_CSV = "ExporttoCSV";
export const MAX_TASK_DESCRIPTION_LENGTH = 35;
export const MAX_TASK_NAME_LENGTH = 30;
export const MAX_CHAR_BINDING_INPUT = 15;
export const ID = "id";
export const EXPAND = "expand";
export const PAN = "pan";
export const DRAFT_NODE = "Draft";
export const INVALID_INPUT = "Enter parameter values";
export const INVALID_PARAMETER = "Select Parameter";
export const INVALID_VECTORS =
  "Invalid - vectors/matrices are not allowed as inputs";
export const VECTOR_VALUE_UNIQUE = "The vector values should be unique.";
export const BINDING_UNIQUE_VECTOR_VALUE =
  "Duplicate data-binding sources found.";
export const PATH = "path";
export const INVALID_NUMBER = "Invalid number";
export const SOURCEVALUE = "sourceValue";
export const SOURCEUNIT = "sourceUnit";
export const SOURCENODEID = "sourceNodeId";
export const ALIAS_START = "[[";
export const ALIAS_END = "]]";
export const DEFAULT_ALIAS = "V1";
export const ALIAS_PREFIX = "V";
export const UNDEFINED = "undefined";
export const EMPTY_VECTOR_VALUES =
  "Some vectors are empty. Results may vary after dependency task(s) are recalculated.";
export const MAX_TEXT_LIMIT = 1000;


export const DROPDOWN_VERSION = "dropDownVersion";
export const SIPL = "SIPL";
export const LIPL = "LIPL";
export const currentSharingParamkeys = [
  "ArresterType",
  "columnsSIPL",
  "CordCurrentSIPL",
  "energyFactor",
];
export const GETARRESTERTABLE_URL_ENDPOINT = "/v1.4/r1.0.0/ArresterTable";
export const GETEXPORTTOCSV_URL_ENDPOINT =
  "/ExportParamInfoToCSV/ExportParamInfoToCSV";
export const FORMULA_VALUE_TOOLTIP = 8;
export const MIN_CHAR_INPUT_LIMIT_DMT = 10;

export const CURRENTSHARE_URL = "/v1.4/r1.0.0/CurrentShare";
export const ENERGYFACTOR = "energyFactor";
export const DUPLICATES_NOT_ALLOWED =
  "Duplicate variable names are not allowed";
export const REACHED_MAX_NAME_LENGTH =
  "Variable name must be 1 and 30 characters long";
export const INVALID_CHARACTERS = "Invalid characters";
export const ENTER_VARIABLE_NAME = "Enter Variable Name";
export const SQUARE_BRACKET_START = "[";
export const SQUARE_BRACKET_END = "]";
export const TILDE = "~";
export const MISSING_VARIABLE = "Missing variable";
export const INVALID_SYNTAX = "Invalid syntax";
export const STUDY_MCP = "MCP";
export const MAX_KEYWORD = "max";
export const MIN_KEYWORD = "min";
export const SQRT_KEYWORD = "sqrt";
export const CONFIG_TYPE = "ConfigType";
export const AGGREGATOR = ["aggregator", "Aggregator"];
export const INTEGRATOR = ["integrator", "Integrator"];
export const PRELIMINARY = "Preliminary";
export const APPROVED = "Approved";
export const CUSTOM = "Custom";
export const PIPE = "|";
export const COMMA = ",";
export const SIPLANDLIPLINITIALSTATE = {
  formula: null,
  value: null,
  errors: null,
};
export const NULL_BINDING = "Data binding values missing";
export const INVALID_VARIABLE_NAME = "Invalid variable name";
export const REQUIRED = "Required";
export const SINGLE_SPACE = " ";
export const UNDER_SCORE = "_";
export const CURRENT = "Current";
export const OUTDATED = "Outdated";
export const NAME = "Name";
export const GRIDSTAR_APP_INSIGHTS = "GRIDSTAR_APP_INSIGHTS";


export const TEXT_NODE_FONT_SIZE = "textNodeFontSize";
export const DOT = ".";
export const EVENTS = [
  "mousedown",
  "mousemove",
  "keypress",
  "scroll",
  "touchstart",
  "click",
  "load",
];
export const SESSION_EXPIRY_DURATION = 60;
export const MINUTES_PER_HOUR = 60;
export const MILLI_SECONDS = 1000;
export const GENERAL_INPUTS = "general_inputs";
export const ERROR_CODE_NO_ACCESS = "/401";
export const SORTING_PREFERENCE = "Sorting Preference";
export const MAX_TASK_LENGTH = "32";
export const ISEXPAND = "isExpand";
export const CELL = "Cell";
export const ENERGYCOL = "EnergyCol";
export const ORIGINAL = "original";
export const ARROWDOWN = "ArrowDown";
export const ARROWUP = "ArrowUp";
export const MODEL_KEYS = {
  Group: "Group",
  Parameter: "Parameter",
  Property: "Property",
  TextBox: "Textbox",
  ValidationRules: "validation_rules",
  isEnabled: "isEnabled",
  Errors: "errors",
  isBinding: "isBinding",
  TolPctMin: "tolPctMin",
  TolPctMax: "tolPctMax",
  rules: "rules",
  useMultipleParameters: "useMultipleParameters",
  isFormulaGenerated: "isFormulaGenerated",
  isVectorGenerated: "isVectorGenerated",
  value: "value",
  path: 'path',
  uniqueDisplayName: "uniqueDisplayName",
  ValueType: "value_type"
};
export const TSEMODEL_KEYS = {
  OUTDOOR: "outdoor_conditions",
  OUTDOOR_PARAMETERS: ["maxi_temp", "maxi_24h_avg_temp", "mini_temp"],
  INDOOR: "indoor_equipment_station",
  MAIN_CIRCUIT: "main_circuit_condition",
  INDOOR_ENV_TYPE: "indoor_env_type",
  INDOOR_ENV_TYPEDAT: "indoor_env_typedat",
  ROOM_HALL: "room_hall",
  ROOM_HALL_NAME: "room_hall_name",
  ROOM_HALL_NAMEDAT: "room_hall_namedat",
  ROOM_HALL_CONDITION: "room_hall_condition",
  CUSTOM_ROOM_HALL_NAME: "custom_room_hall_name",
  MATURITYDAT: "maturitydat",
  CUSTOM: "Custom",
  PRELIMINARY: "Preliminary",
  BASE: "Base",
  NOT_APPLICABLE: "N/A",
  DEFAULT_VALUE: "defaultValue",
  ACTIONS_ADD_ENABLED: 'actions.add.isEnabled',
  OUTDOOR_RULES_TEMPLATE: 'outDoorRulesTemplate'
}
export const CORDCURRENTSIPL = "CordCurrentSIPL";
export const COLUMNSIPL = "columnsSIPL";
export const PROJECT_UNIQUENESS_CHECK = "Project name already exists";
export const DCOV = "DCOV";
export const GETEXPORTCANVAS_END_POINT =
  "/ExportCanvasToExcel/ExportCanvasToExcel";
export const DAT = "dat";
export const UNINITIALISED = "Uninitialized";
export const NAMEWITHTYPE = "NameWithType";
export const SAVE_TEMPLATE = "SAVE_TEMPLATE";
export const DELETE_VERSIONS = "DELETE_VERSION";
export const EXPORT_CANVAS = "ExportCanvas";
export const ERRORS = "errors";
export const DOWNLOAD_TEXT = "download";
export const HIDDEN_TEXT = "hidden";
export const CONTENT_TYPE = "application/octet-stream";
export const Arrester_Table_First_Step = "first";
export const Arrester_Table_Second_Step = "second";
export const BlankCanvas = "Blank Canvas";
export const String = "String";
export const Horizontal = "horizontal";
export const Vertical = "vertical";
export const RANGE_CHECK = "RangeCheck";
export const EXCLUDE_FROM_EXPORT = "excludeFromExport";
export const EventType = {
  Blur: "blur",
  Submit: "submit",
  onChange: "onchange"
};
export const CIRCULAR_CONNECTION = "circularConnection";
export const PRIVATE = "Private";
export const ORIGINS = {
  input: "input",
  output: "output",
};
export const UC = "Uc";
export const CCOV = "CCOV";
export const MANDATORY_PARAMETER_ARRESTER = [UC, CCOV];
export const SOURCE_NODE_UNDEFINED_MSG =
  "Data binding source is missing/deleted";
export const ON_CANCEL_CONFIMATION_MESSAGE = "OnCancelConfimationMessage";
export const CONFIRMATION = "Confirmation";


export const ARRESTERTYPE = "ArresterType";
export const GETEXPORTGATORTABLE_END_POINT =
  "/ExportGatorTablesToExcel/ExportGatorTablesToExcel";
export const RESTRICTED = "Restricted";
export const EXPORT_TABLE_TO_EXCEL = "ExportTableToExcel";
export const MARKSUCCESS = "Success";
export const DOUBLEDASH = "--";
export const EXPRESSION = "expression";
export const VARIABLE = "variable";
export const ARRESTER_INFO = "arrester_info";
export const ALIAS_NAME = "AliasName";
export const FORMULA_SPLITTING_SYMBOL = {
  add: "+",
  subract: "-",
  multiply: "*",
  divide: "/",
  square: "^",
  comma: ",",
  openingCurlyBracket: "(",
  closingCurlyBracket: ")"
};
export const ADDPARAMSEC = "AddParamSec";
export const GET_TSE_TABLE_END_POINT = "/ExportMCANodesToExcel/ExportMCANodesToExcel";
export const isenabled = "isenabled";
export const isrequired = "isrequired";
export const options = "options"
export const FORMULA = "formula";
export const VARIABLES = "variables";
export const ARRESTERTABLE = "Arrester_Table";
export const TSE_ICON_PREFIX = "TSEICON";
export const BLUE_ICON_PREFIX = "BLUE";
export const MAIN_CIRCUIT_CONDITION = "Main Circuit equipment condition";
export const ROOM_CONDITION = "Room Condition";
export const BINDING_ICON_ARRESTER_GROUP_KEY = [UC, CCOV, DCOV];
export const IS_LOGGED_IN = 'isLoggedIn';
export const ARRESTER_BLOCK_SELECTION = "Selected arrester block combination";
export const BOOLEAN = "boolean";
export const PROJECT_HISTORY = "Project History";
export const VERSION_HISTORY = "versionHistory";
export const TASK_HISTORY = "taskHistory";
export const NO_TAG = "No Tag";
export const COPY_NODE = "copyNode";
export const STATION_SELECTION = "stationSelection";


export const BEFORE_UNLOAD = "beforeunload";
export const MULTI_SELECTION = 'multiSelection';
export const DEFAULT_STATION = "S1";
export const COPY = "copy";
export const TEMPLATE = "template";
export const BLANK = "blank";
export const COUNTRY = "country_name";
export const SITE = "station_name";
export const CONFIGURATIONNAME = "configuration_name";
export const ENVIRONMENT = "environment_name";
export const PROJECT_CREATED = "PROJECT_CREATED";
export const DUPLICATE_PROJECT_CREATED = "DUPLICATE_PROJECT_CREATED";
export const FALSE = "false";
export const CANVAS_OBSOLETE_WARNING = 'Canvas is obsolete';
export const EXPRESSIONFORMULA = "expressionFormula";
export const HISTORY = "history";
export const TASK_CREATED = "TASK_CREATED";
export const GATOR_CREATED = "GATOR_CREATED";
export const SAVE_DRAFT = "SAVE_DRAFT";
export const DISCARD_DRAFT = "DISCARD_DRAFT";
export const CALCULATED = "CALCULATED";
export const NEW_CALCULATION = "NEW_CALCULATION";
export const HARMONICS_FILE_EXT = [".h5", ".mat"];
export const PARAMETER_KEY_MAX = "m-max";
export const PARAMETER_KEY_MIN = "m-min";
export const PARAMETER_KEY_STEP = "mstep";
export const PARAMETER_KEY_Q = "Q";
export const PARAMETER_KEY_P = "P";
export const VALIDATION_ERROR = "Validation error";
export const SKIPPED_PARAMS_REASON = {
  invalidSourceParam: "Source or target parameter is missing",
  invalidTargetParam: "Source or target parameter is missing",
  incompatible: "Source and target parameter types are incompatible",
  invalidUIType: "Checkbox and dropdown bindings are not supported",
  incompatibleDataType: "Source or target data type is not supported for data binding"
};
export const NUMBER = "number";
export const COPYPREVIOUSVERSIONID = "copy-previous-version";
export const CREATEFROMTEMPLATEID = "create-from-template";
export const CREATEFROMBLANKID = "create-from-blank";
export const WORKSPACE = "WORKSPACE";
export const DELETE_MULTIPLE_TASK = "deleteMultipleTask";
export const WORKSPACE_PUBLISHED = "WORKSPACE_PUBLISHED";
export const WORKSPACE_CREATED = "WORKSPACE_CREATED";
export const WORKSPACE_EDITED = ["WORKSPACE_EDITED", "RENAME_NODE", "CHANGED_NODE_POSITION", "ADD_TASK_NODE", "CHANGED_NODE_STATION_TAG", "TASK_NODE_ADDED", "TEXT_NODE_ADDED", "TEXT_NODE_CHANGED", "COPY_NODE", "DELETE_NODE", "WORKSPACE_DELETED"];
export const MARK_COMPLETED = "MARK_AS_COMPLETED";
export const COPYVERSION = "COPY_VERSION";
export const DUPLICATEPROJECT = "DUPLICATE_PROJECT";
export const UP = "UP";
export const RIGHTARROW = "RIGHTARROW";
export const DISABLED = "DISABLED";
export const BINDINGDOTTED = "BINDINGDOTTED";
export const COPY_PASTE_NODE = "copy paste node";
export const STATION_ENVIRONMENT_ZERO = "stationEnvironment0";
export const STATION_CONFIGURATION_ZERO = "stationConfiguration0";
export const MCA = "MCA";
export const PREFIX_OUTPUT = "output_";
export const SELECTED_VERSION = "selectedVersion";
export const NO_STORAGE_VERSION = "0";
export const BANNER_VARIENT_MAP = {
  Info: 'default',
  Danger: 'error'
}
export const URL_PROJECT = '/project';
export const DEFAULT = "default";
export const INFO_TYPE = "Info";
export const DELETE_NODE_END_POINT = "/ExpressionEvaluationWrapper/DeleteMultiNodeWithBinding";

//Format
export const ZIP_FORMAT = ".zip";
export const NEW_VERSION = "newVersion";
export const MSAL_LOCAL_STORAGE = "localStorage"
export const ARCHIVED_PROJECTS = "Archived Projects";
export const EXIT_PROJECT = "LeaveProject";
export const OWNER_DESCRIPTION = "Owner has all the access of editor and can also edit project level elements such as configuration, members, stage etc.";
export const EDITOR_DESCRIPTION = "Editor can edit study canvases, calculate, publish etc.";
export const VIEWER_RESTRICTION = "Viewer can only view project and study canvases.";
export const GET_ALL_PROJECT_ROLES_SUGGESTION_ENDPOINT = "/GridstarUser/GetAllGridStarUsers";



export const MEMBERS_LIST_UPDATED = "MEMBERS_LIST_UPDATED"
export const MEMBER_LEFT = "MEMBER_LEFT";
export const NODE_UPGRADE = "Node_Upgrade";
export const IS_EXPANDED = "is_Expanded";
export const IS_EXPANDED_PINNED = "expandedPinned";
export const IS_EXPANDED_ALL = "expandedAll";
export const IS_EXPANDED_ASSIGNED = "expandedAssigned";
export const IS_EXPANDED_ALL_ARCHIVED = "expandedAllArchived";
export const OWNER = "Owner";
export const EDITOR = "Editor";
export const VIEWER = "Viewer";
export const ROLE_DESC = "role_desc";
export const PROJECT_ROLE = "project_role";
export const OK = "OK";
export const PROJECTROLEDROPDOWN = "projectRole";
export const ROLEDESCRIPTIONVALUE = "roleDescription";
export const ALPHABATICAL = "Alphabetical";
export const RECENT = "Recent"
export const ONE_OWNER_ERROR = "Ensure the project has at least one owner";
export const PROJECT_REQUEST_STATUS = "project_request_status";
export const PENDING_APPROVAL = "PendingApproval";
export const EDIT_BANNER_SETTINGS = 'EDIT_BANNER_SETTINGS';
export const TEMPLATE_SORT_PREFERENCE = "templateSortPreference";
export const PENDING_VISIBILITY = ['Pending Public', 'Private'];
export const PUBLIC = "Public";
export const DELETE_TEMPLATE_POPUP = "templateMoreDelete";
export const EDIT_TEMPLATE_POPUP = "templateMoreEdit";
export const INCOMPATIBLE_DATA_TYPE = 'incompatibleDataType';
export const COPY_NODES = "copy";
export const ERROR_CIRCULAR_CONNECTION = "Circular reference detected";
export const VISIBILITY_DATA = [{ label: "Public", selected: false }, { label: "Private", selected: false },
{ label: "Pending Public", selected: false }, { label: "Pending Private", selected: false }];
export const VISIBILITY = "visibility";
export const ROLE_CHANGE_MESSAGE = "Your role has changed. The page has been refreshed to show the updated permissions.";
export const ROLE_REMOVE_MESSAGE = "You were removed from the project. The page has been refreshed to show the updated permissions.";
export const SYNC_GRID_STAR_USER_ROLES = "/GridstarUser/SyncGridstarUserRoles";
export const SYNC_ROLE_INTERVAL = 10 * 60 * 500; //5 min
export const PENDING_PUBLIC = 'Pending Public';
export const APPROVAL_VISIBILITY_ACTIONS = ["VISIBILITY_REQUEST_CREATED", "VISIBILITY_REQUEST_APPROVED", "VISIBILITY_REQUEST_REJECTED", "VISIBILITY_REQUEST_CANCELLED"];
export const ERROR_CODE_NOT_FOUND = "/404";
export const TASK_STATUS_DUPLICATE = "duplicate";
export const NULL = "NULL";
export const CURRENTSTATUS = "current_status";
export const TASK_STATUS_METADETA = "metadata";
export const PENDING = "Pending";
export const REJECTED = "Rejected";
export const WHITE_ICON_PREFIX = "WHITE";
export const NEW_TABLE = "New";
export const DISCONTINUE_TABLE = "Discontinued";
export const COLLECTOR = "COLLECTORCUSTOM";
export const MERGER = "MERGERCUSTOM";
export const STAIONINSTANCED = "StationInstanced";

export const INDEX_MATCH = "IndexMatch";
export const MIN_REVISION_NUMBER = '1.0.0';
export const RESET = "RESET";
export const aliasPrefixMap = {
  'V': 'aliases',
  'N': 'nodeAliases',
}
export const TSE_CONTROL_PANEL = "tseControlPanel";

export const FORMULA_VARIABLE_INPUT_ID = "formula-variable-input";
export const UN_INITIALIZED_STATES = [
  "Uninitialized",
  "NotSaved",
  "CopiedNotSaved",
  "New",
];
export const CALCULATE = "Calculate";
export const RECALCULATE = "Recalculate";
export const CONTEXT_CLICKED_FLAG = "contextClicked";
export const TASK_UPGRADE_TYPE = ["Discontinued", 'New', 'Add', 'Upgrade'];
export const PROJECTS = "Projects"
export const CUSTOM_PARAMS = ["V500A", "V10kA", "UrefN", "Ucmax", "UrefdcN", "CCOVmax"];
export const TASK_AND_GATOR_UPGRADE_ACTIONS = ["AGGREGATOR_DISCONTINUED", "AGGREGATOR_UPGRADED", "AGGREGATOR_ADDED",
  "TASK_UPGRADED"];
export const TASK_AND_GATOR_UPGRADE = {
  AGGREGATOR_DISCONTINUED: "Deleted (discontinued)",
  AGGREGATOR_UPGRADED: "Upgraded",
  AGGREGATOR_ADDED: "Added (new)",
  TASK_UPGRADED: "Upgraded"
}
export const CSS_MMNT_CONFIG = {
  value: { width: 209 },
  guiUnit: { width: 90 },
  empty: { width: 32 }
};
export const NODESELECTOR = "NodeSelector";
export const OneDimension = '1D';
export const TwoDimension = '2D';

export const SETTINGS_LINKS = {
  REPORT_ISSUE: "Report Issue or Suggestion",
  CHANGE_ACCESS: "Change Access Level",
  DOCUMENTATION: "Documentation",
  WHATS_NEW: "What's New"
};

// export const GENERAL = "General";
// export const MAX_TASK_DRAWER_NAME_LENGTH = 23;
// export const DELETE_EDIT_PUBLIC_TEMPLATE = "DELETE_EDIT_PUBLIC_TEMPLATE";
// export const MCA_OFF = "Environment-MCA Off-Shore";
// export const MCA_ON = "Environment-MCA On-Shore";
// export const TSE_CONTROL_PANEL = "tseControlPanel";
// export const MIN_CHAR_OUTPUT_LIMIT_DMT = 20;
// export const DUPLICATE = "Duplicate";
// export const COMPLETED = "COMPLETED";
// export const ASYMMETRICAL = "Asymmetrical";
// export const SYMMETRICAL = "Symmetrical";
// export const CONFIGURATION = "Configuration";
// export const COMPONENT_NAME = "Component Name";
// export const TARGET = "target";
// export const DELETE_NODE = "DeleteNodeTitle";
// export const DELETE_COLUMN = "Delete Column";
// export const FILE_PROCESSING = "FileProcessing";
// export const PREINSERTION_RESISTOR_TASKID = 29;
// export const CONVERTER_REACTOR_TASKID = 30;
// export const SMOOTHING_REACTOR_SYMMETRICAL_TASKID = 31;
// export const SMOOTHING_REACTOR_ASYMMETRICAL_TASKID = 32;
// export const SMOOTHING_REACTOR_NEUTRAL_TASKID = 33;
// export const DC_DISCONNECTOR_POLES_TASKID = 34;
// export const DC_DISCONNECTOR_NEUTRAL_TASKID = 35;
// export const VALVE_ARM_TASKID = 36;
// export const AC_BUS_TASKID = 37;
// export const CONVERTER_AC_BUS_TASKID = 38;
// export const CONVERTER_VALVE_BUS_TASKID = 39;
// export const CONVERTER_DC_BUS_TASKID = 40;
// export const DC_POLE_TASKID = 41;
// export const DC_CABLE_TERMINATION_TASKID = 42;
// export const PH_PH_VOLTAGE_TASKID = 43;
// export const PRIVILEGES = {
//   APPLICATION: {
//     ASSIGN_APP_ROLES: "ASSIGN_APP_ROLES",
//     ASSIGN_PROJECT_ROLES: "ASSIGN_PROJECT_ROLES",
//     ASSIGN_STUDY_ROLES: "ASSIGN_STUDY_ROLES",
//     EDIT_PROJECT_STATUS: "EDIT_PROJECT_STATUS",
//     EDIT_RESOURCE: "EDIT_RESOURCE",
//     EDIT_WORKSPACE: "EDIT_WORKSPACE",
//     NEW_PROJECT: "NEW_PROJECT",
//     NEW_RESOURCE: "NEW_RESOURCE",
//     NEW_STUDY: "NEW_STUDY",
//     EDIT_STUDY: "EDIT_STUDY",
//     NEW_STUDY_GROUP: "NEW_STUDY_GROUP",
//     EDIT_STUDY_GROUP: "EDIT_STUDY_GROUP",
//     NEW_WORKSPACE: "NEW_WORKSPACE",
//     REVOKE_APP_ROLES: "REVOKE_APP_ROLES",
//     REVOKE_PROJECT_ROLES: "REVOKE_PROJECT_ROLES",
//     REVOKE_STUDY_ROLES: "REVOKE_STUDY_ROLES",
//     VIEW_ALL_DATA: "VIEW_ALL_DATA",
//   },
//   PROJECTS: {
//     ASSIGN_PROJECT_ROLES: "ASSIGN_PROJECT_ROLES",
//     EDIT_PROJECT_STATUS: "EDIT_PROJECT_STATUS",
//     EDIT_WORKSPACE: "EDIT_WORKSPACE",
//     NEW_WORKSPACE: "NEW_WORKSPACE",
//     REVOKE_PROJECT_ROLES: "REVOKE_PROJECT_ROLES",
//   },
//   STUDIES: {
//     EDIT_STUDY: "EDIT_STUDY",
//     EXECUTE_TASK: "EXECUTE_TASK",
//     ASSIGN_STUDY_ROLES: "ASSIGN_STUDY_ROLES",
//     EDIT_RESOURCE: "EDIT_RESOURCE",
//     NEW_RESOURCE: "NEW_RESOURCE",
//     NEW_STUDY_GROUP: "NEW_STUDY_GROUP",
//     EDIT_STUDY_GROUP: "EDIT_STUDY_GROUP",
//     REVOKE_STUDY_ROLES: "REVOKE_STUDY_ROLES",
//   },
// };
// export const USERS = "Users";
// export const MEMBER = "member";
// export const EXECUTION = "Execution Settings";

