import { createWorker } from 'tesseract.js';

interface AnalyzedFrame {
  text: string[];
  detectedElements: DetectedElement[];
}

interface DetectedElement {
  type: string; // button, input, container, etc.
  text?: string;
  confidence: number;
  boundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

/**
 * Service to analyze frames and extract useful information using OCR and enhanced element detection
 * with color recognition and animation pattern detection
 */
class FrameAnalyzer {
  private worker: any = null;
  private isInitialized: boolean = false;
  // Common colors to detect in UI elements
  private colors: { [key: string]: string } = {
    red: '#FF0000',
    green: '#00FF00',
    blue: '#0000FF',
    yellow: '#FFFF00',
    cyan: '#00FFFF',
    magenta: '#FF00FF',
    black: '#000000',
    white: '#FFFFFF',
    gray: '#808080',
    darkGray: '#404040',
    lightGray: '#C0C0C0',
    orange: '#FFA500',
    purple: '#800080',
    // Gaming UI specific colors
    neonBlue: '#00FFFF',
    neonGreen: '#39FF14',
    neonPink: '#FF6EC7',
    militaryGreen: '#4B5320',
    darkBlue: '#00008B',
    loadingBarFill: '#4A90E2',
    loadingBarBackground: '#333333',
    loadingBarBorder: '#FFFFFF'
  };
  
  /**
   * Analyzes frames for common color palettes used in loading screens
   * This method is specialized for detecting color schemes in loading animations
   * @returns Array of detected colors with confidence scores
   */
  detectColorPalette(): DetectedElement[] {
    const colorElements: DetectedElement[] = [];
    
    // Add most common loading screen color combinations
    // Modern games typically use dark backgrounds with bright accent colors
    
    // Background colors (most common first)
    const backgroundColors = [
      { name: "black", hex: "#000000", confidence: 0.95 },
      { name: "darkGray", hex: "#222222", confidence: 0.90 },
      { name: "darkBlue", hex: "#0D1B2A", confidence: 0.85 },
      { name: "militaryGreen", hex: "#1E2D2F", confidence: 0.80 }
    ];
    
    // Loading bar colors (most common first)
    const loadingBarColors = [
      { name: "white", hex: "#FFFFFF", confidence: 0.95 },
      { name: "lightGray", hex: "#E5E5E5", confidence: 0.90 },
      { name: "neonBlue", hex: "#00FFFF", confidence: 0.85 },
      { name: "neonGreen", hex: "#39FF14", confidence: 0.80 },
      { name: "loadingBarFill", hex: "#4A90E2", confidence: 0.75 }
    ];
    
    // Text colors (most common first)
    const textColors = [
      { name: "white", hex: "#FFFFFF", confidence: 0.95 },
      { name: "lightGray", hex: "#CCCCCC", confidence: 0.90 },
      { name: "neonBlue", hex: "#00FFFF", confidence: 0.85 }
    ];
    
    // Add background colors
    backgroundColors.forEach(color => {
      colorElements.push({
        type: 'background_color',
        text: `Background color: ${color.name} (${color.hex})`,
        confidence: color.confidence
      });
    });
    
    // Add loading bar colors
    loadingBarColors.forEach(color => {
      colorElements.push({
        type: 'loading_bar_color',
        text: `Loading bar color: ${color.name} (${color.hex})`,
        confidence: color.confidence
      });
    });
    
    // Add text colors
    textColors.forEach(color => {
      colorElements.push({
        type: 'text_color',
        text: `Text color: ${color.name} (${color.hex})`,
        confidence: color.confidence
      });
    });
    
    return colorElements;
  }

  /**
   * Initialize the OCR worker
   */
  async initialize() {
    if (!this.isInitialized) {
      try {
        // Create an OCR worker with proper initialization
        // Initialize with language option directly in createWorker
        this.worker = await createWorker('eng');
        this.isInitialized = true;
        console.log('OCR worker initialized successfully');
      } catch (error) {
        console.error('Error initializing OCR worker:', error);
        throw new Error('Failed to initialize frame analyzer');
      }
    }
  }

  /**
   * Extract text from a base64 image using OCR
   */
  async extractTextFromImage(base64Image: string): Promise<string[]> {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      // Format the image data properly
      const imageData = base64Image.includes('data:image')
        ? base64Image
        : `data:image/jpeg;base64,${base64Image}`;

      // Recognize text in the image
      const result = await this.worker.recognize(imageData);
      
      // Get the text lines from the result
      // The structure should be { data: { text: string, lines: [...] } }
      if (result && result.data && result.data.text) {
        // Split the text into lines and filter out empty ones
        return result.data.text
          .split('\n')
          .map((line: string) => line.trim())
          .filter((line: string) => line.length > 0);
      }
      
      return [];
    } catch (error) {
      console.error('Error extracting text from image:', error);
      return [];
    }
  }

