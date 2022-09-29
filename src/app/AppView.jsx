import { BrowserRouter as Router } from "react-router-dom";
import AppRoutes from "./../routes/routes";

function AppView() {
  return (
    <div className="App">
      
      <Router>
        <AppRoutes />
      </Router>
    </div>
  );
}

export default AppView;
