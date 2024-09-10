export const PI = 3.14159;
export const INF = "Inf";
export const NEGATIVE_INF = "-Inf";
export const INVALID = "invalid";
export const EMPTY_VALUE = "";
export const SHORT_NAME_SCHEMA = "shortName";
export const NAME_SCHEMA = "name";
export const DISPLAY_NAME_SCHEMA = "displayName";
export const SYSTEM_NAME_SCHEMA = "systemName";
export const VALID = "valid";
export const ERROR = "error";
export const SUCCESS = "success";
export const SNACKBAR_TRANSITION_DURATION = 300;
export const SNACKBAR_AUTO_HIDE_DURATION = 6000;
export const MAX_CHAR_CTRL_PANAL_INPUT = 6;
export const CLICK_AWAY = "clickaway";
export const DESCRIPTION = "description";
export const CLOSE = "close";
export const INFO = "info";
export const MEMBER = "member";
export const STATION_NAME_SCHEMA = "stationName";
export const STATION_COUNTRY_SCHEMA = "stationCountry";
export const STATION_ENVIRONMENT_SCHEMA = "stationEnvironment";
export const STATION_CONFIGURATION_SCHEMA = "stationConfiguration";
export const ONSHORE = "On-Shore";
export const STATE_SCHEMA = "state";
export const OS_SCHEMA = "operatingSystem";
export const APPLICATION_TYPE_SCHEMA = "applicationType";
export const INPUT_MODEL_SCHEMA = "inputModel";
export const INPUT_CHECK_SCHEMA = "inputCheck";
export const OUTPUT_MODEL_SCHEMA = "outputModel";
export const OUTPUT_CHECK_SCHEMA = "outputCheck";
export const TIMEOUT_SCHEMA = "timeout";
export const MEASURE_SCHEMA = "measure";
export const MAX_TIMEOUT_LIMIT = 2147483647;
export const MAX_DESCRIPTION_LIMIT = 500;
export const MAX_NAME_LIMIT = 60;
export const COMPUTING = "Computing";
export const DATAMODEL = "Data Model";
export const MIN_TIMEOUT_LIMIT = 1;
export const DEFAULT_TIMEOUT_VALUE = "100";
export const MAX_TAGS = 3;
export const ROLE_ACCESS_APPLICATION = "Application";
export const ROLE_ACCESS_STUDIES = "Studies";
export const ROLE_ACCESS_STUDY = "Study";
export const PROJECT_MANAGER = "PROJECT_MANAGER";
export const PROJECT = "Project";
export const EXECUTION = "Execution Settings";
export const PROGRESS = "progress";
export const FAIL = "fail";
export const RESTYPE = "restype=directory";
export const STATE = "State";
export const SEARCH_USERS = "Search Users";
export const SEARCH = "Search";
export const USER_CHECKBOX_GROUP = "User CheckBox Group";
export const SIMPLE_POPPER = "simple-popper";
export const ACTIVE = "ACTIVE";
export const ARCHIVED = "ARCHIVED";
export const COMPLETED = "COMPLETED";
export const DRAFT = "DRAFT";
export const ON_HOLD = "ON_HOLD";
export const FILTER_SELECTION_LIST = "filterSelectionList";
export const TAGS_CONTAINER = "tagsContainer";
export const USERS = "Users";
export const DATE = "Date";
export const TAGS = "Tags";
export const TASK = "TASK";
export const OBJECTS = "objects";
export const FLIP = "flip";
export const RIGHT_START = "right-start";
export const VIEWPORT = "viewport";
export const ROLE_TYPE = "role_type";
export const ON_HOLD_ID = "onHold";
export const RESUME = "resume";
export const ARCHIVE = "Archive";
export const UNARCHIVE = "unarchive";
export const DROPDOWN = "Dropdown";
export const STUDY = "Study";
export const BUTTON = "button";
export const UPLOAD_SPEED = "200000";
export const EDIT = "Edit";
export const DUPLICATE = "Duplicate";
export const DELETE = "Delete";
export const LABEL = "label";
export const VALUETYPE = "valueType";
export const OUTPUT = "Output";
export const PRIVILEGES = {
  APPLICATION: {
    ASSIGN_APP_ROLES: "ASSIGN_APP_ROLES",
    ASSIGN_PROJECT_ROLES: "ASSIGN_PROJECT_ROLES",
    ASSIGN_STUDY_ROLES: "ASSIGN_STUDY_ROLES",
    EDIT_PROJECT_STATUS: "EDIT_PROJECT_STATUS",
    EDIT_RESOURCE: "EDIT_RESOURCE",
    EDIT_WORKSPACE: "EDIT_WORKSPACE",
    NEW_PROJECT: "NEW_PROJECT",
    NEW_RESOURCE: "NEW_RESOURCE",
    NEW_STUDY: "NEW_STUDY",
    EDIT_STUDY: "EDIT_STUDY",
    NEW_STUDY_GROUP: "NEW_STUDY_GROUP",
    EDIT_STUDY_GROUP: "EDIT_STUDY_GROUP",
    NEW_WORKSPACE: "NEW_WORKSPACE",
    REVOKE_APP_ROLES: "REVOKE_APP_ROLES",
    REVOKE_PROJECT_ROLES: "REVOKE_PROJECT_ROLES",
    REVOKE_STUDY_ROLES: "REVOKE_STUDY_ROLES",
    VIEW_ALL_DATA: "VIEW_ALL_DATA",
  },
  PROJECTS: {
    ASSIGN_PROJECT_ROLES: "ASSIGN_PROJECT_ROLES",
    EDIT_PROJECT_STATUS: "EDIT_PROJECT_STATUS",
    EDIT_WORKSPACE: "EDIT_WORKSPACE",
    NEW_WORKSPACE: "NEW_WORKSPACE",
    REVOKE_PROJECT_ROLES: "REVOKE_PROJECT_ROLES",
  },
  STUDIES: {
    EDIT_STUDY: "EDIT_STUDY",
    EXECUTE_TASK: "EXECUTE_TASK",
    ASSIGN_STUDY_ROLES: "ASSIGN_STUDY_ROLES",
    EDIT_RESOURCE: "EDIT_RESOURCE",
    NEW_RESOURCE: "NEW_RESOURCE",
    NEW_STUDY_GROUP: "NEW_STUDY_GROUP",
    EDIT_STUDY_GROUP: "EDIT_STUDY_GROUP",
    REVOKE_STUDY_ROLES: "REVOKE_STUDY_ROLES",
  },
};

