import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import Nav from "./Nav.jsx";

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />

      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 bg-gray-100 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
