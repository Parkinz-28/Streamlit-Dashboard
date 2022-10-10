import { useNavigate } from 'react-router'

const useAppBar = () => {
  const Navigate = useNavigate();

  /**
   * Redirect to home page
   */
  const onLogoCLick = () => {
    Navigate('/ProjectManagement')
  };

  /**
   * Redirect to study managment page
   */
  const onStudyClick = () => {
    Navigate('/studymanagement');
  }
  return { onLogoCLick, onStudyClick }
};

export default useAppBar;