export const ROLE_PRIVILEGES = {
  VIEW_SETTING: "VIEW_SETTING",
  EDIT_STUDIES_MEMBER: "EDIT_STUDIES_MEMBER",
  EDIT_EVERYTHING: "EDIT_EVERYTHING",
  CALCULATION: "CALCULATION",
  CREATE_PRIVATE_PROJECT: "CREATE_PRIVATE_PROJECT",
  CREATE_PUBLIC_PROJECT: "CREATE_PUBLIC_PROJECT",
  CREATE_WORKSPACE: "CREATE_WORKSPACE",
  EDIT_WORKSPACE: "EDIT_WORKSPACE",
  DELETE_WORKSPACE: "DELETE_WORKSPACE",
  VIEW_ALL_PRIVATE_PROJECTS: "VIEW_ALL_PRIVATE_PROJECTS",
  VIEW_PUBLIC_PROJECTS: "VIEW_PUBLIC_PROJECTS",
  VIEW_ALL_PROJECTS: "VIEW_ALL_PROJECTS",
  VIEW_WORKSPACE: "VIEW_WORKSPACE",
  VIEW_GENERAL_DATA: "VIEW_GENERAL_DATA",
  VIEW_SELF_PRIVATE_PROJECTS: "VIEW_SELF_PRIVATE_PROJECTS",
  CREATE_PUBLIC_TEMPLATE: "CREATE_PUBLIC_TEMPLATE",
  CREATE_PRIVATE_TEMPLATE: "CREATE_PRIVATE_TEMPLATE",
  DUPLICATE_PROJECT: "DUPLICATE_PROJECT",
  EDIT_PROJECT: "EDIT_PROJECT",
  SAVE_DRAFT: "SAVE_DRAFT",
  DISCARD_DRAFT: "DISCARD_DRAFT",
  NEW_CALCULATION: "NEW_CALCULATION",
  SAVE_AGGREGATOR: "SAVE_AGGREGATOR",
  PUBLISH_STUDY: "PUBLISH_STUDY",
  DELETE_NODE: "DELETE_NODE",
  MANAGE_PROJECT_VISIBILITY: "MANAGE_PROJECT_VISIBILITY",
  TEMPLATE_VISIBILITY: "VIEW_ALL_PRIVATE_TEMPLATES"
};
export const PROJECT_USERS = "PROJECT";
export const DROPDOWN_MENU = "DROPDOWN_MENU";
export const PROJECT_STATE_VERIFICATION = "{DRAFT, ACTIVE, COMPLETED, ON_HOLD}";
export const PROJECT_ARCHIVED = "ARCHIVED";
export const PROJECT_STATES = "states";
export const PROJECT_TAGS = "ProjectTags";
export const PROJECT_DISPLAY_USERS = "users";
export const PROJECT_DATE = "date";
export const PERMISSION_ERROR = "permission-error";
export const EDIT_PROJECT = "editProject";
export const PROJECT_INFO = "projectInfo";
export const EXPORT_GROUP = "Expert Group";
export const TENDER_GROUP = "Tender";
export const EXECUTION_GROUP = "Execution";
export const ENTER = "Enter";
export const ESCAPE = "Escape";
export const FONT_SIZE = "Font Size";
export const MID = "mid";
export const SMALL = "small";
export const BIG = "big";
export const TEXTNODE = "text node";
export const PARAMETER = "Parameter";
export const NODES = "nodes";
export const PROPS = "props";
export const GROUP = "Group";
export const PANEL_HEADER = "panel1bh-header";
export const PANEL_CONTENT = "panel1bh-content";
export const BIND_TASK = "task";
export const BIND_PARAM = "parameter";
export const BIND_VALUE = "boundValue";
export const EMPTY_VAL = "null";
export const DUPLICATE_PROJECT = "duplicateProject";
export const TASK_STATUS_FAILED = "Failed";
export const TASK_STATUS_CALCULATING = "Calculating";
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
export const STAGE = "Stage";
export const UI_TYPE = "ui_type";
export const VALUES = "values";
export const ORDER = "order";
export const DEFAULT_VALUE = "defaultValue";

