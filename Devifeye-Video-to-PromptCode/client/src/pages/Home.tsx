import { useState } from 'react';
import UploadVideo from '@/components/UploadVideo';
import ProcessingOptions from '@/components/ProcessingOptions';
import FrameExtraction from '@/components/FrameExtraction';
import AIProcessing from '@/components/AIProcessing';
import ResultDisplay from '@/components/ResultDisplay';
import APIInfo from '@/components/APIInfo';
import useVideoProcessing from '@/hooks/useVideoProcessing';

export default function Home() {
  const {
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
    setOutputType,
    setVideoType,
    toggleLanguage,
    setIncludeDocs,
    processVideo,
    resetProcess,
    preselectLanguages
  } = useVideoProcessing();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <section className="mb-12">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Transform Videos into Code & Prompts</h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Upload a video (max 30 seconds) and our AI will generate precise code or detailed prompts that capture every frame.
          </p>
        </div>
      </section>

      {/* Main Workflow */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
        <div className="p-6">
          {/* Process Steps */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold mb-4">Process Steps</h2>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                <div className="flex items-center mb-2">
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">1</div>
                  <h3 className="ml-2 font-medium">Upload Video</h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">Upload a video file up to 30 seconds long.</p>
              </div>
              <div className="flex-1 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                <div className="flex items-center mb-2">
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">2</div>
                  <h3 className="ml-2 font-medium">Choose Output</h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">Select between generating code or creating a detailed prompt.</p>
              </div>
              <div className="flex-1 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                <div className="flex items-center mb-2">
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">3</div>
                  <h3 className="ml-2 font-medium">Process & Download</h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">Get your generated code or prompt and download the result.</p>
              </div>
            </div>
          </div>

          {/* Upload Section */}
          <UploadVideo 
            uploadedVideo={uploadedVideo}
            uploadProgress={uploadProgress}
            isUploading={isUploading}
            onUpload={handleVideoUpload}
            onRemove={handleRemoveVideo}
          />

          {/* Processing Options */}
          {uploadedVideo && !result && (
            <ProcessingOptions 
              outputType={outputType}
              videoType={videoType}
              includeDocs={includeDocs}
              isProcessing={isFrameExtracting || isAIProcessing}
              onOutputTypeChange={setOutputType}
              onVideoTypeChange={setVideoType}
              onIncludeDocsChange={setIncludeDocs}
              onProcess={processVideo}
            />
          )}

          {/* Frame Extraction Display */}
          {isFrameExtracting && (
            <FrameExtraction 
              frames={frames}
              progress={extractionProgress}
            />
          )}

          {/* AI Processing Display */}
          {isAIProcessing && (
            <AIProcessing 
              outputType={outputType}
              progress={aiProgress}
            />
          )}

          {/* Result Display */}
          {result && (
            <ResultDisplay 
              result={result}
              outputType={outputType}
              onReset={resetProcess}
            />
          )}
        </div>
      </div>

      {/* API Info */}
      <APIInfo />
    </main>
  );
}
