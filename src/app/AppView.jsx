import { BrowserRouter as Router } from "react-router-dom";
import { AuthenticatedTemplate, UnauthenticatedTemplate } from "@azure/msal-react";
import { Routes, Route } from "react-router-dom";
import AppRoutes from "./../routes/routes";
import AppBarView from "../components/appBar/AppBarView";
import { Login } from "../pages";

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
              <Route exact path="*" element={<Login />} />
            </Routes>
          </UnauthenticatedTemplate>
        </main>
      </Router>


    </div>
  );
}

export default AppView;