export const INITIAL_OPERATOR_VALUE = [
  { id: "id-1", label: "*", selected: true },
  { id: "id-2", label: "/", selected: false },
  { id: "id-3", label: "+", selected: false },
  { id: "id-4", label: "-", selected: false },
];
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
export const VECTOR = "vector";
export const COMPLEX = "complex";
export const INVALID_VALUE = "invalid value";
export const STRING = "string";
export const BLUR = "Blur";
export const DOWNLOAD_ASSETS = "DownloadAssets";
export const EXPORT_TO_CSV = "ExporttoCSV";
export const IS_ERROR_MESSAGE = "isErrorMessages";
export const MAX_TASK_DESCRIPTION_LENGTH = 35;
export const MAX_TASK_NAME_LENGTH = 30;
export const MAX_CHAR_BINDING_INPUT = 15;
export const ID = "id";
export const EXPAND = "expand";
export const PAN = "pan";
export const TARGET_UNIT_DEFAULT_VALUE = 1;
export const INFINITY = "Infinity";
export const MMT_TASKID = [4, 52];
export const MINMAXTOLERANCES = "Min/Max and Tolerances";
export const CUSTOM_EDGE = "customEdge";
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
export const SOURCENODEID = "sourceNodeId";
export const ALIAS_START = "[[";
export const ALIAS_END = "]]";
export const DEFAULT_ALIAS = "V1";
export const ALIAS_PREFIX= "V";
export const UNDEFINED = "undefined";
export const COPIEDNOTSAVED = "CopiedNotSaved";
export const EMPTY_VECTOR_VALUES =
  "Some vectors are empty. Results may vary after dependency task(s) are recalculated.";
