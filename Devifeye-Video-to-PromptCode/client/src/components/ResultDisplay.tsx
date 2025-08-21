import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Copy, Download, RefreshCw } from "lucide-react";
import { downloadFile, getFileExtensionFromLanguage, getMimeTypeFromLanguage } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";

interface ResultDisplayProps {
  result: string;
  outputType: 'code' | 'prompt' | 'debug';
  onReset: () => void;
}

export default function ResultDisplay({ 
  result, 
  outputType, 
  onReset 
}: ResultDisplayProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [detectedLanguage, setDetectedLanguage] = useState<string>('html');

  useEffect(() => {
    // Try to detect language from code content
    if (outputType === 'code' && result) {
      // Simple language detection based on code content
      const lowerResult = result.toLowerCase();
      
      if (lowerResult.includes('<html') || lowerResult.includes('<!doctype html')) {
        setDetectedLanguage('html');
      } else if (lowerResult.includes('import react') || lowerResult.includes('react.') || 
                (lowerResult.includes('jsx') && lowerResult.includes('component'))) {
        setDetectedLanguage('react');
      } else if (lowerResult.includes('@keyframes') || lowerResult.includes('.css') ||
                (lowerResult.includes('{') && lowerResult.includes(':') && lowerResult.includes(';'))) {
        setDetectedLanguage('css');
      } else if (lowerResult.includes('function') || lowerResult.includes('const') || 
                lowerResult.includes('let') || lowerResult.includes('var')) {
        setDetectedLanguage('js');
      } else if (lowerResult.includes('class=') && lowerResult.includes('tailwind')) {
        setDetectedLanguage('tailwind');
      } else {
        setDetectedLanguage('html'); // Default fallback
      }
    }
  }, [result, outputType]);

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      toast({
        title: "Copied to clipboard",
        description: "The content has been copied to your clipboard.",
      });
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please try again or manually select and copy the text.",
        variant: "destructive",
      });
    }
  };

  const handleDownload = () => {
    if (outputType === 'code') {
      const extension = getFileExtensionFromLanguage(detectedLanguage);
      const mimeType = getMimeTypeFromLanguage(detectedLanguage);
      downloadFile(result, `generated-code${extension}`, mimeType);
    } else if (outputType === 'debug') {
      downloadFile(result, 'debug-analysis.txt', 'text/plain');
    } else {
      downloadFile(result, 'generated-prompt.txt', 'text/plain');
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Results</h2>
        <div className="flex space-x-3">
          <Button 
            variant="outline" 
            size="sm"
            className="flex items-center"
            onClick={handleCopy}
          >
            <Copy className="h-4 w-4 mr-1" />
            {copied ? "Copied!" : "Copy"}
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            className="flex items-center"
            onClick={handleDownload}
          >
            <Download className="h-4 w-4 mr-1" />
            Download
          </Button>
        </div>
      </div>

      {outputType === 'code' && (
        <div className="bg-gray-900 rounded-lg overflow-hidden">
          <div className="flex items-center justify-between bg-gray-800 px-4 py-2">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <div className="text-gray-400 text-sm">
              {detectedLanguage === 'html' ? 'HTML' : 
               detectedLanguage === 'css' ? 'CSS' :
               detectedLanguage === 'tailwind' ? 'Tailwind CSS' : 
               detectedLanguage === 'js' ? 'JavaScript' : 
               detectedLanguage === 'jsx' ? 'JSX' :
               detectedLanguage === 'react' ? 'React' : 
               detectedLanguage === 'vue' ? 'Vue' : 
               detectedLanguage === 'python' ? 'Python' : 
               detectedLanguage === 'svelte' ? 'Svelte' : 
               detectedLanguage === 'angular' ? 'Angular' : detectedLanguage}
            </div>
          </div>
          <pre className="p-4 overflow-auto max-h-[600px] text-sm">
            <code className="text-white whitespace-pre-wrap break-words">
              {result}
            </code>
          </pre>
          
          {/* Add a button to open the code in a new tab for preview */}
          <div className="bg-gray-800 p-3 border-t border-gray-700">
            <Button 
              variant="outline" 
              size="sm"
              className="flex items-center"
              onClick={() => {
                // Create a blob with the HTML content
                const blob = new Blob([result], { type: 'text/html' });
                const url = URL.createObjectURL(blob);
                window.open(url, '_blank');
              }}
            >
              <span className="mr-2">▶</span>
              Preview Animation
            </Button>
          </div>
        </div>
      )}

      {outputType === 'prompt' && (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <p className="text-gray-800 dark:text-gray-200 whitespace-pre-line">
            {result}
          </p>
        </div>
      )}

      {outputType === 'debug' && (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="prose dark:prose-invert max-w-none">
            <div className="text-gray-800 dark:text-gray-200 whitespace-pre-line">
              {result}
            </div>
          </div>
        </div>
      )}
      
      <div className="mt-6">
        <Button 
          variant="outline"
          onClick={onReset}
          className="flex items-center"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Process Another Video
        </Button>
      </div>
    </div>
  );
}
