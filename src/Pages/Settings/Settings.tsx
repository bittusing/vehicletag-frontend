import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import TabPanel from "../../components/TabPanel/TabPanel";
import useAccess from "../../hooks/useAccess";
import Departments from "../Team/Departments";
import Employees from "../Team/Employees";
import Roles from "../Team/Roles";

/** Team & access: departments, employees and the ready-made roles. */
const Settings: React.FC = () => {
  const { access, can } = useAccess();
  const navigate = useNavigate();
  useEffect(() => { if (access && !can("staff", "read")) navigate("/", { replace: true }); }, [access]); // eslint-disable-line

  return (
    <div className="rounded-lg bg-white p-4 shadow-md dark:bg-gray-800 lg:p-6">
      <h1 className="mb-1 text-xl font-bold">Team &amp; Access</h1>
      <p className="mb-4 text-sm text-gray-500">Add employees to departments and give them a role. They see only what their role allows.</p>
      <TabPanel
        type="line"
        tabsData={[
          { tabName: "Employees", component: <Employees canWrite={can("staff", "write")} canEdit={can("staff", "edit")} /> },
          { tabName: "Departments", component: <Departments canWrite={can("staff", "write")} canEdit={can("staff", "edit")} /> },
          { tabName: "Roles & Permissions", component: <Roles /> },
        ]}
      />
    </div>
  );
};

export default Settings;
