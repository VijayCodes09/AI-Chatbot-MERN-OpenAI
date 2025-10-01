import { useState } from "react";
import axios from "axios";

function UploadForm() {
  const [file, setFile] = useState(null);

  const handleUpload = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("file", file);
    await axios.post("http://localhost:3001/upload", formData);
    alert("File uploaded successfully!");
  };

  return (
    <form
      onSubmit={handleUpload}
      className="flex flex-col items-center gap-4 w-full bg-black items-center justify-center"
    >
      <p className="text-white text-4xl font-bold text-center p-12">
        We will train our chat bot based on your pdfs
      </p>
      <input
        type="file"
        accept=".pdf"
        onChange={(e) => setFile(e.target.files[0])}
        className="p-2 bg-gray-700 rounded text-white"
      />
      <button className="bg-blue-500 px-4 py-2 rounded">Upload PDF</button>
    </form>
  );
}

export default UploadForm;
