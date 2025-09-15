import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaChartBar,
  FaBoxOpen,
  FaUserFriends,
  FaPuzzlePiece,
  FaQuestionCircle,
  FaShoppingBasket,
  FaUserTie,
  FaBars,
  // sub-icons
  FaList,
  FaTags,
  FaPercent,
  FaClipboardList,
  FaMoneyBill,
  FaReceipt,
  FaLayerGroup,
  FaClock,
} from "react-icons/fa";
import { IoSettingsSharp } from "react-icons/io5";

/* ---------- constants ---------- */
const COLLAPSED_WIDTH = 90;
const EXPANDED_WIDTH = 260;
const MOBILE_WIDTH = 320;

/* ---------- nav link style ---------- */
const navLinkClasses = ({ isActive }) =>
  `block text-sm px-6 py-2.5 rounded-md transition-all duration-200
   ${
     isActive
       ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md"
       : "text-black/80 hover:bg-green-50 hover:text-green-600"
   }`;

/* ---------- grouped navigation data (now with sub-icons) ---------- */
const navigationGroups = [
  {
    title: "Reports",
    key: "reports",
    icon: <FaChartBar className="text-green-600" />,
    links: [
      { to: "/reports/summary", label: "Sales summary", icon: <FaMoneyBill className="mr-2 text-gray-400" /> },
      { to: "/reports/items", label: "Sales by item", icon: <FaList className="mr-2 text-gray-400" /> },
      { to: "/reports/categories", label: "Sales by category", icon: <FaLayerGroup className="mr-2 text-gray-400" /> },
      { to: "/reports/employees", label: "Sales by employee", icon: <FaUserTie className="mr-2 text-gray-400" /> },
      { to: "/reports/payment-types", label: "Sales by payment type", icon: <FaMoneyBill className="mr-2 text-gray-400" /> },
      { to: "/reports/receipts", label: "Receipts", icon: <FaReceipt className="mr-2 text-gray-400" /> },
      { to: "/reports/modifiers", label: "Sales by modifier", icon: <FaPuzzlePiece className="mr-2 text-gray-400" /> },
      { to: "/reports/discounts", label: "Discounts", icon: <FaPercent className="mr-2 text-gray-400" /> },
      { to: "/reports/taxes", label: "Taxes", icon: <FaTags className="mr-2 text-gray-400" /> },
      { to: "/reports/shifts", label: "Shifts", icon: <FaClock className="mr-2 text-gray-400" /> },
    ],
  },
  {
    title: "Items",
    key: "items",
    icon: <FaShoppingBasket className="text-pink-600" />,
    links: [
      { to: "/items/list", label: "Item List", icon: <FaClipboardList className="mr-2 text-gray-400" /> },
      { to: "/items/categories", label: "Categories", icon: <FaTags className="mr-2 text-gray-400" /> },
      { to: "/items/modifiers", label: "Modifiers", icon: <FaPuzzlePiece className="mr-2 text-gray-400" /> }, // fixed path
      { to: "/items/discount", label: "Discount", icon: <FaPercent className="mr-2 text-gray-400" /> },
    ],
  },
  {
    title: "Inventory Management",
    key: "inventory",
    icon: <FaBoxOpen className="text-blue-600" />,
    links: [
      { to: "/inventory/purchase-orders", label: "Purchase Orders", icon: <FaClipboardList className="mr-2 text-gray-400" /> },
      { to: "/inventory/transfer-orders", label: "Transfer Orders", icon: <FaClipboardList className="mr-2 text-gray-400" /> },
      { to: "/inventory/stock-adjustments", label: "Stock Adjustments", icon: <FaClipboardList className="mr-2 text-gray-400" /> },
      { to: "/inventory/counts", label: "Inventory Counts", icon: <FaClipboardList className="mr-2 text-gray-400" /> },
      { to: "/inventory/productions", label: "Productions", icon: <FaClipboardList className="mr-2 text-gray-400" /> },
      { to: "/inventory/suppliers", label: "Suppliers", icon: <FaUserFriends className="mr-2 text-gray-400" /> },
      { to: "/inventory/history", label: "Inventory History", icon: <FaClipboardList className="mr-2 text-gray-400" /> },
      { to: "/inventory/valuation", label: "Inventory Valuation", icon: <FaClipboardList className="mr-2 text-gray-400" /> },
    ],
  },
  {
    title: "Employees",
    key: "employee",
    icon: <FaUserTie className="text-emerald-600" />,
    links: [
      { to: "/employee/employee-list", label: "Employee List", icon: <FaUserTie className="mr-2 text-gray-400" /> },
      { to: "/employee/accessRights", label: "Access Rights", icon: <FaUserTie className="mr-2 text-gray-400" /> },
      { to: "/employee/timecards", label: "Timecards", icon: <FaClock className="mr-2 text-gray-400" /> },
      { to: "/employee/totalHoursWorked", label: "Total hours worked", icon: <FaClock className="mr-2 text-gray-400" /> },
    ],
  },
  {
    title: "Customers",
    key: "customers",
    icon: <FaUserFriends className="text-indigo-600" />,
    links: [
      { to: "/customer/customer", label: "Customer", icon: <FaUserFriends className="mr-2 text-gray-400" /> },
    ],
  },
  {
    title: "Integrations",
    key: "integrations",
    icon: <FaPuzzlePiece className="text-yellow-700" />,
    links: [
      { to: "/integrations/apps", label: "Apps", icon: <FaPuzzlePiece className="mr-2 text-gray-400" /> },
      { to: "/integrations/access-tokens", label: "Access tokens", icon: <FaPuzzlePiece className="mr-2 text-gray-400" /> },
    ],
  },
  {
    title: "Settings",
    key: "settings",
    icon: <IoSettingsSharp className="text-gray-600" />,
    links: [
      { to: "/settings/features", label: "Features", icon: <IoSettingsSharp className="mr-2 text-gray-400" /> },
      { to: "/settings/billing", label: "Billing & subscriptions", icon: <FaMoneyBill className="mr-2 text-gray-400" /> },
      { to: "/settings/payment-types", label: "Payment types", icon: <FaMoneyBill className="mr-2 text-gray-400" /> },
      { to: "/settings/loyalty", label: "Loyalty", icon: <FaPercent className="mr-2 text-gray-400" /> },
      { to: "/settings/taxes", label: "Taxes", icon: <FaTags className="mr-2 text-gray-400" /> },
      { to: "/settings/receipt", label: "Receipt", icon: <FaReceipt className="mr-2 text-gray-400" /> },
      { to: "/settings/open-tickets", label: "Open tickets", icon: <FaClipboardList className="mr-2 text-gray-400" /> },
      { to: "/settings/kitchen-printers", label: "Kitchen printers", icon: <FaClipboardList className="mr-2 text-gray-400" /> },
      { to: "/settings/dining-options", label: "Dining options", icon: <FaClipboardList className="mr-2 text-gray-400" /> },
      { to: "/settings/stores/list", label: "Stores", icon: <FaBoxOpen className="mr-2 text-gray-400" /> },
      { to: "/settings/stores/pos-devices", label: "POS devices", icon: <FaBoxOpen className="mr-2 text-gray-400" /> },
    ],
  },
  {
    title: "Help",
    key: "help",
    icon: <FaQuestionCircle className="text-sky-600" />,
    links: [
      { to: "/help/help-center", label: "Help center", icon: <FaQuestionCircle className="mr-2 text-gray-400" /> },
      { to: "/help/community", label: "Community", icon: <FaQuestionCircle className="mr-2 text-gray-400" /> },
      { to: "/help/live-chat", label: "Live chat", icon: <FaQuestionCircle className="mr-2 text-gray-400" /> },
    ],
  },
];

