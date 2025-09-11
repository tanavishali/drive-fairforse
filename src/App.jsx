import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";

// Items
import Items from "./pages/items/Items.jsx";
import ItemList from "./pages/items/ItemList.jsx";
import Modifires from "./pages/items/Modifires.jsx";
import Categories from "./pages/items/Categories.jsx";
import Discount  from "./pages/items/Discount.jsx";
// inventory
import Inventory from "./pages/inventory/Inventory.jsx";
import PurchaseOrders from "./pages/inventory/PurchaseOrders.jsx";
import TransferOrders from "./pages/inventory/TransferOrders.jsx";
import StockAdjustments from "./pages/inventory/StockAdjustments.jsx";
import InventoryCounts from "./pages/inventory/InventoryCounts.jsx";
import Productions from "./pages/inventory/Productions.jsx";
import Suppliers from "./pages/inventory/Suppliers.jsx";
import InventoryHistory from "./pages/inventory/InventoryHistory.jsx";
import InventoryValuation from "./pages/inventory/InventoryValuation.jsx";
 function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* Items */}
        <Route path="items" element={<Items />}>
          <Route index element={<Navigate to="list" replace />} />
          <Route path="list" element={<ItemList />} />
          <Route path="Modifires" element={<Modifires />} />
          <Route path="Categories" element={<Categories />} />
          <Route path="Discount" element={<Discount />}/>
        </Route>
 {/* ✅ Inventory management */}
        <Route path="inventory" element={<Inventory />}>
          <Route index element={<Navigate to="purchase-orders" replace />} />
          <Route path="purchase-orders" element={<PurchaseOrders />} />
          <Route path="transfer-orders" element={<TransferOrders />} />
          <Route path="stock-adjustments" element={<StockAdjustments />} />
          <Route path="counts" element={<InventoryCounts />} />
          <Route path="productions" element={<Productions />} />
          <Route path="suppliers" element={<Suppliers />} />
          <Route path="history" element={<InventoryHistory />} />
          <Route path="valuation" element={<InventoryValuation />} />
        </Route>
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/items" replace />} />
      </Route>
    </Routes>
  );
}
export default App