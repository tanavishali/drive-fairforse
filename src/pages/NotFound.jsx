import { useNavigate } from "react-router-dom";
import { useState } from "react";

const Search = () => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSearchClick = () => {
    if (query.trim()) {
      navigate(`/search?query=${query}`);
    }
  };

  return (
    <div>
      <input
        type="search"
        className="border border-gray-300 rounded-md p-2"
        placeholder="Search..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button
        className="ml-2 px-3 py-2 bg-blue-500 text-white rounded-md"
        onClick={handleSearchClick}
      >
        Search
      </button>
    </div>
  );
};

export default Search;