function Sidebar() {
  const { pathname } = useLocation();

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState({});
  const [flyoutGroupKey, setFlyoutGroupKey] = useState(null);
  const [flyoutTop, setFlyoutTop] = useState(12);

  const railRef = useRef(null);
  const flyoutRef = useRef(null);

  /* Sync active group on route change */
  useEffect(() => {
    const nextExpanded = {};
    navigationGroups.forEach((group) => {
      nextExpanded[group.key] = pathname.startsWith(`/${group.key}`);
    });
    setExpandedGroups(nextExpanded);
    setIsMobileOpen(false);
    setFlyoutGroupKey(null);
  }, [pathname]);

  /* Prevent body scroll when mobile drawer is open */
  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  /* Close flyout when clicking outside or pressing ESC */
  useEffect(() => {
    function handleClickOutside(event) {
      if (!flyoutGroupKey) return;
      if (
        railRef.current?.contains(event.target) ||
        flyoutRef.current?.contains(event.target)
      )
        return;
      setFlyoutGroupKey(null);
    }

    function handleEscape(event) {
      if (event.key === "Escape") setFlyoutGroupKey(null);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [flyoutGroupKey]);

  /* Find the active group key */
  const activeGroupKey = useMemo(
    () =>
      navigationGroups.find((group) =>
        pathname.startsWith(`/${group.key}`)
      )?.key ?? null,
    [pathname]
  );

  /* Handle group click */
  const handleGroupClick = (event, group) => {
    if (isCollapsed) {
      const rect = event.currentTarget.getBoundingClientRect();
      const panelHeight = 280;
      const top = Math.max(
        12,
        Math.min(window.innerHeight - panelHeight - 12, rect.top - 12)
      );
      setFlyoutTop(top);
      setFlyoutGroupKey((prevKey) => (prevKey === group.key ? null : group.key));
    } else {
      setExpandedGroups((prev) => ({
        ...prev,
        [group.key]: !prev[group.key],
      }));
    }
  };

  /* Collapse sidebar after selecting a page */
  const handleNavSelection = () => {
    if (!isCollapsed) setIsCollapsed(true);
    setIsMobileOpen(false);
    setFlyoutGroupKey(null);
  };

  /* Header */
  const DrawerHeader = (
    <div className="flex items-center justify-between px-3 py-3 border-b bg-gradient-to-r from-green-50 to-green-100">
      <button
        onClick={() => setIsCollapsed((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-green-200/60 transition-all duration-200"
        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <FaBars />
        {!isCollapsed}
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile toggle button */}
      <button
        className="lg:hidden fixed z-[60] top-3 left-3 p-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-md shadow-md hover:scale-105 transition"
        onClick={() => setIsMobileOpen((prev) => !prev)}
        aria-label="Toggle menu"
      >
        {isMobileOpen ? "✕" : <FaBars />}
      </button>

      {/* Mobile backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity lg:hidden ${
          isMobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsMobileOpen(false)}
      />

      {/* Desktop sidebar */}
      <motion.aside
        ref={railRef}
        animate={{ width: isCollapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="fixed top-14 left-0 z-40 hidden h-[calc(100%-56px)] bg-white border-r shadow-lg lg:flex flex-col"
        role="navigation"
        aria-label="Main navigation"
      >
        {DrawerHeader}

        <nav className="flex-1 overflow-y-auto p-2">
          {navigationGroups.map((group) => (
            <div key={group.key} className="mb-1">
              <button
                className={`relative group w-full flex items-center justify-between h-14 px-5 pr-4 text-left rounded-md transition-all duration-200
                ${
                  activeGroupKey === group.key
                    ? "bg-green-50 text-green-700"
                    : "hover:bg-green-50 hover:shadow-sm"
                }`}
                onClick={(e) => handleGroupClick(e, group)}
                title={isCollapsed ? group.title : undefined}
              >
                {isCollapsed && activeGroupKey === group.key && (
                  <span className="absolute left-0 top-0 h-full w-1.5 bg-green-600 rounded-r" />
                )}

                <div className="flex items-center gap-3 text-black/87 group-hover:scale-105 transition-transform">
                  <span className="text-lg shrink-0">{group.icon}</span>
                  {!isCollapsed && (
                    <span className="text-sm font-medium">{group.title}</span>
                  )}
                </div>

                {!isCollapsed && (
                  <motion.svg
                    animate={{
                      rotate: expandedGroups[group.key] ? 180 : 0,
                    }}
                    transition={{ duration: 0.2 }}
                    className="w-4 h-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M5.5 7l4.5 4 4.5-4" />
                  </motion.svg>
                )}
              </button>

              {/* Children */}
              <AnimatePresence>
                {!isCollapsed && expandedGroups[group.key] && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="mt-1 ml-9 space-y-[2px] overflow-hidden"
                  >
                    {group.links.map((link) => (
                      <NavLink
                        key={link.to}
                        to={link.to}
                        className={navLinkClasses}
                        onClick={handleNavSelection}
                      >
                        <span className="inline-flex items-center">
                          {link.icon}
                          {link.label}
                        </span>
                      </NavLink>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </nav>
      </motion.aside>

      {/* Flyout (collapsed mode) */}
      <AnimatePresence>
        {isCollapsed && flyoutGroupKey && (
          <motion.div
            ref={flyoutRef}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="fixed top-14 left-[90px] z-[55] w-80 rounded-lg border bg-white shadow-2xl"
            style={{ top: flyoutTop }}
          >
            <ul className="py-2 max-h-[70vh] overflow-y-auto">
              {(navigationGroups.find((g) => g.key === flyoutGroupKey)?.links ??
                []
              ).map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    className={navLinkClasses}
                    onClick={handleNavSelection}
                  >
                    <span className="inline-flex items-center">
                      {link.icon}
                      {link.label}
                    </span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile drawer */}
      <motion.aside
        initial={false}
        animate={{ x: isMobileOpen ? 0 : -MOBILE_WIDTH }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="fixed top-0 left-0 z-50 h-full max-w-[90vw] border-r bg-white shadow-xl lg:hidden"
        style={{ width: MOBILE_WIDTH }}
        role="dialog"
        aria-modal="true"
      >
        {DrawerHeader}
        <nav className="p-2 h-[calc(100%-48px)] overflow-y-auto">
          {navigationGroups.map((group) => (
            <div key={group.key} className="mb-1">
              <button
                className={`w-full flex items-center justify-between h-14 px-4 text-left rounded-md transition-all duration-200
                ${
                  activeGroupKey === group.key
                    ? "bg-green-50 text-green-700"
                    : "hover:bg-green-50"
                }`}
                onClick={() =>
                  setExpandedGroups((prev) => ({
                    ...prev,
                    [group.key]: !prev[group.key],
                  }))
                }
              >
                <div className="flex items-center gap-3 text-black/87">
                  <span className="text-lg">{group.icon}</span>
                  <span className="text-sm font-medium">{group.title}</span>
                </div>
                <motion.svg
                  animate={{
                    rotate: expandedGroups[group.key] ? 180 : 0,
                  }}
                  transition={{ duration: 0.2 }}
                  className="w-4 h-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M5.5 7l4.5 4 4.5-4" />
                </motion.svg>
              </button>

              <AnimatePresence>
                {expandedGroups[group.key] && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="mt-1 ml-9 space-y-[2px]"
                  >
                    {group.links.map((link) => (
                      <NavLink
                        key={link.to}
                        to={link.to}
                        className={navLinkClasses}
                        onClick={handleNavSelection}
                      >
                        <span className="inline-flex items-center">
                          {link.icon}
                          {link.label}
                        </span>
                      </NavLink>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </nav>
      </motion.aside>

      {/* Spacer */}
      <div
        className="hidden lg:block"
        style={{ width: isCollapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH }}
      />
    </>
  );
}
export default Sidebar;
