import { Outlet } from "react-router-dom";

export default function Help() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Help</h1>
      <Outlet />
    </div>
  );
}
