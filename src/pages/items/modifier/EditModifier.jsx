import { useNavigate, useParams } from "react-router-dom";
import { useModifiers } from "./ModifierContext";
import { useMemo, useState } from "react";
import { nanoid } from "nanoid";

export default function EditModifier() {
  const { id } = useParams();
  console.log(id);
  console.log(nanoid);
  
  const navigate = useNavigate();
  const { modifiers, updateModifier, deleteModifier } = useModifiers();

  const current = useMemo(
    () => modifiers.find((m) => m.id === id),
    [modifiers, id]
  );

  if (!current) {
    return (
      <div className="px-3 py-4">
        <div className="mx-auto w-full max-w-lg bg-white rounded-2xl border shadow-sm p-5">
          <p className="text-gray-700">Modifier not found.</p>
          <button
            onClick={() => navigate("/items/modifiers")}
            className="mt-3 px-3 py-1.5 rounded border shadow-sm bg-white hover:bg-gray-50 text-sm"
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  const [name, setName] = useState(current.name);
  const [options, setOptions] = useState(
    current.options?.length ? current.options : [{ id: nanoid(), name: "", price: 0 }]
  );

  const addOption = () =>
    setOptions((p) => [...p, { id: nanoid(), name: "", price: 0 }]);
  const removeOption = (oid) =>
    setOptions((p) => p.filter((o) => o.id !== oid));
  const updateOption = (oid, patch) =>
    setOptions((p) => p.map((o) => (o.id === oid ? { ...o, ...patch } : o)));

  const handleUpdate = (e) => {
    e.preventDefault();
    const clean = options.filter((o) => o.name.trim());
    updateModifier(id, { name: name.trim(), options: clean });
    navigate("/items/modifiers");
  };

  const handleDelete = () => {
    deleteModifier(id);
    navigate("/items/modifiers");
  };

  return (
    <div className="px-3 py-4">
      {/* compact centered card */}
      <div className="mx-auto w-full max-w-lg bg-white rounded-2xl border shadow-sm">
        {/* header (compact) */}
        <div className="p-4 sm:p-5">
          <div className="mx-auto h-14 w-14 rounded-full bg-green-300/80 flex items-center justify-center text-2xl text-white">
            ✓
          </div>
          <h2 className="mt-3 text-center text-xl font-semibold text-gray-900">
            Edit modifier
          </h2>
        </div>

        {/* form */}
        <form onSubmit={handleUpdate} className="p-4 sm:p-5 pt-0">
          <label className="block text-xs text-gray-600">Modifier name</label>
          <input
            className="mt-1 w-full border-b focus:outline-none focus:border-green-600 py-1.5 text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          {/* options */}
          <div className="space-y-4 mt-4">
            {options.map((opt) => (
              <div
                key={opt.id}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end"
              >
                <div>
                  <label className="block text-xs text-gray-600">
                    Option name
                  </label>
                  <input
                    className="mt-1 w-full border-b focus:outline-none focus:border-green-600 py-1.5 text-sm"
                    value={opt.name}
                    onChange={(e) =>
                      updateOption(opt.id, { name: e.target.value })
                    }
                  />
                </div>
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
                        updateOption(opt.id, {
                          price: Number(e.target.value) || 0,
                        })
                      }
                    />
                    <button
                      type="button"
                      onClick={() => removeOption(opt.id)}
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

          {/* add option */}
          <button
            type="button"
            onClick={addOption}
            className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded border text-green-700 hover:bg-green-50 text-sm"
          >
            ➕ ADD OPTION
          </button>

          {/* footer buttons (compact) */}
          <div className="mt-6 flex items-center justify-between">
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
                onClick={() => navigate(-1)}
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
