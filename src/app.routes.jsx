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
      path:'/',
      element:<Protected><Home/></Protected>,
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
