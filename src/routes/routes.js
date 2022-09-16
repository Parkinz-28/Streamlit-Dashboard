import { Routes, Route, Navigate } from "react-router-dom";
import Projects from "./../pages/Projects";
import StudyManagement from './../pages/StudyManagement';
import NotFound from './../pages/NotFound';
const AppRoutes = () => (
    <Routes>
        <Route exact path="/" element={<Navigate to="/projects" />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/studymanagement" element={<StudyManagement />} />
        <Route path="*" element={<NotFound />} />
    </Routes>
);

export default AppRoutes;