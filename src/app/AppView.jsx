import { BrowserRouter as Router } from "react-router-dom";
import AppRoutes from "./../routes/routes";
import AppBarView from "../components/appBar/AppBarView";

function AppView() {
  return (
    <div className="App">
      
      <Router>
        <AppBarView />
        <AppRoutes />
      </Router>
    </div>
  );
}

export default AppView;
