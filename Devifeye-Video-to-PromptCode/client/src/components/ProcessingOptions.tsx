import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Loader2, Code, MessageSquare, Eye, RefreshCw, AlertCircle } from "lucide-react";
import { languageOptions } from "@/lib/utils";
import { VideoType } from "@/shared/schema";
import VideoTypeSelector from "./VideoTypeSelector";

interface ProcessingOptionsProps {
  outputType: 'code' | 'prompt' | 'debug';
  videoType: VideoType;
  includeDocs: boolean;
  isProcessing: boolean;
  onOutputTypeChange: (type: 'code' | 'prompt' | 'debug') => void;
  onVideoTypeChange: (type: VideoType) => void;
  onIncludeDocsChange: (include: boolean) => void;
  onProcess: () => void;
}

export default function ProcessingOptions({ 
  outputType, 
  videoType,
  includeDocs, 
  isProcessing,
  onOutputTypeChange,
  onVideoTypeChange,
  onIncludeDocsChange, 
  onProcess
}: ProcessingOptionsProps) {
  
  return (
    <div className="mb-8">
      <h2 className="text-lg font-semibold mb-4">Processing Options</h2>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Output Type Selector */}
          <div className="flex-1">
            <h3 className="font-medium mb-3">Select Output Type</h3>
            <div className="grid grid-cols-3 gap-4">
              <Button
                type="button"
                variant={outputType === 'code' ? 'secondary' : 'outline'}
                className={`p-4 h-auto flex flex-col items-center justify-center ${
                  outputType === 'code' 
                    ? 'border-2 border-primary bg-primary/10' 
                    : 'border-2 border-gray-300 hover:border-primary hover:bg-primary/5'
                }`}
                onClick={() => onOutputTypeChange('code')}
              >
                <Code className="h-6 w-6 mb-2" />
                <span>Generate Code</span>
              </Button>
              <Button
                type="button"
                variant={outputType === 'prompt' ? 'secondary' : 'outline'}
                className={`p-4 h-auto flex flex-col items-center justify-center ${
                  outputType === 'prompt' 
                    ? 'border-2 border-primary bg-primary/10' 
                    : 'border-2 border-gray-300 hover:border-primary hover:bg-primary/5'
                }`}
                onClick={() => onOutputTypeChange('prompt')}
              >
                <MessageSquare className="h-6 w-6 mb-2" />
                <span>Create Prompt</span>
              </Button>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant={outputType === 'debug' ? 'secondary' : 'outline'}
                      className={`p-4 h-auto flex flex-col items-center justify-center opacity-60 cursor-not-allowed ${
                        outputType === 'debug' 
                          ? 'border-2 border-gray-400 bg-gray-200 dark:bg-gray-700' 
                          : 'border-2 border-gray-300'
                      }`}
                      disabled={true}
                    >
                      <AlertCircle className="h-6 w-6 mb-2" />
                      <span>Debug Issue</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-black text-white p-2 rounded">
                    <p className="font-medium">Coming Soon!</p>
                    <p className="text-xs">Advanced error detection is in development</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>

        {/* Video Type Selector */}
        <div className="mt-2">
          <VideoTypeSelector 
            selectedType={videoType} 
            onChange={onVideoTypeChange}
            disabled={isProcessing}
          />
        </div>
        
        {/* Documentation Option */}
        {(outputType === 'code' || outputType === 'debug') && (
          <div className="flex-1">
            <div className="mt-4 flex items-center space-x-2">
              <Checkbox 
                id="includeDocs" 
                checked={includeDocs}
                onCheckedChange={(checked) => onIncludeDocsChange(checked as boolean)}
              />
              <Label htmlFor="includeDocs" className="text-sm text-gray-700 dark:text-gray-300">
                {outputType === 'debug' 
                  ? 'Include detailed explanations' 
                  : 'Include documentation comments'}
              </Label>
            </div>
          </div>
        )}
      </div>

      {/* Process button */}
      <div className="mt-6">
        <Button 
          className="w-full md:w-auto px-6 py-6 h-auto"
          onClick={onProcess}
          disabled={isProcessing}
        >
          <span className="flex items-center justify-center">
            {isProcessing ? (
              <>
                <Loader2 className="animate-spin mr-2 h-5 w-5" />
                Processing...
              </>
            ) : (
              'Process Video'
            )}
          </span>
        </Button>
      </div>
    </div>
  );
}
