import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { FaBars } from "react-icons/fa";

function Nav({ onMenuClick }) {
  const { pathname } = useLocation();

  const TITLES = {
    "/items": "Items",
    "/items/list": "Item List",
    "/items/categories": "Categories",
    "/items/modifiers": "Modifiers",
    "/items/discount": "Discounts",

    "/inventory": "Inventory Management",
    "/inventory/purchase-orders": "Purchase Orders",
    "/inventory/transfer-orders": "Transfer Orders",
    "/inventory/stock-adjustments": "Stock Adjustments",
    "/inventory/counts": "Inventory Counts",
    "/inventory/productions": "Productions",
    "/inventory/suppliers": "Suppliers",
    "/inventory/history": "Inventory History",
    "/inventory/valuation": "Inventory Valuation",
  };

  const title = TITLES[pathname] || "Dashboard";

  useEffect(() => {
    document.title = `${title} - My App`;
  }, [title]);

  return (
    <header className="h-14 bg-green-600 text-white flex items-center px-4 font-semibold sticky top-0 z-50">
      {/* Navbar menu button (mobile) */}
      <button
        className="lg:hidden mr-3 p-2 hover:bg-green-700 rounded"
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <FaBars />
      </button>

      <h1 className="text-base sm:text-lg truncate">{title}</h1>
    </header>
  );
}

export default Nav;
