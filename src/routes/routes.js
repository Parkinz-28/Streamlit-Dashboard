import { Routes, Route, Navigate } from "react-router-dom";
import {
  ProjectManagement,
  ProjectExecution,
  ProjectConfiguration,
  WorkflowManagement,
  StudyManagement,
  NotFound,
  UnAuthorized,
  RoleManagement,
  LoginPage,
} from "../pages";
import { BasePage, NoStudyPage } from "../pages/studyManagement/components";

const AppRoutes = () => (
  <Routes>
    <Route exact path="/" element={<Navigate to="/project" />} />
    <Route path="/project">
      <Route path="/project/" element={<ProjectManagement />} />
      <Route path="/project/basepage" element={<BasePage />} />
    </Route>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/study">
      <Route path="/study/" element={<StudyManagement />} />
      <Route path="/study/nostudy" element={<NoStudyPage />} />
    </Route>
    <Route path="/execution" element={<ProjectExecution />} />
    <Route path="/configuration" element={<ProjectConfiguration />} />
    <Route path="/workflow" element={<WorkflowManagement />} />
    <Route path="/role" element={<RoleManagement />} />
    <Route path="*" element={<NotFound />} />
    <Route path="*" element={<UnAuthorized />} />
  </Routes>
);

export default AppRoutes;
