import { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Upload, X, FileVideo } from "lucide-react";
import { formatFileName } from '@/lib/utils';

interface UploadVideoProps {
  uploadedVideo: File | null;
  uploadProgress: number;
  isUploading: boolean;
  onUpload: (file: File) => void;
  onRemove: () => void;
}

export default function UploadVideo({ 
  uploadedVideo, 
  uploadProgress, 
  isUploading, 
  onUpload, 
  onRemove 
}: UploadVideoProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (e.dataTransfer.files.length) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('video/')) {
        onUpload(file);
      } else {
        alert('Please select a valid video file.');
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      onUpload(e.target.files[0]);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="mb-8">
      <h2 className="text-lg font-semibold mb-4">Upload Your Video</h2>
      
      {!uploadedVideo && (
        <div 
          className={`border-2 border-dashed ${isDragOver ? 'border-primary' : 'border-gray-300 dark:border-gray-600'} rounded-lg p-8 text-center`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="mx-auto flex flex-col items-center">
            <Upload className="h-12 w-12 text-gray-400 mb-3" />
            <p className="text-gray-600 dark:text-gray-300 mb-2">Drag and drop your video file here</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">MP4, MOV, or WebM up to 30 seconds (50MB max)</p>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="video/*" 
              className="hidden" 
            />
            <Button onClick={handleBrowseClick}>
              Browse Files
            </Button>
          </div>
        </div>
      )}

      {isUploading && (
        <div className="mt-4">
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium">Uploading video...</span>
            <span className="text-sm font-medium">{Math.round(uploadProgress)}%</span>
          </div>
          <Progress value={uploadProgress} className="w-full h-2.5" />
        </div>
      )}

      {uploadedVideo && !isUploading && (
        <div className="mt-4">
          <div className="rounded-lg overflow-hidden">
            <video 
              ref={videoRef}
              className="w-full max-h-64 object-contain" 
              controls
              src={URL.createObjectURL(uploadedVideo)}
            />
          </div>
          <div className="flex items-center justify-between mt-2">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {formatFileName(uploadedVideo.name)}
            </p>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-red-500 hover:text-red-700 hover:bg-transparent"
              onClick={onRemove}
            >
              <X className="h-4 w-4 mr-1" />
              Remove
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
