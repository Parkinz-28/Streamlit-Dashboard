import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Projects from "../pages/Projects";
import StudyManagement from '../pages/StudyManagement';

function AppView() {
  return (
    <div className="App">
      <Router>
        <Routes>
          <Route exact path="/" element={<Navigate to="/projects" />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/studymanagement" element={<StudyManagement />} />
        </Routes>
      </Router>
    </div>
  );
}

export default AppView;