export const ALIASES = "aliases";
export const MAX_TEXT_LIMIT = 1000;
export const MCPCREEPAGE_ASYMMETRICAL_TASKID = 5;
export const MCPCREEPAGE_SYMMETRICAL_TASKIDS = [6,53];
export const ASYMMETRICAL = "Asymmetrical";
export const SYMMETRICAL = "Symmetrical";
export const URLBLOBIMAGE = "/BlobStorage/DownloadSLDImage";
export const DROPDOWN_VERSION = "dropDownVersion";
export const SIPL = "SIPL";
export const LIPL = "LIPL";
export const AC_DC_ARRESTOR_TASKIDS = [
  7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26,
  27, 28, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76,
];
export const currentSharingParamkeys = [
  "ArresterType",
  "columnsSIPL",
  "CordCurrentSIPL",
  "energyFactor",
];
export const SYMMETRICAL_ASYMMETRICAL_ARRESTER = [
  9, 10, 14, 15, 28, 27, 25, 26, 17, 20, 21, 18, 19, 16, 22, 23, 24,
  57, 58, 62, 63, 76, 75, 73, 74, 65, 68, 69, 66, 67, 64, 70, 71, 72,
];
export const VT_ASYMMETRICAL_ARRESTER = [22, 23];
export const PREINSERTION_RESISTOR_TASKID = 29;
export const CONVERTER_REACTOR_TASKID = 30;
export const SMOOTHING_REACTOR_SYMMETRICAL_TASKID = 31;
export const SMOOTHING_REACTOR_ASYMMETRICAL_TASKID = 32;
export const SMOOTHING_REACTOR_NEUTRAL_TASKID = 33;
export const DC_DISCONNECTOR_POLES_TASKID = 34;
export const DC_DISCONNECTOR_NEUTRAL_TASKID = 35;
export const VALVE_ARM_TASKID = 36;
export const AC_BUS_TASKID = 37;
export const CONVERTER_AC_BUS_TASKID = 38;
export const CONVERTER_VALVE_BUS_TASKID = 39;
export const CONVERTER_DC_BUS_TASKID = 40;
export const DC_POLE_TASKID = 41;
export const DC_CABLE_TERMINATION_TASKID = 42;
export const PH_PH_VOLTAGE_TASKID = 43;
export const OTHER_EQUIPMENTS_TASKIDS = [
  PREINSERTION_RESISTOR_TASKID,
  CONVERTER_REACTOR_TASKID,
  SMOOTHING_REACTOR_SYMMETRICAL_TASKID,
  SMOOTHING_REACTOR_ASYMMETRICAL_TASKID,
  SMOOTHING_REACTOR_NEUTRAL_TASKID,
  DC_DISCONNECTOR_POLES_TASKID,
  DC_DISCONNECTOR_NEUTRAL_TASKID,
  VALVE_ARM_TASKID,
];
export const PH_VOLTAGE_TASKIDS = [
  PH_PH_VOLTAGE_TASKID,
  DC_CABLE_TERMINATION_TASKID,
  DC_POLE_TASKID,
  CONVERTER_DC_BUS_TASKID,
  CONVERTER_VALVE_BUS_TASKID,
  CONVERTER_AC_BUS_TASKID,
  AC_BUS_TASKID,
];
export const GETARRESTERTABLE_URL_ENDPOINT = "/v1.4/r1.0.0/ArresterTable";
export const GETEXPORTTOCSV_URL_ENDPOINT =
  "/ExportParamInfoToCSV/ExportParamInfoToCSV";
