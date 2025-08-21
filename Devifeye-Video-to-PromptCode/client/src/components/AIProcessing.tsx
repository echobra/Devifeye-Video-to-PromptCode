import { Progress } from "@/components/ui/progress";
import { Loader2 } from "lucide-react";

interface AIProcessingProps {
  outputType: 'code' | 'prompt' | 'debug';
  progress: number;
}

export default function AIProcessing({ outputType, progress }: AIProcessingProps) {
  return (
    <div className="mb-8">
      <h2 className="text-lg font-semibold mb-4">AI Processing</h2>
      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
        <div className="flex justify-between mb-1">
          <span className="text-sm font-medium">
            {outputType === 'code' 
              ? 'Generating code...' 
              : outputType === 'debug'
                ? 'Analyzing issue...'
                : 'Creating prompt...'}
          </span>
          <span className="text-sm font-medium">{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="w-full h-2.5" />
        <div className="mt-4 flex items-center justify-center">
          <div className="text-center">
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
              This might take a few minutes depending on video length and complexity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
