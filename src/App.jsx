import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Home } from "./Fake/Home/Home.jsx";
import { Signin } from "./Fake/Sign/Signin.jsx";
import { Login } from "./Fake/Log/Login.jsx";
import { About } from "./Fake/About/About.jsx";
import { Setting } from "./Fake/Setting/Setting.jsx";
import { Blog } from "./Fake/Blog/Blog.jsx";
import { ProtectedRoute } from "./Fake/utils/ProtectedRoute.jsx";

export const App = () => {
  return (
    <BrowserRouter>
      <Routes>
         <Route path="/" element={<Navigate to="/home" />} />
        <Route path="/signin" element={<Signin />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/about"
          element={
            <ProtectedRoute>
              <About />
            </ProtectedRoute>
          }
        />
        <Route
          path="/blog"
          element={
            <ProtectedRoute>
              <Blog />
            </ProtectedRoute>
          }
        />
       <Route
          path="/setting"
          element={
            <ProtectedRoute>
              <Setting />
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
};
