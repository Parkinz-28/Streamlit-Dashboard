import { Routes, Route, Navigate } from "react-router-dom";
import Projects from "./../pages/Projects";
import StudyManagement from './../pages/StudyManagement';

const AppRoutes = () => (
    <Routes>
        <Route exact path="/" element={<Navigate to="/projects" />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/studymanagement" element={<StudyManagement />} />
    </Routes>
);

export default AppRoutes;