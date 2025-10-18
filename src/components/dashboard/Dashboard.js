import { useSelector } from "react-redux";
import HrDashboard from "./HrDashboard";
import CandidateDashboard from "./CandidateDashboard";

const Dashboard = () => {
  const auth = useSelector(state => state.auth);
  const { user } = auth;
  
  return (
    <div>
      {user.userType === true ? (
        <HrDashboard />
      ) : (
        <CandidateDashboard
          name={user.name} 
          student_email={user.email} 
        />
      )}
    </div>
  );
};

export default Dashboard;
