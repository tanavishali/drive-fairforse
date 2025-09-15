// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";

/* Items */
import Items from "./pages/items/Items.jsx";
import ItemList from "./pages/items/itemList/ItemList.jsx";
import Categories from "./pages/items/categories/Categories.jsx";
import { ItemProvider } from "./pages/items/itemList/ItemContext.jsx";
import AddItem from "./pages/items/itemList/AddItem.jsx";
import EditItem from "./pages/items/itemList/EditItem.jsx";

/* Categories context */
import { CategoryProvider } from "./pages/items/categories/CategoryContext.jsx";

/* Discounts */
import Discount from "./pages/items/discount/Discount.jsx";
import AddDiscount from "./pages/items/discount/AddDiscount.jsx";
import EditDiscount from "./pages/items/discount/EditDiscount.jsx";
import { DiscountProvider } from "./pages/items/discount/DiscountContext.jsx";

/* Modifiers */
import Modifires from "./pages/items/modifier/Modifires.jsx";
import AddModifier from "./pages/items/modifier/AddModifier.jsx";
import EditModifier from "./pages/items/modifier/EditModifier.jsx";
import { ModifierProvider } from "./pages/items/modifier/ModifierContext.jsx";

/* Inventory */
import Inventory from "./pages/inventory/Inventory.jsx";
import PurchaseOrders from "./pages/inventory/PurchaseOrders.jsx";
import TransferOrders from "./pages/inventory/TransferOrders.jsx";
import StockAdjustments from "./pages/inventory/StockAdjustments.jsx";
import InventoryCounts from "./pages/inventory/InventoryCounts.jsx";
import Productions from "./pages/inventory/Productions.jsx";
import Suppliers from "./pages/inventory/Suppliers.jsx";
import InventoryHistory from "./pages/inventory/InventoryHistory.jsx";
import InventoryValuation from "./pages/inventory/InventoryValuation.jsx";

/* Reports */
import Reports from "./pages/reports/Reports.jsx";
import SalesSummary from "./pages/reports/SalesSummary.jsx";
import SalesByItem from "./pages/reports/SalesByItem.jsx";
import SalesByCategory from "./pages/reports/SalesByCategory.jsx";
import SalesByEmployee from "./pages/reports/SalesByEmployee.jsx";
import SalesByPaymentType from "./pages/reports/SalesByPaymentType.jsx";
import Receipts from "./pages/reports/Receipts.jsx";
import SalesByModifier from "./pages/reports/SalesByModifier.jsx";
import DiscountsReport from "./pages/reports/DiscountsReport.jsx";
import TaxesReport from "./pages/reports/TaxesReport.jsx";
import ShiftsReport from "./pages/reports/ShiftsReport.jsx";

/* Employee */
import Employee from "./pages/employee/Employee.jsx";
import AccessRights from "./pages/employee/AccessRights.jsx";
import EmployeeList from "./pages/employee/EmployeeList.jsx";
import TimeCards from "./pages/employee/TimeCards.jsx";
import TotalHoursWorked from "./pages/employee/TotalHoursWorked.jsx";

/* Customer */
import Customer from "./pages/customer/Customer.jsx";
import CreateCustomer from "./pages/customer/CreateCustomer.jsx";

/* Settings */
import Settings from "./pages/settings/Settings.jsx";
import Features from "./pages/settings/Features.jsx";
import Billing from "./pages/settings/Billing.jsx";
import PaymentTypes from "./pages/settings/PaymentTypes.jsx";
import Loyalty from "./pages/settings/Loyalty.jsx";
import Taxes from "./pages/settings/Taxes.jsx";
import Receipt from "./pages/settings/Receipt.jsx";
import OpenTickets from "./pages/settings/OpenTickets.jsx";
import KitchenPrinters from "./pages/settings/KitchenPrinters.jsx";
import DiningOptions from "./pages/settings/DiningOptions.jsx";
import Stores from "./pages/settings/Stores.jsx";
import StoresList from "./pages/settings/StoresList.jsx";
import PosDevices from "./pages/settings/PosDevices.jsx";

/* Integrations */
import Integrations from "./pages/integrations/Integrations.jsx";
import Apps from "./pages/integrations/Apps.jsx";
import AccessTokens from "./pages/integrations/AccessTokens.jsx";

