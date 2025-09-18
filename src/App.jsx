import { BrowserRouter, Routes, Route } from "react-router-dom";
import SidebarLayout from "./layouts/SidebarLayout";

import Home from "./pages/Home";
import MyDrive from "./pages/MyDrive";
import Recent from "./pages/Recent";
import Starred from "./pages/Starred";
import Bin from "./pages/Bin";
import Storage from "./pages/Storage";
import NotFound from "./pages/NotFound";
import FolderView from "./pages/FolderView";
import Signup from "./pages/signup";
import Login from "./pages/login";
import OtpVerification from "./pages/OtpVerification";
import SetPassword from "./pages/SetPassword";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="otp/:id" element={<OtpVerification />} />
        <Route path="set-password/:id" element={<SetPassword />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<SidebarLayout />}>
            <Route index element={<Home />} />
            <Route path="my-drive" element={<MyDrive />} />
            <Route path="folder/:id" element={<FolderView />} />
            <Route path="recent" element={<Recent />} />
            <Route path="starred" element={<Starred />} />
            <Route path="bin" element={<Bin />} />
            <Route path="storage" element={<Storage />} />
          </Route>
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
