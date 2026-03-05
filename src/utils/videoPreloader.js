// Video preloader utility to cache videos for better performance

class VideoPreloader {
  constructor() {
    this.preloadedVideos = new Map();
    this.loadingVideos = new Set();
  }

  // Preload a video in the background
  preload(src) {
    if (this.preloadedVideos.has(src) || this.loadingVideos.has(src)) {
      return Promise.resolve();
    }

    this.loadingVideos.add(src);

    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.preload = 'metadata';
      
      const cleanup = () => {
        this.loadingVideos.delete(src);
        video.removeEventListener('loadedmetadata', onLoad);
        video.removeEventListener('error', onError);
      };

      const onLoad = () => {
        this.preloadedVideos.set(src, video);
        cleanup();
        resolve(video);
      };

      const onError = (error) => {
        cleanup();
        reject(error);
      };

      video.addEventListener('loadedmetadata', onLoad);
      video.addEventListener('error', onError);
      video.src = src;
    });
  }

  // Preload multiple videos
  preloadMultiple(sources) {
    return Promise.allSettled(sources.map(src => this.preload(src)));
  }

  // Check if video is preloaded
  isPreloaded(src) {
    return this.preloadedVideos.has(src);
  }

  // Get preloaded video element
  getPreloaded(src) {
    return this.preloadedVideos.get(src);
  }

  // Clear cache
  clear() {
    this.preloadedVideos.clear();
    this.loadingVideos.clear();
  }
}

// Create singleton instance
const videoPreloader = new VideoPreloader();

export default videoPreloader;

// Preload critical videos immediately
export const preloadCriticalVideos = () => {
  const criticalVideos = [
    '/videos/hero-1.mp4',
    'videos/2.mp4'
  ];
  
  videoPreloader.preloadMultiple(criticalVideos);
};