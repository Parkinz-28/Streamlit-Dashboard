import { AuthenticatedTemplate, UnauthenticatedTemplate } from "@azure/msal-react";
import { Routes, Route } from "react-router-dom";
import AppRoutes from "./../routes/routes";
import AppBarView from "../components/appBar/AppBarView";
import { Login } from "../pages";
import NotFoundView from "../pages/notFound/NotFoundView";
import NoAccessView from "../pages/noAccess/NoAccessView";
import { makeStyles, useTheme } from "@mui/styles";
import { HEADER_FIXED_HEIGHT } from "./../core/constants";
import useApp from "./useApp";

const useStyles = makeStyles((theme) => ({
  header: {
    height: HEADER_FIXED_HEIGHT,
    position: "relative",
    zIndex: "1"
  },
  mainContainer: {
    position: "relative",
    zIndex: "0"
  }
}));

function AppView() {
  const { isNotAuthorised , loading} = useApp();
  const theme = useTheme();
  const classes = useStyles();
  return ( 
    <>
      <style>
      {`
        ::-webkit-scrollbar {
          width: 7px;
        }        
        ::-webkit-scrollbar-thumb {
          border-radius: 5px;
          background-color: ${theme.hv.palette.atmosphere.atmo5};
        }
        ::-webkit-scrollbar-thumb:hover {
          background-color: ${theme.hv.palette.atmosphere.atmo5};
        }
      `}
      </style>
      {!loading &&
        <div className="App">
          <AuthenticatedTemplate>
            {!isNotAuthorised &&
              <header className={classes.header}>
                <AppBarView />
              </header>
            }
          </AuthenticatedTemplate>
          <main className={classes.mainContainer}>
            <AuthenticatedTemplate>
              <AppRoutes isNotAuthorised={isNotAuthorised} />
            </AuthenticatedTemplate>
            <UnauthenticatedTemplate>
              <Routes>
                <Route exact path="/" element={<Login />} />
                <Route exact path="*" element={<NotFoundView />} />
                <Route exact path="401" element={<NoAccessView />} />
              </Routes>
            </UnauthenticatedTemplate>
          </main>
        </div>
      }
      </>
  );
}

export default AppView;
