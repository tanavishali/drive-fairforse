import { Link, useNavigate } from "react-router-dom";
import { useDiscounts } from "./DiscountContext";

export default function DiscountPage() {
  const { discounts } = useDiscounts();
  const navigate = useNavigate();
console.log(discounts);



  return (
    <div className="mx-auto w-full max-w-5xl px-3 sm:px-4 lg:px-6 py-4 sm:py-6">
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        
        {/* Header Action Bar */}
        <div className="px-4 py-4">
          <Link
            to="new"
            className="inline-flex items-center justify-center rounded-lg bg-green-500 px-4 py-2.5
                       font-semibold text-white shadow-sm hover:bg-green-600 focus:outline-none
                       focus:ring-2 focus:ring-green-600 focus:ring-offset-2"
          >
            + Add Discount
          </Link>
        </div>

        {/* Discounts Table */}
        <div className="overflow-x-auto border-t border-gray-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-500">
                <th className="px-4 py-3 w-12">
                  <input type="checkbox" className="h-4 w-4 accent-green-600" />
                </th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Value</th>
                <th className="px-4 py-3 text-left">Restricted Access</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {discounts.length > 0 ? (
                discounts.map((discount) => (
                  <tr
                    key={discount.id}
                    className="bg-gray-50/40 hover:bg-green-50 cursor-pointer transition-colors"
                    onClick={() => navigate(`/items/discount/${discount.id}`)}
                  >
                    {/* Checkbox */}
                    <td className="px-4 py-3">
                      <input type="checkbox" className="h-4 w-4 accent-green-600" />
                    </td>

                    {/* Discount Name */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* Icon */}
                        <div className="w-9 h-9 flex-shrink-0 rounded-full bg-pink-500 text-white grid place-items-center">
                          <svg
                            viewBox="0 0 24 24"
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M20.59 13.41 11 3H4v7l9.59 9.59a2 2 0 0 0 2.82 0l4.18-4.18a2 2 0 0 0 0-2.82Z" />
                            <circle cx="7.5" cy="7.5" r="1.5" />
                          </svg>
                        </div>

                        {/* Name Link */}
                        <span className="text-gray-900 hover:underline">
                          {discount.name}
                        </span>
                      </div>
                    </td>

                  <td className="px-4 py-3">
  {discount.type === "amount"
    ? `Rs ${discount.value}`   
    : `${discount.value}%`}   
</td>

                    {/* Restricted Access */}
                    <td className="px-4 py-3">
                      {discount.restricted ? "Yes" : "No"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-gray-500">
                    No discounts available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination (Static for now) */}
        <div className="flex items-center gap-3 px-4 py-4 border-t border-gray-200">
          <div className="flex border border-gray-200 rounded-md overflow-hidden">
            <button className="px-3 py-2 hover:bg-gray-50" aria-label="Previous Page">‹</button>
            <button className="px-3 py-2 hover:bg-gray-50" aria-label="Next Page">›</button>
          </div>
          <p className="text-sm text-gray-700">
            Page: 
            <span className="ml-2 inline-flex items-center justify-center rounded border border-gray-200 px-2 py-1">
              1
            </span>
            <span className="ml-2">of 1</span>
          </p>
        </div>
      </div>
    </div>
  );
}