export const FORMULA_VALUE_TOOLTIP = 8;
export const MIN_CHAR_INPUT_LIMIT_DMT = 14;
export const MIN_CHAR_OUTPUT_LIMIT_DMT = 20;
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
export const INTAGGNODE = "intAggNode";
export const STUDY_MCP = "MCP";
export const LEFT = "left";
export const RESERVED_KEYWORD_NOT_ALLOWED = "Invalid variable name";
export const MAX_KEYWORD = "max";
export const MIN_KEYWORD = "min";
export const SQRT_KEYWORD = "sqrt";
export const ARRESTER_ASYMMETRICAL = "ASYMMETRICAL";
export const ARRESTER_SYMMETRICAL = "SYMMETRICAL";
export const CONFIG_TYPE = "ConfigType";
export const CONFIGURATION = "Configuration";
export const ENTER_EXPRESSION_NAME = "Enter Expression Name";
export const AC_DC_ARRESTOR_GROUP_IDS = [5, 6];
export const OTHER_EQUIPMENTS_PH_PH_GROUP_IDS = [7, 8];
export const MCP_CREEPAGE_GROUP_ID = [4];
export const AC_ARRESTOR_GROUP_ID = [5];
export const AC_DC_ARRESTER_AND_MCP_CREEPAGE_GROUP_IDS = [
  ...AC_DC_ARRESTOR_GROUP_IDS,
  ...MCP_CREEPAGE_GROUP_ID,
];
export const EMPTY = "empty";
export const BASED = "based";
export const AGGREGATOR = ["aggregator", "Aggregator"];
export const INTEGRATOR = ["integrator", "Integrator"];
export const ARRESTER_TYPE = "Arrester Type";
export const PRELIMINARY = "Preliminary";
export const APPROVED = "Approved";
export const DRAFT_PUBLISH = "Draft";
export const OVERRIDE = "override";
export const CUSTOM = "Custom";
export const PIPE = "|";
export const COMMA = ",";
export const SIPLANDLIPLINITIALSTATE = {
  formula: null,
  value: null,
  errors: null,
};
export const TARGETUNITVALUE = "targetUnitValue";
export const UNIT_CONVERSION = "unit_conversion";
export const NULL_BINDING = "Data binding values missing";
export const INVALID_VARIABLE_NAME = "Invalid variable name";
export const COMMON_CREEPAGE_PARAMETERS = [
  "COV_A",
  "CCOV_CB",
  "CCOV_DB",
  "COV_R",
  "fi",
  "Ucpeak",
  "Uvpeak",
  "UDCpeakripple",
];
export const ARRESTER = "Arrester";
export const MCP_SYMMETRICAL_PARAMETERS = [
  "COV_Ys",
  "COV_V",
  "COV_T",
  "COV_A",
  "CCOV_CB",
  "CCOV_DB",
  "COV_R",
  "fi",
  "Ucpeak",
  "Uvpeak",
  "UDCpeakripple",
];
export const MCP_ASYMMETRICAL_PARAMETERS = [
  "CCOV_E",
  "CCOV_EL",
  "CCOV_EM",
  "CCOV_T",
  "CCOV_V",
  "COV_A",
  "CCOV_CB",
  "CCOV_DB",
  "COV_R",
  "fi",
  "Ucpeak",
  "Uvpeak",
  "UDCpeakripple",
];
export const MCP_CREEPAGE_SYMMETRICAL = "MCP Creepage Calc Symmetrical";
export const MCP_CREEPAGE_ASYMMETRICAL = "MCP Creepage Calc Asymmetrical";
export const REQUIRED = "Required";
export const ARRAY = "array";
export const SINGLE_SPACE = " ";
export const UNDER_SCORE = "_";
export const CURRENT = "Current";
export const OUTDATED = "Outdated";
export const NAME = "Name";
export const GRIDSTAR_APP_INSIGHTS = "GRIDSTAR_APP_INSIGHTS";
export const COMPONENT_NAME = "Component Name";
export const UC = "Uc";
export const CCOV = "CCOV";
export const TEXT_NODE_FONT_SIZE = "textNodeFontSize";
export const DISABLED_ARRESTORS = [11, 14, 15, 59, 62, 63];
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
export const MILLI_SECONDS = 1000;
export const MCP_CALC_TASKIDS = [5, 6];
export const GENERAL_INPUTS = "general_inputs";
export const STATUS = "status";
export const JWT_TOKEN_MESSAGE =
  "JWT claim does not contain x-hasura-allowed-roles";
