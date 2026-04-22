import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "./sideBar";
import {
  LayoutDashboard,
  Home,
  StickyNote,
  Layers,
  Flag,
  Calendar,
  LifeBuoy,
  Settings,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { SidebarItem } from "./sideBar";
import { useSelector } from "react-redux";
import { checkAccess } from "../../atoms/static";
import {
  SiGoogleadsense,
  SiInstatus,
  SiArkecosystem,
  SiSuperuser,
  SiCriticalrole,
} from "react-icons/si";
import { BiMessageDetail } from "react-icons/bi"
import { FaTasks, FaIdeal, FaRobot, FaPhoneAlt, FaRegCalendarCheck, FaRegCheckCircle, FaStar, FaIndustry ,FaBoxOpen, FaRegFileAlt, FaUserTag, FaTags, FaRegEnvelope, FaRegCommentDots, FaCogs, FaSlidersH, FaClipboardList, FaUsersCog, FaCog } from "react-icons/fa";
import { AiFillProduct } from "react-icons/ai";
import { GrOrganization } from "react-icons/gr";
import { GoReport } from "react-icons/go";
import { hasFeature } from "../../atoms/State";

const MainSidebar = () => {
  const location = useLocation();
  // const location = window.location.pathname;
  const { isAuthenticated, userToken, loading, user } = useSelector(
    (state) => state.user
  );

  // State to manage the submenus
  const [isUserSettingOpen, setIsUserSettingOpen] = useState(false);
  const [isGeneralSettingOpen, setIsGeneralSettingOpen] = useState(false);
  const [isSubopen, setIsSubopen] = useState(false); // Added for Subscriptions submenu

  // Toggle the visibility of the report submenu
  const toggleReportMenu = () => {
    setIsReportOpen((prev) => !prev);
  };

  // Toggle the visibility of the settings submenu
  const toggleSettingsMenu = () => {
    setIsSettingsOpen((prev) => !prev);
    // setIsReportOpen((prev) => !prev);
  };

  const toggleSubMenu = () => {
    setIsSubopen((prev) => !prev);
  };

  // Returns true if the user has this feature in their plan

  // Permission checks for User Setting submenu
  const canSeeUserRole = checkAccess(user, "User-Role", "read") || hasFeature(user, "User-Role");
  const canSeeSystemUser = checkAccess(user, "System-User", "read") || hasFeature(user, "System-User");
  const canSeeClientUser = checkAccess(user, "Client-User", "read") || hasFeature(user, "Client-User");
  const showUserSetting = canSeeUserRole || canSeeSystemUser || canSeeClientUser;

  // Permission checks for General Setting submenu
  const canSeeLeadStatus = checkAccess(user, "Lead-Status", "read") || hasFeature(user, "Lead-Status");
  const canSeeCompanyMaster = checkAccess(user, "Company-Master", "read") || hasFeature(user, "Company-Master");
  const canSeeProductType = checkAccess(user, "Product-Type", "read") || hasFeature(user, "Product-Type");
  const canSeeIndustryType = checkAccess(user, "Industry-Type", "read") || hasFeature(user, "Industry-Type");
  const canSeeTypeOfBuyer = checkAccess(user, "Type of Buyer", "read") || hasFeature(user, "Type of Buyer");
  const canSeeReport = checkAccess(user, "Report", "read") || hasFeature(user, "Report");
  const canSeeEmailTemplate = checkAccess(user, "Email-Template", "read") || hasFeature(user, "Email-Template");
  const canSeeRating = checkAccess(user, "Rating", "read") || hasFeature(user, "Rating");
  const canSeeDynamicFields = checkAccess(user, "Dynamic-Fields", "read") || hasFeature(user, "Dynamic-Fields");
  const showGeneralSetting = canSeeLeadStatus || canSeeCompanyMaster || canSeeProductType || canSeeIndustryType || canSeeTypeOfBuyer || canSeeReport || canSeeEmailTemplate || canSeeRating || canSeeDynamicFields;

  return (
    <Sidebar>
      {/* CRM Core Modules */}
      <SidebarItem
        icon={<LayoutDashboard size={20} />}
        text="Dashboard"
        to="/dashboard"
        active={location.pathname === "/dashboard"}
      />
      {(checkAccess(user, "Lead", "read") || hasFeature(user, "Lead")) && (
        <SidebarItem
          icon={<SiGoogleadsense size={20} />}
          text="Leads"
          alert
          to="/leads"
          active={location.pathname === "/leads"}
        />
      )}
     
      {(checkAccess(user, "Meeting", "read") ||
        hasFeature(user, "Meeting")) && (
        <SidebarItem
          icon={<FaRegCalendarCheck size={20} />}
          text="Meetings"
          alert
          to="/meetings"
          active={location.pathname === "/meetings"}
        />
      )}
      {(checkAccess(user, "Call", "read") || hasFeature(user, "Call")) && (
        <SidebarItem
          icon={<FaPhoneAlt size={20} />}
          text="Calls"
          alert
          to="/calls"
          active={location.pathname === "/calls"}
        />
      )}

       {(checkAccess(user, "Task", "read") || hasFeature(user, "Task")) && (
        <SidebarItem
          icon={<FaTasks size={20} />}
          text="Tasks"
          alert
          to="/tasks"
          active={location.pathname === "/tasks"}
        />
      )}
      {(checkAccess(user, "Product", "read") ||
        hasFeature(user, "Product")) && (
        <SidebarItem
          icon={<FaBoxOpen size={20} />}
          text="Products"
          to="/products"
          active={location.pathname === "/products"}
        />
      )}

      {(checkAccess(user, "Deal", "read") || hasFeature(user, "Deal")) && (
        <SidebarItem
          icon={<FaIdeal size={20} />}
          text="Deals"
          to="/deals"
          active={location.pathname === "/deals"}
        />
      )}

      {(checkAccess(user, "TICKET", "read") || hasFeature(user, "TICKET")) && (
        <SidebarItem
          icon={<FaRegCheckCircle size={20} />}
          text="Tickets"
          to="/tickets"
          active={location.pathname === "/tickets"}
        />
      )}
      <hr />
      {/* User Setting Main Menu */}
      {showUserSetting && (
        <>
          <SidebarItem
            icon={<FaUsersCog size={20} />}
            text="User Setting"
            to="#"
            onClick={() => setIsUserSettingOpen((prev) => !prev)}
            active={isUserSettingOpen}
            iconRight={isUserSettingOpen ? <ChevronDown /> : <ChevronRight />}
          />
          {isUserSettingOpen && (
            <div className="ml-4">
              {canSeeUserRole && (
                <SidebarItem
                  icon={<SiCriticalrole size={18} />}
                  text="User Role"
                  to="/user-role"
                  active={location.pathname === "/user-role"}
                />
              )}
              {canSeeSystemUser && (
                <SidebarItem
                  icon={<SiArkecosystem size={18} />}
                  text="System User"
                  to="/system-users"
                  active={location.pathname === "/system-users"}
                />
              )}
              {/* {canSeeClientUser && (
                <SidebarItem
                  icon={<SiSuperuser size={18} />}
                  text="Client Users"
                  to="/client-users"
                  active={location.pathname === "/client-users"}
                />
              )} */}
            </div>
          )}
        </>
      )}
      {/* General Setting Main Menu */}
      {showGeneralSetting && (
        <>
          <SidebarItem
            icon={<FaCog size={20} />}
            text="General Setting"
            to="#"
            onClick={() => setIsGeneralSettingOpen((prev) => !prev)}
            active={isGeneralSettingOpen}
            iconRight={isGeneralSettingOpen ? <ChevronDown /> : <ChevronRight />}
          />
          {isGeneralSettingOpen && (
            <div className="ml-4">
              {canSeeLeadStatus && (
                <SidebarItem
                  icon={<SiInstatus size={18} />}
                  text="Lead Status"
                  to="/leads-status"
                  active={location.pathname === "/leads-status"}
                />
              )}
              {canSeeCompanyMaster && (
                <SidebarItem
                  icon={<GrOrganization size={18} />}
                  text="Company Master"
                  to="/company-master"
                  active={location.pathname === "/company-master"}
                />
              )}
              {canSeeProductType && (
                <SidebarItem
                  icon={<FaTags size={18} />}
                  text="Product Types"
                  to="/product-type"
                  active={location.pathname === "/product-type"}
                />
              )}
              {canSeeIndustryType && (
                <SidebarItem
                  icon={<FaIndustry size={18} />}
                  text="Industry Types"
                  to="/industry-type"
                  active={location.pathname === "/industry-type"}
                />
              )}
              {canSeeTypeOfBuyer && (
                <SidebarItem
                  icon={<FaUserTag size={18} />}
                  text="Type Of Buyers"
                  to="/type-of-buyer"
                  active={location.pathname === "/type-of-buyer"}
                />
              )}
              {canSeeReport && (
                <SidebarItem
                  icon={<FaRegFileAlt size={18} />}
                  text="Reports"
                  to="/reports"
                  active={location.pathname === "/reports"}
                />
              )}
              {canSeeEmailTemplate && (
                <SidebarItem
                  icon={<FaRegEnvelope size={18} />}
                  text="Email Templates"
                  to="/email-templates"
                  active={location.pathname === "/email-templates"}
                />
              )}
              {canSeeRating && (
                <SidebarItem
                  icon={<FaStar size={18} />}
                  text="Ratings"
                  to="/ratings"
                  active={location.pathname === "/ratings"}
                />
              )}
              {canSeeDynamicFields && (
                <SidebarItem
                  icon={<FaCogs size={18} />}
                  text="Dynamic Fields"
                  to="/dynamic-fields"
                  active={location.pathname === "/dynamic-fields"}
                />
              )}
            </div>
          )}
        </>
      )}
      {/* Subscriptions/Features/Plans/Enquiry submenu below General Setting */}
      {(checkAccess(user, "Features-Master", "read") ||
        hasFeature(user, "Features-Master") ||
        checkAccess(user, "Feature-Limit", "read") ||
        hasFeature(user, "Feature-Limit") ||
        checkAccess(user, "Plan", "read") ||
        hasFeature(user, "Plan") ||
        checkAccess(user, "Subscription", "read") ||
        hasFeature(user, "Subscription")) && (
        <>
          <SidebarItem
            icon={<GoReport size={20} />}
            text="Subscriptions"
            to="#"
            onClick={toggleSubMenu}
            active={isSubopen}
            iconRight={isSubopen ? <ChevronDown /> : <ChevronRight />}
          />

          {isSubopen && (
            <div className="ml-4">
              {(checkAccess(user, "Features-Master", "read") ||
                hasFeature(user, "Features-Master")) && (
                <SidebarItem
                  icon={<GrOrganization size={20} />}
                  text="Feature Master"
                  to="/features"
                  active={location.pathname === "/features-master"}
                />
              )}

              {(checkAccess(user, "Feature-Limit", "read") ||
                hasFeature(user, "Feature-Limit")) && (
                <SidebarItem
                  icon={<GrOrganization size={20} />}
                  text="Feature Limit"
                  to="/limits"
                  active={location.pathname === "/limit"}
                />
              )}

              {(checkAccess(user, "Plan", "read") ||
                hasFeature(user, "Plan")) && (
                <SidebarItem
                  icon={<GrOrganization size={20} />}
                  text="Plans"
                  to="/plans"
                  active={location.pathname === "/plan"}
                />
              )}

              {(checkAccess(user, "Subscription", "read") ||
                hasFeature(user, "Subscription")) && (
                <SidebarItem
                  icon={<GrOrganization size={20} />}
                  text="Subscription"
                  to="/subscriptions"
                  active={location.pathname === "/subscription"}
                />
              )}
              {(checkAccess(user, "Enquiry", "read") ||
                hasFeature(user, "Enquiry")) && (
                <SidebarItem
                  icon={<GrOrganization size={20} />}
                  text="Enquiry"
                  to="/enquiries"
                  active={location.pathname === "/enquiry"}
                />
              )}
            </div>
          )}
        </>
      )}
      <hr />
      {/* AI Agent & Tools */}
      <SidebarItem
        icon={<FaRobot size={20} />}
        text="AI Agent"
        to="/ai-agent"
        active={location.pathname === "/ai-agent"}
      />
    </Sidebar>
  );
};

export default MainSidebar;
