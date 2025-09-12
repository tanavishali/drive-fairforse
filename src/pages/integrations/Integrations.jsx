import { Outlet } from "react-router-dom";

export default function Integrations() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Integrations</h1>
      <Outlet />
    </div>
  );
}
