import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx';
import { createBrowserRouter, RouterProvider } from 'react-router';
import MainLayout from './layouts/mainLayout.jsx';
import AuthLayout from "./layouts/authLayout.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ChatApp from "./pages/ChatApp.jsx";

const router = createBrowserRouter([
     {
        path:"/",
        element:<AuthLayout/>,
        children:[
           {
              path:"",
              element:<Login/>,
           },
           {
              path:"register",
              element:<Register/>
           }
        ]
     },
     {
        path:"/main",
        element:<MainLayout/>,
        children:[
          {
            path:"",
            element:<ChatApp/>
          }
        ]
     }
])

createRoot(document.getElementById('root')).render(
  <RouterProvider router={router}>
     <App/>
  </RouterProvider>
  
)
