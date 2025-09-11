import { LiaShoppingBasketSolid } from "react-icons/lia";

function ItemList() {
  return (
    <div className="max-w-xl mx-auto bg-white rounded-xl shadow p-8 flex flex-col items-center">
      <div className="bg-gray-100 rounded-full p-4 mb-4">
        <LiaShoppingBasketSolid className="text-4xl text-green-600" />
      </div>
      <h2 className="text-2xl font-semibold mb-2 text-gray-800">Items</h2>
      <p className="text-gray-600 mb-6 text-center">
        Here you can manage your items. <span className="text-green-600 underline cursor-pointer">Learn more</span>
      </p>
      <button className="bg-green-500 hover:bg-green-600 text-white font-semibold px-6 py-2 rounded shadow transition">
        + Add Items
      </button>
    </div>
  );
}

export default ItemList;