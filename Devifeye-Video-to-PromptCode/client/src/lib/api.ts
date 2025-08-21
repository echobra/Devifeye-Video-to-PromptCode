const API_BASE_URL = '/api';

// Helper function to handle fetch responses
async function handleResponse(response: Response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: response.statusText }));
    throw new Error(errorData.message || 'An error occurred');
  }
  return response.json();
}

/**
 * Uploads a video and processes it to extract frames
 */
export async function processVideoFrames(
  formData: FormData, 
  progressCallback: (progress: number) => void,
  signal?: AbortSignal
): Promise<{ frames: string[] }> {
  // Create a new XMLHttpRequest to track upload progress
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    
    // Handle abort signal
    if (signal) {
      signal.addEventListener('abort', () => {
        xhr.abort();
        reject(new DOMException('The operation was aborted.', 'AbortError'));
      });
    }

    xhr.open('POST', `${API_BASE_URL}/process-video`);
    
    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) {
        const progressPercent = (event.loaded / event.total) * 100;
        progressCallback(progressPercent);
      }
    });
    
    xhr.onload = function() {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          resolve(data);
        } catch (error) {
          reject(new Error('Failed to parse server response'));
        }
      } else {
        let errorMessage = 'An error occurred during file upload';
        try {
          const errorData = JSON.parse(xhr.responseText);
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          // If we can't parse the error response, use the default message
        }
        reject(new Error(errorMessage));
      }
    };
    
    xhr.onerror = function() {
      reject(new Error('Network error during file upload'));
    };
    
    xhr.send(formData);
  });
}

/**
 * Sends the extracted frames to the AI for code or prompt generation
 */
export async function generateCodeOrPrompt(
  data: {
    type: 'code' | 'prompt' | 'debug';
    videoType?: string;
    language?: string;
    includeDocs?: boolean;
    frames: string[];
  },
  signal?: AbortSignal
): Promise<{ result: string }> {
  const response = await fetch(`${API_BASE_URL}/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
    signal
  });
  
  return handleResponse(response);
}
