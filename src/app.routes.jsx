import { createBrowserRouter, Navigate } from "react-router-dom";
import Login from "./features/auth/pages/Login.jsx";
import Resgister from "./features/auth/pages/Resgister.jsx";
import VerifyEmail from "./features/auth/pages/VerifyEmail.jsx";
import Protected from "./features/auth/components/Protected.jsx";
import AdminProtected from "./features/auth/components/AdminProtected.jsx";
import Home from "./features/interview/pages/Home.jsx";
import InterviewPlan from "./features/interview/pages/InterviewPlan.jsx";
import MockInterview from "./features/interview/pages/MockInterview.jsx";
import ResumeBuilder from "./features/interview/pages/ResumeBuilder.jsx";
import Interview from "./features/interview/pages/Interview.jsx";
import Profile from "./features/auth/pages/Profile.jsx";
import PasswordReset from "./features/auth/pages/PasswordReset.jsx";
import Admin from "./features/platform/pages/Admin.jsx";
import Contact from "./features/platform/pages/Contact.jsx";
import PublicPage from "./features/platform/pages/PublicPage.jsx";
import Billing from "./features/platform/pages/Billing.jsx";
import AppShell from "./shared/AppShell.jsx";
import RouteError from "./shared/RouteError.jsx";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
    errorElement: <RouteError />,
  },
  {
    path: "/verify-email",
    element: <VerifyEmail />,
    errorElement: <RouteError />,
  },
  {
    path: "/register",
    element: <Resgister />,
    errorElement: <RouteError />,
  },
  {
    path: "/forgot-password",
    element: <PasswordReset />,
    errorElement: <RouteError />,
  },
  {
    path: "/reset-password",
    element: <PasswordReset />,
    errorElement: <RouteError />,
  },
  {
    element: <Protected><AppShell /></Protected>,
    errorElement: <RouteError />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/interview-plan", element: <InterviewPlan /> },
      { path: "/mock-interview", element: <MockInterview /> },
      { path: "/resume-builder", element: <ResumeBuilder /> },
      { path: "/profile", element: <Profile /> },
      { path: "/billing", element: <Billing /> },
      { path: "/contact", element: <Contact /> },
      { path: "/pages/:pageKey", element: <PublicPage /> },
      { path: "/interview/:interviewId", element: <Interview /> },
    ],
  },
  {
    path: "/admin/:section?",
    element: <AdminProtected><Admin /></AdminProtected>,
    errorElement: <RouteError />,
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
