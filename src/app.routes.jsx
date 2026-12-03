import {createBrowserRouter} from  'react-router-dom'
import Login from './features/auth/pages/Login.jsx'
import Resgister from './features/auth/pages/Resgister.jsx'
import VerifyEmail from './features/auth/pages/VerifyEmail.jsx'
import MockInterview from './features/interview/pages/MockInterview.jsx'
import Protected from './features/auth/components/Protected.jsx'
import Home from './features/interview/pages/Home.jsx'
import Interview from './features/interview/pages/Interview.jsx'


export const router =createBrowserRouter([
   {
    path:'/login',
    element:<Login/>
   },
   {
    path:'/verify-email',
    element:<VerifyEmail/>
   },
   {
    path:'/register',
    element:<Resgister/>
   },{
      path:'/',
      element:<Protected><Home/></Protected> 
   },
   {
      path:'/mock-interview',
      element:<Protected><MockInterview/></Protected>
   },
   {
      path:'/interview/:interviewId',
      element:<Protected><Interview/></Protected>
   }
])
