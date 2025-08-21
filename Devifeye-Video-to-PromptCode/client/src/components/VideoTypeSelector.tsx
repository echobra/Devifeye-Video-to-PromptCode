import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  VideoIcon, 
  MonitorIcon, 
  SmartphoneIcon, 
  ScreenShareIcon, 
  GamepadIcon, 
  BookOpenIcon 
} from 'lucide-react';
import { VideoType, videoTypeDisplayNames, videoTypeDescriptions } from '@/shared/schema';

interface VideoTypeSelectorProps {
  selectedType: VideoType;
  onChange: (type: VideoType) => void;
  disabled?: boolean;
}

export default function VideoTypeSelector({ selectedType, onChange, disabled = false }: VideoTypeSelectorProps) {
  // Map of video types to their icons
  const typeIcons = {
    animation: <VideoIcon className="h-6 w-6 mb-2" />,
    website: <ScreenShareIcon className="h-6 w-6 mb-2" />,
    mobile_app: <SmartphoneIcon className="h-6 w-6 mb-2" />,
    desktop_app: <MonitorIcon className="h-6 w-6 mb-2" />,
    game: <GamepadIcon className="h-6 w-6 mb-2" />,
    tutorial: <BookOpenIcon className="h-6 w-6 mb-2" />
  };

  return (
    <div>
      <h3 className="font-medium mb-3">Select Video Type</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        {(Object.keys(videoTypeDisplayNames) as VideoType[]).map((type) => (
          <Button
            key={type}
            type="button"
            variant={selectedType === type ? 'secondary' : 'outline'}
            className={`p-3 h-auto flex flex-col items-center justify-center ${
              selectedType === type 
                ? 'border-2 border-primary bg-primary/10' 
                : 'border-2 border-gray-300 hover:border-primary hover:bg-primary/5'
            }`}
            disabled={disabled}
            onClick={() => onChange(type)}
            title={videoTypeDescriptions[type]}
          >
            {typeIcons[type]}
            <span className="text-sm text-center">{videoTypeDisplayNames[type]}</span>
          </Button>
        ))}
      </div>
      <p className="text-xs text-gray-500 mt-2">
        {videoTypeDescriptions[selectedType]}
      </p>
    </div>
  );
}