export const ERROR_CODE_NO_ACCESS = "/401";
export const SORTING_PREFERENCE = "Sorting Preference";
export const MAX_TASK_LENGTH = "32";
export const AC_ARRESTER_PARAMS = ["V500A", "V10kA", "UrefN", "Ucmax"];
export const DC_ARRESTER_PARAMS = ["V500A", "V10kA", "UrefdcN", "CCOVmax"];
export const ISEXPAND = "isExpand";
export const EDGES_ARRAY_AFTER_EDIT = "edgesArrayAfterEdit";
export const SAVE_EDGES_ARRAY = "saveEdgesArray";
export const CELL = "Cell";
export const ENERGYCOL = "EnergyCol";
export const ORIGINAL = "original";
export const MCT_TASKID = 45;
export const DRAG_DROP = "dragDrop";
export const ARROWDOWN = "ArrowDown";
export const ARROWUP = "ArrowUp";
export const ARROWRIGHT = "ArrowRight";
export const ARROWLEFT = "ArrowLeft";
export const ASCENDING = "ascending";
export const DESCENDING = "descending";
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
  OUTDOOR_RULES_TEMPLATE:'outDoorRulesTemplate'
}
export const TARGET = "target";
export const CORDCURRENTSIPL = "CordCurrentSIPL";
export const COLUMNSIPL = "columnsSIPL";
export const PROJECT_UNIQUENESS_CHECK = "project_name_unique_idx";
export const TEMPLATE_UNIQUENESS_CHECK = "template_name_unique_partial_idx";
export const TEMPLATE_PUBLIC_UNIQUENESS_CHECK = "predefined_template_template_name_study_id_key";
export const DCOV = "DCOV";
export const GETEXPORTCANVAS_END_POINT =
  "/ExportCanvasToExcel/ExportCanvasToExcel";
export const DAT = "dat";
export const UNINITIALISED = "Uninitialized";
export const NAMEWITHTYPE = "NameWithType";
export const SAVE_TEMPLATE = "SAVE_TEMPLATE";
export const DELETE_VERSIONS = "DELETE_VERSION";
export const EXPORT_CANVAS = "ExportCanvas";
export const OUTPUT_BINDING = "output";
export const ERRORS = "errors";
export const DOWNLOAD_TEXT = "download";
export const HIDDEN_TEXT = "hidden";
export const CONTENT_TYPE = "application/octet-stream";
export const Arrester_Table_First_Step = "first";
export const Arrester_Table_Second_Step = "second";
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
export const MANDATORY_PARAMETER_ARRESTER = [UC, CCOV];
export const SOURCE_NODE_UNDEFINED_MSG =
  "Data binding source is missing/deleted";
export const ON_CANCEL_CONFIMATION_MESSAGE = "OnCancelConfimationMessage";
export const CONFIRMATION = "Confirmation";
export const ACTIVE_LABEL = "Active";
export const MCA_OFF = "Environment-MCA Off-Shore";
export const MCA_ON = "Environment-MCA On-Shore";
export const CTL_RESOURCE_GROUPID = 9;
export const TSE_TASK_IDS = [47, 48];
export const DELETE_DEP_NODE = "deleteDependentNodeTitle";
export const DELETE_NODE = "DeleteNodeTitle";
export const ARRESTERTYPE = "ArresterType";
export const GETEXPORTGATORTABLE_END_POINT =
  "/ExportGatorTablesToExcel/ExportGatorTablesToExcel";
