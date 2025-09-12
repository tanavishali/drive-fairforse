import { Outlet } from "react-router-dom";

export default function Settings() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Settings</h1>
      <Outlet />
    </div>
  );
}
