import { useNavigate } from "react-router-dom";
import { useDiscounts } from "./DiscountContext";
import { useState } from "react";
import { motion } from "framer-motion";

export default function AddDiscountPage() {
  const navigate = useNavigate();
  const { addDiscount } = useDiscounts();

  const [discountName, setDiscountName] = useState("");
  const [discountType, setDiscountType] = useState("percentage"); // "percentage" | "amount"
  const [discountValue, setDiscountValue] = useState("");
  const [isRestricted, setIsRestricted] = useState(false);

  const handleSaveDiscount = (e) => {
    e.preventDefault();
    addDiscount({
      name: discountName.trim(),
      type: discountType,
      value: Number(discountValue),
      restricted: isRestricted,
    });
    navigate("/items/discount");
  };

  return (
    <div className="px-3 py-4">
      {/* compact centered card */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mx-auto w-full max-w-lg bg-white rounded-2xl border shadow-sm p-5"
      >
        {/* icon + title */}
        <div className="mx-auto h-14 w-14 rounded-full bg-green-500 text-white grid place-items-center text-2xl shadow">
          🏷️
        </div>
        <h2 className="mt-3 text-center text-xl font-semibold text-gray-900">
          Create discount
        </h2>

        <form onSubmit={handleSaveDiscount} className="mt-4 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs text-gray-600">Name</label>
            <input
              type="text"
              placeholder="Discount name"
              value={discountName}
              onChange={(e) => setDiscountName(e.target.value)}
              required
              className="mt-1 w-full border-b py-1.5 text-sm focus:outline-none focus:border-green-600"
            />
          </div>

          {/* Type */}
          <div>
            <span className="block text-xs text-gray-600 mb-1">Type</span>
            <div className="flex gap-6">
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="discountType"
                  value="percentage"
                  checked={discountType === "percentage"}
                  onChange={() => setDiscountType("percentage")}
                  className="h-4 w-4 text-green-600 focus:ring-green-600"
                />
                Percentage
              </label>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="discountType"
                  value="amount"
                  checked={discountType === "amount"}
                  onChange={() => setDiscountType("amount")}
                  className="h-4 w-4 text-green-600 focus:ring-green-600"
                />
                Amount
              </label>
            </div>
          </div>

          {/* Value with prefix/suffix */}
          <div>
            <label className="block text-xs text-gray-600">Value</label>
            <div className="relative mt-1">
              {discountType === "amount" && (
                <span className="absolute left-0.5 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                  Rs
                </span>
              )}
              <input
                type="number"
                placeholder={discountType === "amount" ? "500" : "10"}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                required
                className={`w-full border-b py-1.5 text-sm focus:outline-none focus:border-green-600 ${
                  discountType === "amount" ? "pl-6" : ""
                } ${discountType === "percentage" ? "pr-6" : ""}`}
              />
              {discountType === "percentage" && (
                <span className="absolute right-0.5 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                  %
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] text-gray-500">
              To indicate the value upon sale, leave the field blank.
            </p>
          </div>

          {/* Restricted access toggle */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-gray-700">
                Restricted access
              </p>
              <p className="text-xs text-gray-500">
                Only employees with appropriate access rights can apply this
                discount.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isRestricted}
                onChange={(e) => setIsRestricted(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-10 h-5 bg-gray-300 rounded-full peer-checked:bg-green-500 transition">
                <span className="absolute top-0.5 left-0.5 h-4 w-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5" />
              </div>
            </label>
          </div>

          {/* Actions */}
          <div className="mt-4 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => navigate("/items/discount")}
              className="px-3 py-1.5 rounded border shadow-sm bg-white hover:bg-gray-50 text-sm"
            >
              Cancel
            </button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="px-4 py-1.5 rounded bg-green-600 text-white shadow hover:bg-green-700 text-sm"
            >
              Save
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
