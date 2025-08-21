import { Clock, Database, Zap } from "lucide-react";

export default function APIInfo() {
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold mb-6">Powered by Advanced AI</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="flex items-center mb-4">
            <img src="https://openrouter.ai/images/icons/GoogleGemini.svg" alt="Google Gemini logo" className="h-8 w-8 mr-2" />
            <h3 className="font-semibold">Gemini 2.5 Pro</h3>
          </div>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Powered by Google's Gemini 2.5 Pro model via OpenRouter.ai, our application handles complex multi-frame video analysis for accurate code generation.
          </p>
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center mr-4">
              <Clock className="h-4 w-4 mr-1" />
              11.3s Latency
            </span>
            <span className="flex items-center">
              <Zap className="h-4 w-4 mr-1" />
              75.4B Tokens/week
            </span>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="flex items-center mb-4">
            <Database className="h-8 w-8 text-primary mr-2" />
            <h3 className="font-semibold">Frame Processing</h3>
          </div>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Our system extracts frames at optimal intervals, preserving the temporal aspects of your video for accurate reconstruction in code or descriptions.
          </p>
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center mr-4">
              <Clock className="h-4 w-4 mr-1" />
              30 sec max
            </span>
            <span className="flex items-center">
              <Database className="h-4 w-4 mr-1" />
              Sequential frames
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
