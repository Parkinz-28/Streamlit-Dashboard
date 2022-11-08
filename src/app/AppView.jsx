import { BrowserRouter as Router } from "react-router-dom";
import { AuthenticatedTemplate, UnauthenticatedTemplate } from "@azure/msal-react";
import { Routes, Route, Navigate } from "react-router-dom";
import AppRoutes from "./../routes/routes";
import AppBarView from "../components/appBar/AppBarView";
import { Login } from "../pages";
import NotFoundView from "../pages/notFound/NotFoundView";
import { makeStyles } from "@mui/styles";

function AppView() {
  
  const useStyles = makeStyles((theme) => ({
    header: {
        height: "45px"
    }
}));
const classes = useStyles();
  return (
    <div className="App">
      <Router>
        <header className={classes.header}>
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
              <Route exact path="/" element={ <Login/>} />
              <Route exact path="*" element={ <NotFoundView/>} />
            </Routes> 
          </UnauthenticatedTemplate>
        </main>
      </Router>


    </div>
  );
}

export default AppView;
