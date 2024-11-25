import React from "react";
import PropTypes from "prop-types";
import { ICONS } from "@assets/icons/icons";
import { useQuery } from "@apollo/client";
import { GET_NODEICON_BY_STUDYID } from "@core/services/dataService/workSpace/queries.js";
import { taskNodeStates, taskNodeTypes, taskExecutionStatus } from "@core/enums";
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
  const iconKey = taskIconName ? taskIconName + nodeColorName : null;
  const iconSrc = iconKey && ICONS[iconKey] ? ICONS[iconKey] : null;
  
  return iconSrc ? (
    <img alt="icon" src={iconSrc} className={props.className} />
  ) : (
      <svg
        width={props.size}
        height={props.size}
        viewBox="0 0 30 30"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={props.className}
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M24.331 28.465L24.7292 29.9511L26.5403 29.4658L26.1421 27.9797C26.9222 27.5712 27.5406 26.9375 27.9361 26.1847L29.4231 26.5832L29.9084 24.7721L28.4225 24.3739C28.4393 23.9543 28.3939 23.525 28.2795 23.098C28.1651 22.6711 27.9898 22.2767 27.7656 21.9218L28.8532 20.8341L27.5274 19.5083L26.439 20.5967C25.72 20.1424 24.8676 19.9027 23.9876 19.939L23.5894 18.453L21.7783 18.9383L22.1765 20.4243C21.3963 20.8329 20.7779 21.4666 20.3824 22.2196L18.8956 21.8212L18.4103 23.6323L19.8961 24.0304C19.8793 24.4499 19.9247 24.8791 20.0391 25.306C20.1536 25.733 20.3289 26.1274 20.5532 26.4825L19.4655 27.5702L20.7913 28.896L21.8799 27.8074C22.5988 28.2617 23.4511 28.5012 24.331 28.465ZM26.4684 23.5833C26.8101 24.8585 26.0533 26.1694 24.778 26.5111C23.5028 26.8528 22.192 26.096 21.8502 24.8207C21.5085 23.5454 22.2653 22.2346 23.5406 21.8929C24.8159 21.5512 26.1267 22.308 26.4684 23.5833Z"
          fill={color}
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M6.74212 19.6828L5.80558 21.5003L7.47232 22.3591L8.40819 20.5429C9.62838 21.0255 10.9632 21.2569 12.339 21.1832L12.6495 23.2034L12.6495 23.2034L14.5027 22.9186L14.1922 20.8983C15.5266 20.5555 16.7303 19.9339 17.7493 19.1072L19.1874 20.5585L20.5192 19.2387L19.0801 17.7864C19.928 16.7579 20.5559 15.552 20.9062 14.2471L22.922 14.5758L23.2237 12.7253L21.2076 12.3965C21.2473 11.7411 21.2183 11.0714 21.1145 10.396C21.0107 9.72054 20.8372 9.07304 20.6024 8.45972L22.4268 7.5406L21.5832 5.86609L19.7591 6.78504C19.0331 5.64569 18.072 4.68404 16.9544 3.95771L17.8911 2.14003L16.2243 1.28117L15.2883 3.0976C14.0682 2.61508 12.7335 2.38371 11.3577 2.45745L11.0472 0.43699L11.0471 0.436941L9.19391 0.721795L9.50448 2.7423C8.1701 3.08512 6.96647 3.70665 5.94755 4.53333L4.50928 3.08185L3.17741 4.40161L4.61668 5.85409C3.76881 6.88252 3.14088 8.08842 2.7905 9.39323L0.774649 9.06451L0.472881 10.9151L2.4891 11.2438C2.44937 11.8994 2.47832 12.5691 2.58215 13.2446C2.68596 13.92 2.85944 14.5674 3.09416 15.1806L1.2698 16.0997L2.1134 17.7742L3.93737 16.8553C4.66342 17.9947 5.62452 18.9564 6.74212 19.6828ZM12.9877 19.2332C17.0818 18.604 19.8906 14.7749 19.2613 10.6809C18.632 6.58683 14.803 3.77808 10.7089 4.40736C6.61485 5.03664 3.8061 8.86566 4.43539 12.9597C5.06467 17.0538 8.89369 19.8625 12.9877 19.2332ZM12.1332 13.6735C13.1567 13.5162 13.8589 12.5589 13.7016 11.5354C13.5442 10.5119 12.587 9.80971 11.5635 9.96703C10.54 10.1244 9.83776 11.0816 9.99508 12.1051C10.1524 13.1286 11.1097 13.8308 12.1332 13.6735ZM12.418 15.5267C14.4651 15.2121 15.8694 13.2976 15.5548 11.2506C15.2401 9.20353 13.3256 7.79915 11.2786 8.1138C9.23158 8.42844 7.82721 10.3429 8.14185 12.39C8.45649 14.437 10.371 15.8414 12.418 15.5267Z"
          fill={color}
        />
      </svg>);
}

TaskNodeSvg.propTypes = {
  size: PropTypes.string,
  nodeType: PropTypes.string,
  taskState: PropTypes.string,
  selectedStudyId: PropTypes.number,
  className: PropTypes.string,
  taskId: PropTypes.number
};

export default React.memo(TaskNodeSvg);