export const ADMINISTRATOR = "Administrator";
export const STANDARD = "Standard";
export const SUPER = "Super Administrator";
export const RESTRICTED = "Restricted";
export const EXPORT_TABLE_TO_EXCEL = "ExportTableToExcel";
export const MARK_SUCCESS = "Success";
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
export const NO_ROLE_MESSAGE = "expected one of the values ['Administrator', 'SuperAdministrator', 'Standard', 'Restricted'] for type 'role_enum'";
export const WAIT_FOR_INITLIZATION = "uninitialized_public_client_application: You must call and await the initialize function before attempting to call any other MSAL API";
export const ADDPARAMSEC = "AddParamSec";
export const GET_TSE_TABLE_END_POINT = "/ExportMCANodesToExcel/ExportMCANodesToExcel";
export const isenabled = "isenabled";
export const isrequired = "isrequired";
export const options = "options"
export const FORMULA = "formula";
export const VARIABLES = "variables";
export const ARRESTERTABLE = "Arrester_Table";
export const TSE_ICON_PREFIX = "TSEICON";
export const NODE_ICON_PREFIX = "NODEICON";
export const BLUE_ICON_PREFIX = "BLUE";
export const WHITE = "#414141";
export const MAIN_CIRCUIT_CONDITION = "Main Circuit equipment condition";
export const ROOM_CONDITION = "Room Condition";
export const BINDING_ICON_ARRESTER_GROUP_KEY = [UC,CCOV,DCOV];
export const ADDITIONAL_BINDING_ERROR = "additionalBindingError";
export const IS_LOGGED_IN = 'isLoggedIn';
export const ARRESTER_BLOCK_SELECTION = "Selected arrester block combination";
export const BOOLEAN = "boolean";
export const PROJECT_HISTORY = "Project History";
export const CTL_HARMONICS_TASKID = [46, 50];
export const CTL_PRE_PROCESSING_TASKID =49;
export const VERSION_HISTORY = "versionHistory";
export const TASK_HISTORY = "taskHistory";
export const NO_TAG = "No Tag";
export const HARMONICS_STUDY = 'Harmonics';
export const COPY_NODE="copyNode";
export const STATION_SELECTION="stationSelection";
export const DELETE_EDIT_PUBLIC_TEMPLATE = "DELETE_EDIT_PUBLIC_TEMPLATE";
export const DELETE_COLUMN = "Delete Column";
export const BEFORE_UNLOAD = "beforeunload";
export const MULTI_SELECTION = 'multiSelection';
export const DEFAULT_STATION="S1";
export const COPY = "copy";
export const TEMPLATE = "template";
export const BLANK = "blank";
export const COUNTRY = "country_name";
export const SITE = "station_name";
export const CONFIGURATIONNAME = "configuration_name";
export const ENVIRONMENT = "environment_name";
export const PROJECT_CREATED ="PROJECT_CREATED";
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
export const MAT_FILES = ".mat";
export const PARAMETER_KEY_MAX = "m-max";
export const PARAMETER_KEY_MIN = "m-min";
export const PARAMETER_KEY_STEP = "mstep";
export const PARAMETER_KEY_Q = "Q";
export const PARAMETER_KEY_P = "P";
export const VALIDATION_ERROR = "Validation error";
export const SKIPPED_PARAMS_REASON = {
  invalidSourceParam : "Source or target parameter is missing",
  invalidTargetParam : "Source or target parameter is missing",
  incompatible : "Source and target parameter types are incompatible",
  invalidUIType : "Checkbox and dropdown bindings are not supported",
  incompatibleDataType: "Source and target data type are not compatible"
};
export const NUMBER = "number";
export const COPYPREVIOUSVERSIONID = "copy-previous-version";
export const CREATEFROMTEMPLATEID = "create-from-template";
export const CREATEFROMBLANKID = "create-from-blank";
export const WORKSPACE = "WORKSPACE";
export const DELETE_MULTIPLE_TASK = "deleteMultipleTask";
export const WORKSPACE_PUBLISHED = "WORKSPACE_PUBLISHED";
export const WORKSPACE_CREATED = "WORKSPACE_CREATED";
export const WORKSPACE_EDITED = ["WORKSPACE_EDITED", "RENAME_NODE", "CHANGED_NODE_POSITION", "ADD_TASK_NODE", "CHANGED_NODE_STATION_TAG"];
export const MARK_COMPLETED = "MARK_AS_COMPLETED";
export const BLANKCANVAS = "BLANK";
export const COPYVERSION = "COPY_VERSION";
export const DUPLICATEPROJECT = "DUPLICATE_PROJECT";
export const UP = "UP";
export const RIGHTARROW = "RIGHTARROW";
export const DISABLED = "DISABLED";
export const DOTTED = "DOTTED";
export const BINDINGDOTTED = "BINDINGDOTTED";
export const COPY_PASTE_NODE = "copy paste node";
export const STATION_NAME_ZERO= "stationName0";
export const STATION_ENVIRONMENT_ZERO = "stationEnvironment0";
export const STATION_CONFIGURATION_ZERO = "stationConfiguration0";
export const MCA = "MCA";
export const PREFIX_OUTPUT = "output_";
export const SELECTED_VERSION = "selectedVersion";
export const NO_STORAGE_VERSION= "0";
export const BANNER_VARIENT_MAP = { Info:'default',
  Danger:'error'
}
export const URL_PROJECT = '/project';
export const DEFAULT = "default";
export const INFO_TYPE = "Info";
export const DELETE_NODE_END_POINT = "/ExpressionEvaluationWrapper/DeleteMultiNodeWithBinding";