/* Help */
import Help from "./pages/help/Help.jsx";
import HelpCenter from "./pages/help/HelpCenter.jsx";
import Community from "./pages/help/Community.jsx";
import LiveChat from "./pages/help/LiveChat.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* ---------------- Items ---------------- */}
        <Route
          path="items"
          element={
            <DiscountProvider>
              <ModifierProvider>
                <CategoryProvider> {/* <-- add this */}
                  <ItemProvider>
                    <Items />
                  </ItemProvider>
                </CategoryProvider>
              </ModifierProvider>
            </DiscountProvider>
          }
        >
          <Route index element={<Navigate to="list" replace />} />
          <Route path="list" element={<ItemList />} />
          <Route path="categories" element={<Categories />} />

          {/* Item add/edit */}
          <Route path="new" element={<AddItem />} />
          <Route path=":id" element={<EditItem />} />

          {/* Discount */}
          <Route path="discount" element={<Discount />} />
          <Route path="discount/new" element={<AddDiscount />} />
          <Route path="discount/:id" element={<EditDiscount />} />

          {/* Modifiers */}
          <Route path="modifiers" element={<Modifires />} />
          <Route path="modifiers/new" element={<AddModifier />} />
          <Route path="modifiers/:id" element={<EditModifier />} />
          <Route path="Modifires" element={<Modifires />} />
        </Route>

        {/* ---------------- Inventory ---------------- */}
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

        {/* ---------------- Reports ---------------- */}
        <Route path="reports" element={<Reports />}>
          <Route index element={<Navigate to="summary" replace />} />
          <Route path="summary" element={<SalesSummary />} />
          <Route path="items" element={<SalesByItem />} />
          <Route path="categories" element={<SalesByCategory />} />
          <Route path="employees" element={<SalesByEmployee />} />
          <Route path="payment-types" element={<SalesByPaymentType />} />
          <Route path="receipts" element={<Receipts />} />
          <Route path="modifiers" element={<SalesByModifier />} />
          <Route path="discounts" element={<DiscountsReport />} />
          <Route path="taxes" element={<TaxesReport />} />
          <Route path="shifts" element={<ShiftsReport />} />
        </Route>

        {/* ---------------- Employee ---------------- */}
        <Route path="employee" element={<Employee />}>
          <Route index element={<Navigate to="employee-list" replace />} />
          <Route path="employee-list" element={<EmployeeList />} />
          <Route path="accessRights" element={<AccessRights />} />
          <Route path="timecards" element={<TimeCards />} />
          <Route path="totalHoursWorked" element={<TotalHoursWorked />} />
        </Route>

        {/* ---------------- Customer ---------------- */}
        <Route path="customer" element={<Customer />}>
          <Route index element={<Navigate to="customer" replace />} />
          <Route path="customer" element={<CreateCustomer />} />
        </Route>

        {/* ---------------- Settings ---------------- */}
        <Route path="settings" element={<Settings />}>
          <Route index element={<Navigate to="features" replace />} />
          <Route path="features" element={<Features />} />
          <Route path="billing" element={<Billing />} />
          <Route path="payment-types" element={<PaymentTypes />} />
          <Route path="loyalty" element={<Loyalty />} />
          <Route path="taxes" element={<Taxes />} />
          <Route path="receipt" element={<Receipt />} />
          <Route path="open-tickets" element={<OpenTickets />} />
          <Route path="kitchen-printers" element={<KitchenPrinters />} />
          <Route path="dining-options" element={<DiningOptions />} />
          <Route path="stores" element={<Stores />}>
            <Route index element={<Navigate to="list" replace />} />
            <Route path="list" element={<StoresList />} />
            <Route path="pos-devices" element={<PosDevices />} />
          </Route>
        </Route>

        {/* ---------------- Integrations ---------------- */}
        <Route path="integrations" element={<Integrations />}>
          <Route index element={<Navigate to="apps" replace />} />
          <Route path="apps" element={<Apps />} />
          <Route path="access-tokens" element={<AccessTokens />} />
        </Route>

        {/* ---------------- Help ---------------- */}
        <Route path="help" element={<Help />}>
          <Route index element={<Navigate to="help-center" replace />} />
          <Route path="help-center" element={<HelpCenter />} />
          <Route path="community" element={<Community />} />
          <Route path="live-chat" element={<LiveChat />} />
        </Route>

        <Route path="*" element={<Navigate to="/items" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
