import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from "react-router-dom";
import "./App.css";
import { Provider } from "react-redux";
import store from "./store";
 
import { jwtDecode } from "jwt-decode";
import setAuthToken from "./utils/setAuthToken";
import { setCurrentUser, logoutUser } from "./actions/authActions";
 
import Navbar from "./components/layout/Navbar";
import Landing from "./components/layout/Landing";
import Register from "./components/auth/Register";
import Login from "./components/auth/Login";
import ForgotPassword from "./components/auth/ForgotPassword";
import PrivateRoute from "./PrivateRoute";
import Dashboard from "./components/dashboard/Dashboard";
import { BulkExamCreatePage } from "./components/dashboard/BulkExamCreatePage";
import { BulkExamsDashboardPage } from "./components/dashboard/BulkExamsDashboardPage";
import { BulkExamDetailsPage } from "./components/dashboard/BulkExamDetailsPage";
import TestPage from "./components/exam_page/TestPage";
import PreVerify from "./components/exam_page/PreVerify";
import { getCookie } from "cookies-next";
 
const token = getCookie('jwtToken');
if (token) {
  setAuthToken(token);
  const decoded = jwtDecode(token);
  store.dispatch(setCurrentUser(decoded));
  const currentTime = Date.now() / 1000;
  if (decoded.exp < currentTime) {
    store.dispatch(logoutUser());
    window.location.href = "/login";
  }
}
 
const AppContent = () => {
  const location = useLocation();
  const hideNavbarRoutes = ["/", "/login", "/register", "/forgot-password"];
  const hideNavbar = hideNavbarRoutes.includes(location.pathname);
 
  return (
    <div className="App">
      {!hideNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/dashboard/bulk-exam" element={<Navigate to="/dashboard/bulk-exams" replace />} />
        <Route path="/dashboard/bulk-exams" element={<PrivateRoute><BulkExamsDashboardPage /></PrivateRoute>} />
        <Route path="/dashboard/bulk-exams/create" element={<PrivateRoute><BulkExamCreatePage /></PrivateRoute>} />
        <Route path="/dashboard/bulk-exams/:examId" element={<PrivateRoute><BulkExamDetailsPage /></PrivateRoute>} />
        <Route path="/pre-verify" element={<PrivateRoute><PreVerify /></PrivateRoute>} />
        <Route path="/test" element={<PrivateRoute><TestPage /></PrivateRoute>} />
      </Routes>
    </div>
  );
};
 
const App = () => {
  return (
    <Provider store={store}>
      <Router>
        <AppContent />
      </Router>
    </Provider>
  );
};
 
export default App;
