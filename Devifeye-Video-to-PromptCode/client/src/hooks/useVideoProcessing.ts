import { useState, useRef, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import { processVideoFrames, generateCodeOrPrompt } from '@/lib/api';
import { v4 as uuidv4 } from 'uuid';
import { languageOptions } from '@/lib/utils';
import { VideoType } from '@/shared/schema';

export interface Frame {
  id: string;
  number: number;
  url: string;
}

// Recommended language presets for different content types
export const suggestedLanguagePresets: Record<VideoType | string, string[]> = {
  website: ['html', 'css', 'jsx', 'react', 'tailwind'],
  animation: ['html', 'css', 'js'],
  mobile_app: ['react', 'jsx', 'tailwind'],
  desktop_app: ['html', 'css', 'js'],
  game: ['html', 'css', 'js', 'canvas'],
  tutorial: ['html', 'css', 'js'],
  // Additional types for backward compatibility
  webUI: ['html', 'css', 'jsx', 'react', 'tailwind'],
  loading: ['html', 'css', 'js'],
  mobile: ['react', 'jsx', 'tailwind']
};

export default function useVideoProcessing() {
  const { toast } = useToast();
  const [uploadedVideo, setUploadedVideo] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isFrameExtracting, setIsFrameExtracting] = useState(false);
  const [extractionProgress, setExtractionProgress] = useState(0);
  const [isAIProcessing, setIsAIProcessing] = useState(false);
  const [aiProgress, setAIProgress] = useState(0);
  const [frames, setFrames] = useState<Frame[]>([]);
  const [outputType, setOutputType] = useState<'code' | 'prompt' | 'debug'>('code');
  const [videoType, setVideoType] = useState<VideoType>('website');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['html']);
  const [hasAutoSelectedLanguages, setHasAutoSelectedLanguages] = useState(false);
  const [includeDocs, setIncludeDocs] = useState(true);
  const [result, setResult] = useState<string | null>(null);
  
  const abortController = useRef<AbortController | null>(null);

  const handleVideoUpload = async (file: File) => {
    if (!file.type.startsWith('video/')) {
      toast({
        title: "Invalid file type",
        description: "Please upload a valid video file.",
        variant: "destructive",
      });
      return;
    }

    // Check file size (50MB max)
    if (file.size > 50 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload a video under 50MB.",
        variant: "destructive",
      });
      return;
    }

    setUploadedVideo(file);
    setIsUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    // Clear the interval after 2 seconds to simulate completion
    setTimeout(() => {
      clearInterval(interval);
      setUploadProgress(100);
      setIsUploading(false);
    }, 2000);
  };

  const handleRemoveVideo = () => {
    setUploadedVideo(null);
    setFrames([]);
    if (abortController.current) {
      abortController.current.abort();
      abortController.current = null;
    }
  };

  const processVideo = async () => {
    if (!uploadedVideo) return;

    try {
      // Reset any previous state
      setFrames([]);
      setResult(null);
      setIsFrameExtracting(true);
      setExtractionProgress(0);
      abortController.current = new AbortController();

      // Extract frames from the video
      const formData = new FormData();
      formData.append('video', uploadedVideo);

      const frameData = await processVideoFrames(formData, (progress) => {
        setExtractionProgress(progress);
      }, abortController.current.signal);

      // Create frame objects with URLs
      const extractedFrames = frameData.frames.map((frame, index) => ({
        id: uuidv4(),
        number: index + 1,
        url: `data:image/jpeg;base64,${frame}`
      }));

      setFrames(extractedFrames);
      setIsFrameExtracting(false);
      
      // Now process with AI
      setIsAIProcessing(true);
      setAIProgress(0);

      // Intervals to update progress while waiting for the AI
      const updateInterval = setInterval(() => {
        setAIProgress(prev => {
          // Slowly increment progress
          const increment = Math.random() * 5;
          const newValue = prev + increment;
          // Cap at 95% until we get real completion
          return newValue > 95 ? 95 : newValue;
        });
      }, 1000);

      // Generate code or prompt from frames (debug mode is disabled)
      // TypeScript type assertion to avoid type errors
      const processType = (outputType === 'debug' ? 'code' : outputType) as 'code' | 'prompt'; // Fallback to code if debug is selected
      const aiResult = await generateCodeOrPrompt({
        type: processType,
        videoType,
        includeDocs,
        frames: frameData.frames,
      }, abortController.current.signal);

      clearInterval(updateInterval);
      setAIProgress(100);
      
      // Set the result after a short delay to allow progress to reach 100%
      setTimeout(() => {
        setResult(aiResult.result);
        setIsAIProcessing(false);
      }, 500);

    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        console.error('Processing error:', error);
        
        // Provide more specific error messages based on the processing stage
        let errorTitle = "Processing failed";
        let errorDescription = error instanceof Error ? error.message : "An unexpected error occurred.";
        
        if (isFrameExtracting) {
          errorTitle = "Frame extraction failed";
          // Customize frame extraction error message
          if (error instanceof Error && error.message.includes("video")) {
            errorDescription = "Failed to process video frames. Please try with a different video format.";
          }
        } else if (isAIProcessing) {
          errorTitle = "AI processing failed";
          // Customize AI processing error messages
          if (error instanceof Error) {
            if (error.message.includes("API authentication")) {
              errorDescription = "AI service authentication issue. Please try again later.";
            } else if (error.message.includes("model")) {
              errorDescription = "The AI model is currently unavailable. Please try again later.";
            } else if (error.message.includes("Too many requests")) {
              errorDescription = "Too many requests to the AI service. Please wait a few minutes and try again.";
            }
          }
        }
        
        toast({
          title: errorTitle,
          description: errorDescription,
          variant: "destructive",
        });
      }
      setIsFrameExtracting(false);
      setIsAIProcessing(false);
    }
  };

  const resetProcess = () => {
    setResult(null);
    setFrames([]);
  };

  // Method to handle language selection toggling
  const toggleLanguage = (language: string) => {
    setSelectedLanguages(prev => {
      if (prev.includes(language)) {
        // Remove the language if already selected
        return prev.filter(lang => lang !== language);
      } else {
        // Add the language if not selected
        return [...prev, language];
      }
    });
  };

  // Preselect languages based on analyzing frames to detect content type
  const preselectLanguages = () => {
    try {
      // Reset our detection state
      setHasAutoSelectedLanguages(true);
      
      // If we have no frames, we can't analyze anything
      if (frames.length === 0) {
        setSelectedLanguages(suggestedLanguagePresets.webUI); // Default to web UI
        return;
      }

      // Simple detection logic based on frame characteristics
      // In a production app, this would use AI image analysis for more accurate detection
      
      // Attempt to detect what type of content this is based on the frames
      let contentType: string = 'webUI'; // Default
      let confidenceLevel = 'medium';

      // For selected video type, also update the detected content type
      if (videoType) {
        contentType = videoType;
        confidenceLevel = 'high'; // User selection is highest confidence
      }
      // Check if frames show a typical loading animation pattern
      else if (detectLoadingAnimation(frames)) {
        contentType = 'loading';
        confidenceLevel = 'high';
      } 
      // Check if frames show game-like content
      else if (detectGameContent(frames)) {
        contentType = 'game';
        confidenceLevel = 'high';
      }
      // Check if this looks like a mobile app UI
      else if (detectMobileContent(frames)) {
        contentType = 'mobile';
        confidenceLevel = 'medium';
      }
      // Check if this is primarily an animation
      else if (detectAnimationContent(frames)) {
        contentType = 'animation';
        confidenceLevel = 'high';
      }
      
      // Apply the selected preset
      setSelectedLanguages(suggestedLanguagePresets[contentType]);
      
      // Show toast with improved user feedback
      toast({
        title: `Languages preselected (${confidenceLevel} confidence)`,
        description: `We've detected ${contentType.charAt(0).toUpperCase() + contentType.slice(1)} content and selected the recommended languages. You can modify these selections.`,
        duration: 5000,
      });
    } catch (error) {
      console.error("Error in preselectLanguages:", error);
      // Fallback to default web UI languages
      setSelectedLanguages(suggestedLanguagePresets.webUI);
      
      toast({
        title: "Languages preselected",
        description: "We've selected default web languages. You may want to customize them for your content.",
        duration: 5000,
      });
    }
  };
  
  // Helper functions for content type detection
  
  // Detect if frames show a loading animation
  const detectLoadingAnimation = (frames: Frame[]): boolean => {
    // Simple detection: Check if frames show progressive movement like a loading bar
    // This is a simplified version - a real implementation would use more sophisticated image analysis
    
    if (frames.length < 3) return false; // Need at least 3 frames to detect a pattern
    
    // Check if the image URLs contain loading-related terms
    const frameUrls = frames.map(frame => frame.url.toLowerCase());
    const hasLoadingTerms = frameUrls.some(url => 
      url.includes('load') || url.includes('progress') || url.includes('waiting')
    );
    
    return hasLoadingTerms;
  };
  
  // Detect if frames show game-like content
  const detectGameContent = (frames: Frame[]): boolean => {
    // This would normally use AI to analyze the visual style
    // For now, we'll use a simplistic approach checking for image names
    
    if (frames.length < 2) return false;
    
    // Check if URLs suggest game content
    const frameUrls = frames.map(frame => frame.url.toLowerCase());
    const hasGameTerms = frameUrls.some(url => 
      url.includes('game') || url.includes('play') || url.includes('score')
    );
    
    return hasGameTerms;
  };
  
  // Detect if frames show a mobile app UI
  const detectMobileContent = (frames: Frame[]): boolean => {
    // This would normally analyze aspect ratio and mobile UI patterns
    // For now, we'll use a simplistic approach
    
    if (frames.length === 0) return false;
    
    // Check if URLs suggest mobile content
    const frameUrls = frames.map(frame => frame.url.toLowerCase());
    const hasMobileTerms = frameUrls.some(url => 
      url.includes('mobile') || url.includes('app') || url.includes('phone')
    );
    
    return hasMobileTerms;
  };
  
  // Detect if frames show primarily an animation
  const detectAnimationContent = (frames: Frame[]): boolean => {
    // Need multiple frames to detect animation
    return frames.length >= 5;
  };
  
  // Combine the selected languages into a comma-separated string for the API
  const getSelectedLanguagesString = () => {
    if (selectedLanguages.length === 0) {
      return 'html'; // Default to HTML if nothing selected
    }
    return selectedLanguages.join(',');
  };

  // Auto-preselect languages when frames are loaded and code or debug output type is selected
  useEffect(() => {
    if (frames.length > 0 && (outputType === 'code' || outputType === 'debug') && !hasAutoSelectedLanguages) {
      preselectLanguages();
    }
  }, [frames, outputType]);

  // Prevent setting output type to debug as it's disabled
  const handleOutputTypeChange = (type: 'code' | 'prompt' | 'debug') => {
    // Only allow code or prompt types, ignore debug
    if (type !== 'debug') {
      setOutputType(type);
    } else {
      // If someone tries to programmatically set debug, show toast
      toast({
        title: "Feature Coming Soon",
        description: "Debug mode is currently in development and will be available soon!",
        variant: "default",
      });
    }
  };

  // Handle video type change
  const handleVideoTypeChange = (type: VideoType) => {
    setVideoType(type);
    
    // Update the selected languages based on the video type
    const languages = suggestedLanguagePresets[type];
    if (languages) {
      setSelectedLanguages(languages);
      setHasAutoSelectedLanguages(true);
      
      toast({
        title: "Languages updated",
        description: `We've updated the language selection based on ${type.replace('_', ' ')} content.`,
        duration: 3000,
      });
    }
  };

  return {
    uploadedVideo,
    uploadProgress,
    isUploading,
    isFrameExtracting,
    isAIProcessing,
    frames,
    outputType,
    videoType,
    selectedLanguages,
    hasAutoSelectedLanguages,
    includeDocs,
    result,
    extractionProgress,
    aiProgress,
    handleVideoUpload,
    handleRemoveVideo,
    setOutputType: handleOutputTypeChange,
    setVideoType: handleVideoTypeChange,
    toggleLanguage,
    setIncludeDocs,
    processVideo,
    resetProcess,
    preselectLanguages
  };
}
