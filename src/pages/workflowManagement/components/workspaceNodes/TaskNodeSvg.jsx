import React from "react";
import PropTypes from "prop-types";
import { ICONS } from "@assets/icons/icons";
import { useQuery } from "@apollo/client";
import { GET_NODEICON_BY_STUDYID } from "@core/services/dataService/workSpace/queries.js";
import {
  taskNodeStates,
  taskNodeTypes,
  taskExecutionStatus,
} from "@core/enums";
import { BLUE_ICON_PREFIX, WHITE_ICON_PREFIX } from "@core/constants";
import { theme } from "@hitachivantara/uikit-react-core";

const TaskNodeSvg = (props) => {
  const { data } = useQuery(GET_NODEICON_BY_STUDYID, {
    variables: { study_id: props?.selectedStudyId },
  });
  const color =
    props.nodeType === taskNodeTypes.intAggNode ? theme.colors.atmo1 :
      props.taskState === taskNodeStates.Executed
        ? theme.colors.atmo1 : props.taskState === taskExecutionStatus.Success || props.taskState === taskExecutionStatus.Failed
          ? theme.colors.atmo1 : theme.colors.secondary;

          const nodeColorName = color === theme.colors.secondary ? WHITE_ICON_PREFIX : BLUE_ICON_PREFIX
          const tasksDetails = data?.view_study_groups?.flatMap(group => group.tasks) ?? [];
          const taskIconName = tasksDetails?.find((task) => task?.task_id === props?.taskId)?.node_icons || props?.nodeIcon;
          

  return taskIconName ? (
    <img
      alt="icon"
      src={ICONS[taskIconName + nodeColorName]}
      className={props.className}
    />
  ) : (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={props.size}
      height={props.size}
      viewBox="0 0 32 32"
      fill="none"
      className={props.className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M20.9766 23.1814L21.189 23.9741L22.1549 23.7152L21.9426 22.9226C22.3586 22.7047 22.6884 22.3668 22.8993 21.9653L23.6924 22.1778L23.9513 21.2119L23.1588 20.9995C23.1677 20.7757 23.1435 20.5468 23.0825 20.3191C23.0215 20.0914 22.928 19.881 22.8084 19.6917L23.3885 19.1116L22.6814 18.4045L22.1009 18.985C21.7174 18.7427 21.2628 18.6149 20.7935 18.6343L20.5811 17.8417L19.6152 18.1005L19.8276 18.8931C19.4115 19.111 19.0816 19.449 18.8707 19.8506L18.0777 19.6381L17.8189 20.604L18.6114 20.8163C18.6024 21.0401 18.6266 21.269 18.6876 21.4967C18.7487 21.7244 18.8422 21.9348 18.9618 22.1241L18.3817 22.7042L19.0888 23.4113L19.6694 22.8307C20.0528 23.073 20.5074 23.2008 20.9766 23.1814ZM22.1166 20.5779C22.2988 21.258 21.8952 21.9571 21.215 22.1394C20.5349 22.3216 19.8358 21.918 19.6536 21.2378C19.4713 20.5577 19.8749 19.8586 20.5551 19.6763C21.2352 19.4941 21.9343 19.8977 22.1166 20.5779Z"
        fill={color}
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.5958 18.4976L11.0963 19.4669L11.9852 19.925L12.4844 18.9563C13.1351 19.2137 13.847 19.3371 14.5808 19.2978L14.7464 20.3752L15.7348 20.2233L15.5692 19.1459C16.2809 18.963 16.9228 18.6315 17.4663 18.1906L18.2333 18.9646L18.9436 18.2607L18.176 17.4862C18.6282 16.9376 18.9631 16.2945 19.15 15.5986L20.225 15.7739L20.386 14.7869L19.3107 14.6116C19.3319 14.262 19.3164 13.9049 19.2611 13.5446C19.2057 13.1844 19.1131 12.839 18.9879 12.5119L19.961 12.0217L19.5111 11.1287L18.5382 11.6188C18.151 11.0111 17.6384 10.4982 17.0423 10.1109L17.5419 9.14144L16.653 8.68339L16.1538 9.65215C15.503 9.3948 14.7912 9.2714 14.0574 9.31073L13.8918 8.23315L12.9034 8.38505L13.069 9.46265C12.3574 9.64549 11.7154 9.97698 11.172 10.4179L10.4049 9.64375L9.69461 10.3476L10.4622 11.1223C10.01 11.6708 9.67513 12.3139 9.48826 13.0098L8.41314 12.8345L8.2522 13.8215L9.32751 13.9968C9.30632 14.3464 9.32177 14.7036 9.37714 15.0639C9.43251 15.4241 9.52503 15.7694 9.65021 16.0964L8.67722 16.5866L9.12714 17.4797L10.0999 16.9896C10.4871 17.5973 10.9997 18.1102 11.5958 18.4976ZM14.9268 18.2578C17.1103 17.9222 18.6083 15.8801 18.2727 13.6966C17.9371 11.5131 15.8949 10.0151 13.7114 10.3507C11.5279 10.6863 10.0299 12.7284 10.3655 14.9119C10.7012 17.0954 12.7433 18.5934 14.9268 18.2578ZM14.471 15.2926C15.0169 15.2087 15.3914 14.6982 15.3075 14.1523C15.2236 13.6064 14.713 13.2319 14.1672 13.3158C13.6213 13.3997 13.2468 13.9103 13.3307 14.4562C13.4146 15.002 13.9251 15.3765 14.471 15.2926ZM14.6229 16.281C15.7147 16.1132 16.4637 15.0921 16.2959 14.0004C16.1281 12.9086 15.107 12.1596 14.0153 12.3275C12.9235 12.4953 12.1745 13.5163 12.3423 14.6081C12.5101 15.6998 13.5312 16.4488 14.6229 16.281Z"
        fill={color}
      />
    </svg>
  );
};

TaskNodeSvg.propTypes = {
  size: PropTypes.string,
  nodeType: PropTypes.string,
  taskState: PropTypes.string,
  selectedStudyId: PropTypes.number,
  className: PropTypes.string,
  taskId: PropTypes.number,
  nodeIcon: PropTypes.string
};

export default React.memo(TaskNodeSvg);