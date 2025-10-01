import { useState } from "react";

function QueryBox() {
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResponse(""); // Clear previous response

    try {
      const res = await fetch(`http://localhost:3001/query?q=${query}`);
      const json = await res.json();
      setResponse(json?.response || "No response received.");
    } catch (error) {
      alert(`${error}`);
      setResponse("Error fetching response.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col w-full items-center justify-center min-h-screen bg-gray-900 text-white px-4">
      {/* Chat Container */}
      <div className="w-full  bg-gray-800 rounded-lg shadow-lg p-6">
        <div className="h-96 overflow-y-auto border-b border-gray-700 p-4">
          {/* Display Response like ChatGPT */}
          {response ? (
            <div className="bg-gray-700 p-4 rounded-lg text-sm whitespace-pre-wrap">
              {response}
            </div>
          ) : (
            <div className="text-gray-400 text-center">
              {loading ? "Generating response..." : "Ask something!"}
            </div>
          )}
        </div>

        {/* Input Field */}
        <div className="flex items-center mt-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-grow p-3 bg-gray-700 rounded-lg text-white outline-none"
            placeholder="Type your message..."
          />
          <button
            onClick={handleSearch}
            className="ml-3 bg-green-500 hover:bg-green-600 px-5 py-3 rounded-lg transition"
            disabled={loading}
          >
            {loading ? "..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default QueryBox;
