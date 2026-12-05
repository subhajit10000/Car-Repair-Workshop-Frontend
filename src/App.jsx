
import { lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/common/Navbar.jsx";
import Footer from "./components/common/Footer.jsx";

const Home = lazy(() => import("./pages/public/Home.jsx"));
const About = lazy(() => import("./pages/public/About.jsx"));
const Workshop = lazy(() => import("./pages/public/Workshop.jsx"));
const Login = lazy(() => import("./components/forms/LoginForm.jsx"));
const Register = lazy(() => import("./components/forms/RegisterForm.jsx"));
const ServicesPage = lazy(() => import("./pages/public/Services.jsx"));
const CustomerDashboard = lazy(() => import("./pages/customer/CustomerDashboard.jsx"));
const MyBookings = lazy(() => import("./pages/customer/MyBookings.jsx"));
const MyVehicles = lazy(() => import("./pages/customer/MyVehicles.jsx"));
const Profile = lazy(() => import("./pages/customer/Profile.jsx"));
const BookService = lazy(() => import("./pages/customer/BookService.jsx"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard.jsx"));
const ManageBookings = lazy(() => import("./pages/admin/ManageBookings.jsx"));
const ManageWorkshops = lazy(() => import("./pages/admin/ManageWorkshops.jsx"));
const NotFound = lazy(() => import("./pages/public/NotFound.jsx"));
const WorkshopDetails = lazy(() => import("./pages/workshop/WorkshopDetails.jsx"));
const WorkshopDashboard = lazy(() => import("./pages/workshop/WorkshopDashboard.jsx"));
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import RoleRoute from "./routes/RoleRoute.jsx";
import DashboardLayout from "./components/layout/DashboardLayout.jsx";
const ManagerDashboard = lazy(() => import("./pages/workshop/ManagerDashboard.jsx"));
const ServiceAdvisorDashboard = lazy(() => import("./pages/workshop/ServiceAdvisorDashboard.jsx"));
const MechanicDashboard = lazy(() => import("./pages/workshop/MechanicDashboard.jsx"));
const PaymentFeedback = lazy(() => import("./pages/customer/PaymentFeedback.jsx"));
const Community = lazy(() => import("./pages/customer/Community.jsx"));
const SalesAnalytics = lazy(() => import("./pages/analytics/SalesAnalytics.jsx"));

const App = () => {
  const location = useLocation();

  // Hide footer on authentication pages
  const hideFooter =
    location.pathname === "/login" ||
    location.pathname === "/register" ||
    location.pathname.includes("dashboard") ||
    location.pathname.startsWith("/analytics/sales") ||
    location.pathname.startsWith("/community") ||
    location.pathname.startsWith("/payments-feedback") ||
    location.pathname.startsWith("/profile") ||
    location.pathname.startsWith("/admin/");
  const hideNavbar = hideFooter;

  return (
    <div className="min-h-dvh bg-slate-950 text-white flex flex-col">

      {!hideNavbar && <Navbar />}

      <main className="flex-1 min-w-0">
        <Suspense fallback={<div className="grid min-h-[60dvh] place-items-center"><div className="h-10 w-10 animate-spin rounded-full border-2 border-zinc-700 border-t-yellow-500" role="status" aria-label="Loading" /></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/service" element={<ServicesPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/workshop" element={<Workshop />} />
          <Route path="/customer-dashboard" element={<DashboardLayout><CustomerDashboard /></DashboardLayout>} />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-vehicles"
            element={
              <ProtectedRoute>
                <MyVehicles />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/book-appointment/:workshopId"
            element={
              <ProtectedRoute>
                <BookService />
              </ProtectedRoute>
            }
          />
          <Route path="/admin-dashboard" element={<RoleRoute allow={["ADMIN"]}><DashboardLayout><AdminDashboard /></DashboardLayout></RoleRoute>} />
          <Route
            path="/admin/bookings"
            element={
              <RoleRoute allow={["ADMIN", "WORKSHOP_MANAGER"]}>
                <DashboardLayout><ManageBookings /></DashboardLayout>
              </RoleRoute>
            }
          />
          <Route
            path="/workshop-dashboard"
            element={
              <RoleRoute allow={["WORKSHOP_MANAGER", "ADMIN"]}>
                <DashboardLayout><WorkshopDashboard /></DashboardLayout>
              </RoleRoute>
            }
          />
          <Route path="/manager-dashboard" element={<RoleRoute allow={["WORKSHOP_MANAGER"]}><ManagerDashboard /></RoleRoute>} />
          <Route path="/service-advisor-dashboard" element={<RoleRoute allow={["SERVICE_ADVISOR"]}><ServiceAdvisorDashboard /></RoleRoute>} />
          <Route path="/mechanic-dashboard" element={<RoleRoute allow={["MECHANIC"]}><MechanicDashboard /></RoleRoute>} />
          <Route path="/payments-feedback" element={<RoleRoute allow={["CUSTOMER"]}><PaymentFeedback /></RoleRoute>} />
          <Route path="/community" element={<RoleRoute allow={["CUSTOMER"]}><Community /></RoleRoute>} />
          <Route
            path="/analytics/sales"
            element={
              <RoleRoute allow={["ADMIN", "WORKSHOP_MANAGER"]}>
                <SalesAnalytics />
              </RoleRoute>
            }
          />
          <Route path="/admin/workshops" element={<RoleRoute allow={["ADMIN"]}><ManageWorkshops /></RoleRoute>} />
          <Route path="/Workshop/:id" element={<WorkshopDetails />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </main>

      {!hideFooter && <Footer />}

    </div>
  );
};

export default App;
