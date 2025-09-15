import { useNavigate } from "react-router-dom";
import { useModifiers } from "./ModifierContext";
import { useState } from "react";
import { nanoid } from "nanoid";

export default function AddModifier() {
  const navigate = useNavigate();
  const { createModifier } = useModifiers(); // renamed addModifier -> createModifier

  const [modifierName, setModifierName] = useState("");
  const [modifierOptions, setModifierOptions] = useState([
    { id: nanoid(), name: "", price: 0 },
    
  ]);
console.log(modifierName);

  // Add a new empty option
  const handleAddOption = () => {
    setModifierOptions((prev) => [
      ...prev,
      { id: nanoid(), name: "", price: 0 },
    ]);
  };

  // Remove option by id
  const handleRemoveOption = (id) => {
    setModifierOptions((prev) => prev.filter((opt) => opt.id !== id));
  };

  // Update option fields
  const handleUpdateOption = (id, changes) => {
    setModifierOptions((prev) =>
      prev.map((opt) => (opt.id === id ? { ...opt, ...changes } : opt))
    );
  };

  // Save modifier and navigate back
  const handleSaveModifier = (e) => {
    e.preventDefault();
    const validOptions = modifierOptions.filter((opt) => opt.name.trim());
    createModifier({ name: modifierName.trim(), options: validOptions });
    navigate("/items/modifiers");
  };

  return (
    <div className="px-3 py-4">
      <div className="mx-auto w-full max-w-lg bg-white rounded-2xl border shadow-sm">
        {/* Header */}
        <div className="p-4 sm:p-5 text-center">
          <div className="mx-auto h-14 w-14 rounded-full bg-green-300/80 flex items-center justify-center text-2xl text-white">
            ✓
          </div>
          <h2 className="mt-3 text-xl font-semibold text-gray-900">
            Create Modifier
          </h2>
        </div>

        {/* Form */}
        <form onSubmit={handleSaveModifier} className="p-4 sm:p-5 pt-0">
          {/* Modifier name */}
          <label className="block text-xs text-gray-600">Modifier Name</label>
          <input
            className="mt-1 w-full border-b focus:outline-none focus:border-green-600 py-1.5 text-sm"
            value={modifierName}
            onChange={(e) => setModifierName(e.target.value)}
            required
          />

          {/* Options */}
          <div className="space-y-4 mt-4">
            {modifierOptions.map((opt) => (
              <div
                key={opt.id}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end"
              >
                {/* Option name */}
                <div>
                  <label className="block text-xs text-gray-600">
                    Option Name
                  </label>
                  <input
                    className="mt-1 w-full border-b focus:outline-none focus:border-green-600 py-1.5 text-sm"
                    value={opt.name}
                    onChange={(e) =>
                      handleUpdateOption(opt.id, { name: e.target.value })
                    }
                    placeholder="e.g. Large"
                  />
                </div>

                {/* Option price */}
                <div>
                  <label className="block text-xs text-gray-600">Price</label>
                  <div className="mt-1 flex items-center">
                    <span className="text-gray-500 mr-2 text-sm">Rs</span>
                    <input
                      type="number"
                      step="0.01"
                      className="flex-1 border-b focus:outline-none focus:border-green-600 py-1.5 text-sm"
                      value={opt.price}
                      onChange={(e) =>
                        handleUpdateOption(opt.id, {
                          price: Number(e.target.value) || 0,
                        })
                      }
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(opt.id)}
                      className="ml-2 text-gray-500 hover:text-red-600 text-sm"
                      title="Remove option"
                    >
                      🗑
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Add option button */}
          <button
            type="button"
            onClick={handleAddOption}
            className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded border text-green-700 hover:bg-green-50 text-sm"
          >
            ➕ Add Option
          </button>

          {/* Footer actions */}
          <div className="mt-6 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-3 py-1.5 rounded border shadow-sm bg-white hover:bg-gray-50 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-green-600 text-white shadow hover:bg-green-700 text-sm"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
