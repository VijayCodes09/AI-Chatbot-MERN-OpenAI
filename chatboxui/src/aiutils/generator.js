import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = "AIzaSyAyzzATPZQ3Vu9LaIamC2I_dFebIz11qJU";
const genAI = new GoogleGenerativeAI(apiKey);
const historyList = [];
const generationConfig = {
  temperature: 1,
  topP: 0.95,
  topK: 40,
  maxOutputTokens: 25000,
  responseMimeType: "text/plain",
};
class Generator {
  model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
  });

  chatSession = this.model.startChat({
    generationConfig,
    history: historyList,
  });
  runner = async (input) => {
    try {
      const prompt = `
                firstly elobarate user prompt into a in detailed prompt for your self think of all small functionality that can be added more
                this is prompt!
                you are a very professional ai programmer code only in react jsx with vite
                Return the response in JSON format with the following schema:
                {
                  "projectTitle": "To-Do App",
                  "explanation": "A simple To-Do app built with React, demonstrating component-based structure and state management.",
                  "files": {
                    "/App.jsx": {
                      "code": "import React from 'react';\\nimport './styles.css';\\nexport default function App() {\\n  return (\\n    <div className='p-4 bg-gray-100 text-center'>\\n      <h1 className='text-2xl font-bold text-blue-500'>Hello, Tailwind CSS with Sandpack!</h1>\\n      <p className='mt-2 text-gray-700'>This is a live code editor.</p>\\n    </div>\\n  );\\n}",
                      "generatedFiles": ["/components/TodoList.js", "/components/TodoItem.js"]
                    }
                  },
                  dependencies: {
                  lucide: 'latest'
                  }
                }
                Please ensure that the files field contains all created files and generated files.
                Use the 'lucide-react' library only if icons are needed (e.g., Heart, Shield, Clock, etc.).
                strictly give the dependencies what ever is being used
                dont use tailwind use modular css
                dont use src folder
                ensure its responsive and all the features can be accesable in small screens too
              `;

      historyList.push({
        role: "user",
        parts: [{ text: input + "\n" + prompt }],
      });
      const geminiRes = await this.chatSession.sendMessage(
        input + "\n" + prompt
      );
      const text = geminiRes.response.text();
      console.log(text);
      console.log(geminiRes);
      historyList.push({
        role: "model",
        parts: [{ text: text }],
      });
      return JSON.parse(text.replace("```json", "").replace("```", ""));
    } catch (error) {
      return `${error}`;
    }
  };
}
export default Generator;
