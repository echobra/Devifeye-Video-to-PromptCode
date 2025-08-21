import { Progress } from "@/components/ui/progress";

interface Frame {
  id: string;
  number: number;
  url: string;
}

interface FrameExtractionProps {
  frames: Frame[];
  progress: number;
}

export default function FrameExtraction({ frames, progress }: FrameExtractionProps) {
  return (
    <div className="mb-8">
      <h2 className="text-lg font-semibold mb-4">Frame Extraction</h2>
      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
        <div className="flex justify-between mb-1">
          <span className="text-sm font-medium">Extracting frames...</span>
          <span className="text-sm font-medium">{frames.length} frames</span>
        </div>
        <Progress value={progress} className="w-full h-2.5" />
        <div className="mt-4 grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-2">
          {frames.map((frame) => (
            <div 
              key={frame.id}
              className="aspect-video bg-gray-200 dark:bg-gray-600 rounded-sm overflow-hidden relative"
            >
              {frame.url && (
                <img 
                  src={frame.url} 
                  alt={`Frame ${frame.number}`} 
                  className="w-full h-full object-cover"
                />
              )}
              <span className="absolute bottom-0 right-0 text-xs bg-black bg-opacity-70 text-white px-1">
                {String(frame.number).padStart(3, '0')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
