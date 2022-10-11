import { useNavigate } from 'react-router'
import ROUTECONTANT from "../../core/routeConstants";

const useAppBar = () => {
  const Navigate = useNavigate();

  /**
   * Redirect to home page
   */
  const onLogoCLick = () => {
    Navigate(`/${ROUTECONTANT.PROJECT}`)
  };

  /**
   * Redirect to study managment page
   */
  const onStudyClick = () => {
    Navigate(`/${ROUTECONTANT.STUDY}`);
  }

  return { onLogoCLick, onStudyClick }
};

export default useAppBar;
