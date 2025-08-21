import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatFileName(filename: string): string {
  if (filename.length > 25) {
    const extension = filename.split('.').pop();
    return `${filename.substring(0, 20)}...${extension ? '.' + extension : ''}`;
  }
  return filename;
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}

export function getFileExtensionFromLanguage(language: string): string {
  switch (language) {
    case 'html':
      return '.html';
    case 'css':
      return '.css';
    case 'tailwind':
      return '.html';
    case 'js':
      return '.js';
    case 'jsx':
      return '.jsx';
    case 'react':
      return '.jsx';
    case 'vue':
      return '.vue';
    case 'python':
      return '.py';
    case 'svelte':
      return '.svelte';
    case 'angular':
      return '.ts';
    default:
      return '.txt';
  }
}

export function getMimeTypeFromLanguage(language: string): string {
  switch (language) {
    case 'html':
    case 'tailwind':
      return 'text/html';
    case 'css':
      return 'text/css';
    case 'js':
    case 'jsx':
    case 'react':
      return 'text/javascript';
    case 'vue':
    case 'svelte':
    case 'angular':
    case 'python':
    default:
      return 'text/plain';
  }
}

export const languageOptions = [
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'tailwind', label: 'Tailwind CSS' },
  { value: 'js', label: 'JavaScript' },
  { value: 'jsx', label: 'JSX' },
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'python', label: 'Python' },
  { value: 'svelte', label: 'Svelte' },
  { value: 'angular', label: 'Angular' }
];