//Format
export const ZIP_FORMAT = ".zip";
export const NEW_VERSION = "newVersion";
export const MSAL_LOCAL_STORAGE = "localStorage"
export const ARCHIVED_PROJECTS= "Archived Projects";
export const EXIT_PROJECT = "LeaveProject";
export const OWNER_DESCRIPTION = "Owner has all the access of editor and can also edit project level elements such as configuration, members, stage etc.";
export const EDITOR_DESCRIPTION = "Editor can edit study canvases, calculate, publish etc.";
export const VIEWER_RESTRICTION = "Viewer can only view project and study canvases.";
export const PROJECT_MEMBER_DESCRIPTION = "Describe the role the member has in this project.";
export const GET_ALL_PROJECT_ROLES_SUGGESTION_ENDPOINT = "/GridstarUser/GetAllGridStarUsers";
export const MEMBERS_LIST_UPDATED = "MEMBERS_LIST_UPDATED"
export const MEMBER_LEFT = "MEMBER_LEFT";
export const TASK_UPGRADE = "Task_Upgrade";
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
export const ADMIN_ROLE ="Administrator";
export const SUPER_ROLE="SuperAdministrator";
export const ONE_OWNER_ERROR = "Ensure the project has at least one owner";
export const PROJECT_REQUEST_STATUS = "project_request_status";
export const PENDING_APPROVAL = "PendingApproval";
export const EDIT_BANNER_SETTINGS = 'EDIT_BANNER_SETTINGS';
export const TEMPLATE_SORT_PREFERENCE = "templateSortPreference";
export const PENDING_VISIBILITY = ['Pending Private','Private'];
export const PUBLIC = "Public";
export const DELETE_TEMPLATE_POPUP = "templateMoreDelete";
export const EDIT_TEMPLATE_POPUP= "templateMoreEdit";
export const INCOMPATIBLE_DATA_TYPE = 'incompatibleDataType';
export const COPY_NODES = "copy";
export const ERROR_CIRCULAR_CONNECTION = "Circular reference detected";
export const VISIBILITY_DATA = [{ label: "Public", selected: false }, { label: "Private", selected: false },
  { label: "Pending Public", selected: false }, { label: "Pending Private", selected: false }];
export const VISIBILITY = "visibility";
export const ROLE_CHANGE_MESSAGE = "Your role has changed. The page has been refreshed to show the updated permissions.";
export const ROLE_REMOVE_MESSAGE = "You were removed from the project. The page has been refreshed to show the updated permissions.";
export const SYNC_GRID_STAR_USER_ROLES = "/GridstarUser/SyncGridstarUserRoles";
export const SYNC_ROLE_INTERVAL = 10 * 60 * 1000; 
export const PENDING_PUBLIC = 'Pending Public';
export const APPROVAL_VISIBILITY_ACTIONS = ["VISIBILITY_REQUEST_CREATED", "VISIBILITY_REQUEST_APPROVED", "VISIBILITY_REQUEST_REJECTED", "VISIBILITY_REQUEST_CANCELLED"];
