import { NavLink, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

const linkCls = ({ isActive }) =>
  `block px-4 py-2 rounded hover:bg-gray-100 ${
    isActive ? "text-green-600 font-semibold" : "text-gray-800"
  }`;

const routeLinks = [
  {
    title: "Items",
    key: "items",
    links: [
      { to: "/items/list", label: "Item List" },
      { to: "/items/categories", label: "Categories" },
      { to: "/items/Modifires", label: "Modifiers" },
      { to: "/items/Discount", label: "Discount" },
    ],
  },
  {
    title: "Inventory Management",
    key: "inventory",
    links: [
      { to: "/inventory/purchase-orders", label: "Purchase Orders" },
      { to: "/inventory/transfer-orders", label: "Transfer Orders" },
      { to: "/inventory/stock-adjustments", label: "Stock Adjustments" },
      { to: "/inventory/counts", label: "Inventory Counts" },
      { to: "/inventory/productions", label: "Productions" },
      { to: "/inventory/suppliers", label: "Suppliers" },
      { to: "/inventory/history", label: "Inventory History" },
      { to: "/inventory/valuation", label: "Inventory Valuation" },
    ],
  },
];

function Sidebar() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState({});
  const [mobileOpen, setMobileOpen] = useState(false);

  // auto-open correct group based on route
  useEffect(() => {
    const newOpen = {};
    routeLinks.forEach((value) => {
      newOpen[value.key] = pathname.startsWith(`/${value.key}`);
    });
    setOpen(newOpen);
  }, [pathname]);

  return (
    <>
      {/* Mobile Toggle Button (visible only on small screens) */}
      <button
        className="lg:hidden fixed  z-50 p-2 bg-green-600 text-white rounded-md"
        onClick={() => setMobileOpen((prev) => !prev)}
      >
        {mobileOpen ? "✕" : "☰"}
      </button>

      {/* Overlay (when sidebar is open on mobile) */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white border-r transform z-50 transition-transform duration-300
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"} 
          lg:translate-x-0 lg:static`}
      >
        <nav className="p-3 space-y-2">
          {routeLinks.map((value) => (
            <div key={value.key}>
              {/* Parent Button */}
              <button
                className={`w-full flex items-center justify-between px-3 py-2 text-left rounded hover:bg-gray-100 ${
                  pathname.startsWith(`/${value.key}`) ? "bg-gray-50" : ""
                }`}
                onClick={() =>
                  setOpen((prev) => ({ ...prev, [value.key]: !prev[value.key] }))
                }
                aria-expanded={open[value.key]}
              >
                <span className="text-gray-900">{value.title}</span>
                <svg
                  className={`w-4 h-4 transition-transform ${
                    open[value.key] ? "rotate-180" : ""
                  }`}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M5.5 7l4.5 4 4.5-4" />
                </svg>
              </button>

              {/* Sub Links */}
              {open[value.key] && (
                <div className="ml-8 mt-1 space-y-1">
                  {value.links.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      className={linkCls}
                      onClick={() => setMobileOpen(false)} // close on mobile when link clicked
                    >
                      {link.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
