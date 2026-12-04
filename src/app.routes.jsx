import { createBrowserRouter } from "react-router-dom";
import Login from './features/auth/pages/Login.jsx'
import Resgister from './features/auth/pages/Resgister.jsx'
import VerifyEmail from './features/auth/pages/VerifyEmail.jsx'
import MockInterview from './features/interview/pages/MockInterview.jsx'
import Protected from './features/auth/components/Protected.jsx'
import Home from './features/interview/pages/Home.jsx'
import Interview from './features/interview/pages/Interview.jsx'
import RouteError from "./shared/RouteError.jsx";
import Profile from "./features/auth/pages/Profile.jsx";
import PasswordReset from "./features/auth/pages/PasswordReset.jsx";
import AdminProtected from "./features/auth/components/AdminProtected.jsx";
import Admin from "./features/platform/pages/Admin.jsx";
import Contact from "./features/platform/pages/Contact.jsx";
import PublicPage from "./features/platform/pages/PublicPage.jsx";
import Billing from "./features/platform/pages/Billing.jsx";

export const router =createBrowserRouter([
   {
    path:'/login',
    element:<Login/>,
    errorElement:<RouteError/>
   },
   {
    path:'/verify-email',
    element:<VerifyEmail/>,
    errorElement:<RouteError/>
   },
   {
    path:'/register',
    element:<Resgister/>,
    errorElement:<RouteError/>
   },{
      path:'/forgot-password',
      element:<PasswordReset/>,
      errorElement:<RouteError/>
   },{
      path:'/reset-password',
      element:<PasswordReset/>,
      errorElement:<RouteError/>
   },{
      path:'/pages/:pageKey',
      element:<Protected><PublicPage/></Protected>,
      errorElement:<RouteError/>
   },{
      path:'/contact',
      element:<Protected><Contact/></Protected>,
      errorElement:<RouteError/>
   },{
      path:'/',
      element:<Protected><Home/></Protected>,
      errorElement:<RouteError/>
   },
   {
      path:'/billing',
      element:<Protected><Billing/></Protected>,
      errorElement:<RouteError/>
   },
   {
      path:'/admin',
      element:<AdminProtected><Admin/></AdminProtected>,
      errorElement:<RouteError/>
   },
   {
      path:'/mock-interview',
      element:<Protected><MockInterview/></Protected>,
      errorElement:<RouteError/>
   },
   {
      path:'/profile',
      element:<Protected><Profile/></Protected>,
      errorElement:<RouteError/>
   },
   {
      path:'/interview/:interviewId',
      element:<Protected><Interview/></Protected>,
      errorElement:<RouteError/>
   }
])
