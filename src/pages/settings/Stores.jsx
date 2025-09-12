import { Outlet } from "react-router-dom";

export default function Stores(){
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Stores</h2>
        <p className="text-gray-600 text-sm">Store & POS settings</p>
      </div>
      <Outlet />
    </div>
  );
}