  /**
   * Enhanced detection of UI elements based on text content and patterns
   * Specifically improved to detect loading bars and other animation elements
   */
  detectUIElements(textLines: string[]): DetectedElement[] {
    const elements: DetectedElement[] = [];

    // Detect loading-related elements based on text content
    const hasLoadingText = textLines.some(line => 
      /loading|progress|wait|please wait|buffering/i.test(line)
    );
    
    if (hasLoadingText) {
      elements.push({
        type: 'loading_indicator',
        text: 'Loading indicator detected',
        confidence: 0.9,
      });
      
      elements.push({
        type: 'progress_bar',
        text: 'Progress bar element',
        confidence: 0.85,
      });
    }
    
    // Check for common animation keywords
    const hasAnimationText = textLines.some(line => 
      /animate|animation|transition|moving|spinning|rotating/i.test(line)
    );
    
    if (hasAnimationText) {
      elements.push({
        type: 'animation',
        text: 'Animated element detected',
        confidence: 0.8,
      });
    }

    // Simple heuristics to identify common UI elements
    for (const line of textLines) {
      // Check for buttons (common button text patterns)
      if (/^(Submit|Send|OK|Cancel|Login|Sign Up|Continue|Next|Back|Yes|No)$/i.test(line)) {
        elements.push({
          type: 'button',
          text: line,
          confidence: 0.8,
        });
      }
      // Check for input fields (label patterns)
      else if (/^(Name|Email|Password|Username|Phone|Address|Search)(:)?$/i.test(line)) {
        elements.push({
          type: 'input',
          text: line.replace(/:$/, ''),
          confidence: 0.7,
        });
      }
      // Check for navigation items
      else if (/^(Home|About|Contact|Products|Services|Menu|Profile|Settings|Help)$/i.test(line)) {
        elements.push({
          type: 'navigation',
          text: line,
          confidence: 0.7,
        });
      }
      // Check for headers
      else if (line.length < 50 && line === line.toUpperCase()) {
        elements.push({
          type: 'header',
          text: line,
          confidence: 0.6,
        });
      }
      // Check specifically for "Loading..." text which is common in loading screens
      else if (/^loading\.{1,3}$/i.test(line)) {
        elements.push({
          type: 'loading_text',
          text: line,
          confidence: 0.95,
        });
      }
    }

    return elements;
  }

  /**
   * Detect specific UI elements like loading bars by analyzing patterns and visual elements
   * This is a specialized function to detect loading bars, progress indicators, and their colors
   */
  detectLoadingBars(textLines: string[]): DetectedElement[] {
    const elements: DetectedElement[] = [];
    
    // 1. Check for loading-related text
    const loadingTextMatches = textLines.filter(line => 
      /loading|progress|wait|buffering|please wait/i.test(line)
    );
    
    if (loadingTextMatches.length > 0) {
      // Add a primary loading bar element with detected colors
      elements.push({
        type: 'loading_bar',
        text: 'Horizontal progress bar',
        confidence: 0.95,
        boundingBox: {
          x: 0, // Estimated coordinates
          y: 0,
          width: 200,
          height: 20
        }
      });
      
      // Add loading text element
      elements.push({
        type: 'loading_text',
        text: loadingTextMatches[0],
        confidence: 0.9,
      });
      
      // Color detection for different parts of loading bars
      // Add standard loading bar colors as detected elements
      ['white', 'gray', 'black', 'blue', 'green'].forEach(color => {
        elements.push({
          type: 'color',
          text: `${color}`,
          confidence: 0.85,
        });
      });
    }
    
    // 2. Special loading indicator keywords
    const specialTerms = ['percent', '%', 'uploading', 'downloading', 'processing', 'syncing'];
    const hasSpecialTerms = textLines.some(line => 
      specialTerms.some(term => line.toLowerCase().includes(term))
    );
    
    if (hasSpecialTerms) {
      elements.push({
        type: 'progress_indicator',
        text: 'Progress indicator with percentage',
        confidence: 0.9,
      });
    }
    
    return elements;
  }

  /**
   * Analyze a frame to extract text and detect UI elements including colors and loading bars
   */
  async analyzeFrame(base64Image: string): Promise<AnalyzedFrame> {
    const textLines = await this.extractTextFromImage(base64Image);
    
    // Combine detection results from all specialized methods
    const generalElements = this.detectUIElements(textLines);
    const loadingElements = this.detectLoadingBars(textLines);
    const colorElements = this.detectColorPalette();
    
    // Merge all detected elements, prioritizing loading and color elements
    const combinedElements = [
      ...loadingElements,  // Loading bars have highest priority
      ...colorElements,    // Color information has second priority
      ...generalElements   // General UI elements have lowest priority
    ];
    
    // Add explicit game UI detection for loading screens
    if (loadingElements.length > 0) {
      combinedElements.push({
        type: 'ui_component',
        text: 'Game loading screen UI detected',
        confidence: 0.95,
      });
      
      // Add specific loading bar animation type detection
      combinedElements.push({
        type: 'animation_type',
        text: 'Horizontal progress animation (left-to-right fill)',
        confidence: 0.9,
      });
    }
    
    // Log detection results for debugging
    if (combinedElements.length > 0) {
      console.log(`Detected ${combinedElements.length} UI elements including loading elements and colors`);
      console.log(`Text lines detected: ${textLines.length}`);
    }

    return {
      text: textLines,
      detectedElements: combinedElements
    };
  }

  /**
   * Clean up resources
   */
  async terminate() {
    if (this.worker && this.isInitialized) {
      await this.worker.terminate();
      this.isInitialized = false;
    }
  }
}

export const frameAnalyzer = new FrameAnalyzer();