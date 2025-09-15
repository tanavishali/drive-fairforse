import { useParams, useNavigate } from "react-router-dom";
import { useDiscounts } from "./DiscountContext";
import { useMemo, useState } from "react";

export default function EditDiscount() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { discounts, updateDiscount, deleteDiscount } = useDiscounts();

  const current = useMemo(
    () => discounts.find((d) => d.id === id),
    [discounts, id]
  );

  if (!current) {
    return (
      <div className="px-3 py-4">
        <div className="mx-auto w-full max-w-lg bg-white rounded-2xl border shadow-sm p-5 text-center">
          <p className="text-gray-700">Discount not found.</p>
          <button
            onClick={() => navigate("/items/discount")}
            className="mt-3 px-3 py-1.5 rounded border shadow-sm bg-white hover:bg-gray-50 text-sm"
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  const [name, setName] = useState(current.name);
  const [type, setType] = useState(current.type);
  const [value, setValue] = useState(String(current.value));
  const [restricted, setRestricted] = useState(!!current.restricted);

  const handleUpdate = (e) => {
    e.preventDefault();
    updateDiscount(id, {
      name: name.trim(),
      type,
      value: Number(value),
      restricted,
    });
    navigate("/items/discount");
  };

  const handleDelete = () => {
    deleteDiscount(id);
    navigate("/items/discount");
  };

  return (
    <div className="px-3 py-4">
      <div className="mx-auto w-full max-w-lg bg-white rounded-2xl border shadow-sm p-5">
        <div className="mx-auto h-14 w-14 rounded-full bg-pink-500 text-white grid place-items-center text-2xl">
          🏷️
        </div>
        <h2 className="mt-3 text-center text-xl font-semibold text-gray-900">
          Edit discount
        </h2>

        <form onSubmit={handleUpdate} className="mt-4 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs text-gray-600">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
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
                  name="type"
                  value="percentage"
                  checked={type === "percentage"}
                  onChange={() => setType("percentage")}
                  className="h-4 w-4 text-green-600 focus:ring-green-600"
                />
                Percentage
              </label>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="type"
                  value="amount"
                  checked={type === "amount"}
                  onChange={() => setType("amount")}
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
              {type === "amount" && (
                <span className="absolute left-0.5 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                  Rs
                </span>
              )}
              <input
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
                className={`w-full border-b py-1.5 text-sm focus:outline-none focus:border-green-600 ${
                  type === "amount" ? "pl-6" : ""
                } ${type === "percentage" ? "pr-6" : ""}`}
              />
              {type === "percentage" && (
                <span className="absolute right-0.5 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                  %
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] text-gray-500">
              Enter discount in percentage (%) or amount (Rs).
            </p>
          </div>

          {/* Restricted access */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-gray-700">
                Restricted access
              </p>
              <p className="text-xs text-gray-500">
                Only employees with appropriate access right are able to apply
                this discount.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={restricted}
                onChange={(e) => setRestricted(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-10 h-5 bg-gray-300 rounded-full peer-checked:bg-green-500 transition">
                <span className="absolute top-0.5 left-0.5 h-4 w-4 bg-white rounded-full transition-transform peer-checked:translate-x-5" />
              </div>
            </label>
          </div>

          {/* Actions */}
          <div className="mt-4 flex items-center justify-between">
            <button
              type="button"
              onClick={handleDelete}
              className="px-3 py-1.5 rounded border shadow-sm bg-white hover:bg-gray-50 text-red-600 text-sm"
            >
              DELETE
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate("/items/discount")}
                className="px-3 py-1.5 rounded border shadow-sm bg-white hover:bg-gray-50 text-sm"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-green-600 text-white shadow hover:bg-green-700 text-sm"
              >
                SAVE
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
