import { useLocation } from "react-router-dom";
import { useEffect } from "react";

function Nav() {
  const { pathname } = useLocation();
const location =useLocation();
console.log("i am locaton",location);

  // Map of titles
  const TITLES = {
    "/items": "Items",
    "/items/list": "Item List",
    "/items/categories": "Categories",
    "/items/Modifires": "Modifiers",
    "/items/Discount": "Discounts",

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
    <header className="h-14 bg-green-300 text-white flex items-center px-4 sm:px-6 font-semibold sticky top-0 z-50">
      <h1 className="text-sm sm:text-base md:text-lg truncate">{title}</h1>
    </header>
  );
}

export default Nav;
