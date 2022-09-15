import './App.css';
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Projects from "./pages/Projects";
import StudyManagement from './pages/StudyManagement';
import { FormattedMessage } from "react-intl";
import { makeStyles } from "@mui/styles";
import { HvButton } from "@hitachivantara/uikit-react-core";


const { REACT_APP_MY_ENV } = process.env;

const useStyles = makeStyles((theme) => ({
  primary: {},
  secondary: {},
  buttonContainer: {
    "& $primary": {
      marginRight: theme.hvSpacing("xs"),
      marginBottom: theme.hvSpacing("md"),
    },
    "& $secondary": {
      margin: theme.hvSpacing(0, "xs", "md", 0),
    },
  },
}));

function App() {
  const classes = useStyles();
  return (
    <div className="App"> 
    ENV: {REACT_APP_MY_ENV}
      <FormattedMessage id="app.title" defaultMessage="Welcome to Gridstar" values={{ userName: "Gridstar" }} />  
      <HvButton className={classes.primary} category="primary">
        Test 1
      </HvButton>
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

export default App;
