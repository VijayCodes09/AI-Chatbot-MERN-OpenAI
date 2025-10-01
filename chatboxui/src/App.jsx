import "./App.css";
import QueryBox from "./components/QueryBox";
import UploadForm from "./components/UploadForm";

function App() {
  return (
    <div className="flex ">
      <QueryBox />
      <UploadForm />
    </div>
  );
}

export default App;
