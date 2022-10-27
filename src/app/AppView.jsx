import { BrowserRouter as Router } from "react-router-dom";
import { AuthenticatedTemplate, UnauthenticatedTemplate } from "@azure/msal-react";
import { Routes, Route, Navigate } from "react-router-dom";
import AppRoutes from "./../routes/routes";
import AppBarView from "../components/appBar/AppBarView";
import { Login } from "../pages";
import NotFoundView from "../pages/notFound/NotFoundView";

function AppView() {
  return (
    <div className="App">
      <Router>
        <header>
          <AuthenticatedTemplate>
            <AppBarView />
          </AuthenticatedTemplate>
        </header>
        <main>
          <AuthenticatedTemplate>
            <AppRoutes />
          </AuthenticatedTemplate>
          <UnauthenticatedTemplate>
            <Routes>                
              <Route exact path="/" element={ <Navigate to="/login" replace />} />
              <Route exact path="/login" element={ <Login/>} />
              <Route exact path="*" element={ <Navigate to="/404" replace />} />
              <Route exact path="/404" element={ <NotFoundView/>} />
            </Routes>
          </UnauthenticatedTemplate>
        </main>
      </Router>


    </div>
  );
}

export default AppView;
