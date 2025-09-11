import { useLocation } from "react-router-dom";
import { useEffect } from "react";

function Nav() {
  const { pathname } = useLocation();
console.log(pathname);

  // Map of titles
  const TITLES = {
    "/items": "Items",
    "/items/list": "Item List",
    "/items/categories": "Categories",
    "/items/modifiers": "Modifiers",
    "/items/discount": "Discounts",
    "/items/reports": "Item Reports",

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

  // Pick title based on pathname
  const title = TITLES[pathname] || "Dashboard";

  // Update tab title
  useEffect(() => {
    document.title = `${title} - My App`;
  }, [title]);

  return (
    <header className="h-14 bg-green-600 text-white flex items-center px-6 font-semibold sticky top-0 z-50">
      {title}
    </header>
  );
}

export default Nav;
