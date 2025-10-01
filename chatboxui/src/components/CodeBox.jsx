import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
  SandpackPreview,
  SandpackFileExplorer,
} from "@codesandbox/sandpack-react";
import { useRef, useState } from "react";
import Generator from "../aiutils/generator";

function CodeBox() {
  const [aiResponse, setAiResponse] = useState({});
  const inputRef = useRef();
  // const [selectedTab, setSelectedTab] = useState("code");
  const [loading, setLoading] = useState(false);
  const generator = new Generator();

  return (
    <div>
      {/* <div className="absolute top-0  z-1 right-0 m-4">
        <button
          onClick={() => setSelectedTab("code")}
          className="bg-black border-1 border-white rounded-xl text-white p-2 cursor-pointer"
        >
          Code
        </button>
        <button
          onClick={() => setSelectedTab("preview")}
          className="bg-black border-1 border-white rounded-xl text-white p-2 cursor-pointer ml-4"
        >
          Preview
        </button>
      </div> */}

      <div className="p-4 bg-white-100 fixed z-1 bottom-0 flex w-full items-center justify-center">
        <input
          placeholder="enter text"
          ref={inputRef}
          className="bg-black text-white p-4 rounded-[8px] w-full  border-2 border-white block mx-auto"
        />
        {loading ? (
          <p className="text-white">Loading</p>
        ) : (
          <button
            className="p-4 rounded bg-blue-500 ml-4"
            onClick={async () => {
              console.log(inputRef.current.value);
              setLoading(true);
              const response = await generator.runner(inputRef.current.value);
              setLoading(false);
              console.log(response);
              setAiResponse(response);
            }}
          >
            Run
          </button>
        )}
      </div>

      <div className="z-1">
        <SandpackProvider
          key={1}
          template="react"
          theme="dark"
          customSetup={{
            dependencies: {
              "lucide-react": "latest",
              recharts: "latest",
              "react-router-dom": "latest",
              ...(aiResponse?.dependencies ?? {}),
            },
          }}
          files={{
            "/App.jsx": {
              code: "import React from 'react';\n function App() { return (<div>test</div>); }\n export default App;",
            },
            "App.js": {
              code: "import React from 'react';\nimport App2 from './App.jsx';\n\nfunction App() {\n  return (<App2 />);\n}\n\nexport default App;",
            },
            ...aiResponse?.files,
          }}
        >
          <SandpackLayout style={{ height: "80vh", width: "100vw" }}>
            <SandpackFileExplorer
              style={{
                height: "80vh",
              }}
              onChange={(e) => console.log(e.target)}
            />
            <SandpackCodeEditor
              style={{
                height: "80vh",
              }}
            />

            <SandpackPreview
              style={{
                height: "80vh",
              }}
            />
          </SandpackLayout>
        </SandpackProvider>
      </div>
    </div>
  );
}
export default CodeBox;
