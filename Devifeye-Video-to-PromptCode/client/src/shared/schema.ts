// Re-export schema from shared directory
import { videoTypes } from '../../../shared/schema';

export { videoTypes };

// Video type constants for client-side use
export type VideoType = typeof videoTypes[number];

// Mapping for display names of video types
export const videoTypeDisplayNames: Record<VideoType, string> = {
  animation: 'Animation',
  website: 'Website',
  mobile_app: 'Mobile App',
  desktop_app: 'Desktop App',
  game: 'Game',
  tutorial: 'Tutorial/Walkthrough'
};

// Video type descriptions to help users select the right type
export const videoTypeDescriptions: Record<VideoType, string> = {
  animation: 'Animated content, loading indicators, GIFs',
  website: 'Web page layouts and functionality',
  mobile_app: 'Mobile app interfaces and interactions',
  desktop_app: 'Desktop software interfaces',
  game: 'Game mechanics, UI, or gameplay elements',
  tutorial: 'Step-by-step guides or educational content'
};