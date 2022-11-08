import { BrowserRouter as Router } from "react-router-dom";
import { AuthenticatedTemplate, UnauthenticatedTemplate } from "@azure/msal-react";
import { Routes, Route } from "react-router-dom";
import AppRoutes from "./../routes/routes";
import AppBarView from "../components/appBar/AppBarView";
import { Login } from "../pages";
import NotFoundView from "../pages/notFound/NotFoundView";
import { makeStyles } from "@mui/styles";
import { HEADER_FIXED_HEIGHT } from "./../core/constants";

function AppView() {
  
  const useStyles = makeStyles((theme) => ({
    header: {
      height: HEADER_FIXED_HEIGHT,
      position: "relative",
      zIndex: "0"
    },
    mainContainer: {
      position: "relative",
      zIndex: "1"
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
        <main className={classes.mainContainer}>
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
