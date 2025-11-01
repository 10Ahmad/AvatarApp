// API Keys Configuration
// Replace these with your actual API keys from the respective services

// ElevenLabs API Configuration
// Get your API key from: https://elevenlabs.io/
export const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY || 'e98fc2bc0f7fec383d3ecfa7ca19f71deb79ec00676e54f2f65750b73f882326';

// ElevenLabs Voice ID (optional - defaults to a specific voice)
// You can find voice IDs in your ElevenLabs dashboard
export const ELEVENLABS_VOICE_ID = process.env.ELEVENLABS_VOICE_ID || 'pNInz6obpgDQGcFmaJgB'; // Default: Adam voice

// D-ID API Configuration
// Get your API key from: https://www.d-id.com/
export const DID_API_KEY = process.env.DID_API_KEY || 'dTIwMTExODA0OUBzYW1zdW4uZWR1LnRy:WSacw0GRO17Qzt9JA5VDZ';

// Deepgram API Configuration (Speech-to-Text)
// Get your API key from: https://console.deepgram.com/
export const DEEPGRAM_API_KEY = process.env.DEEPGRAM_API_KEY || '2c228033f6e89529557e50bdde2e291ebff1f502';

// API Configuration
export const API_CONFIG = {
  // ElevenLabs settings
  elevenlabs: {
    baseUrl: 'https://api.elevenlabs.io/v1',
    timeout: 30000, // 30 seconds
    retryAttempts: 3,
  },
  
  // D-ID settings
  did: {
    baseUrl: 'https://api.d-id.com',
    timeout: 60000, // 60 seconds (longer for video generation)
    retryAttempts: 3,
    pollInterval: 2000, // 2 seconds
    maxPollAttempts: 30, // 1 minute max polling
  },
};

// Default avatar settings
export const AVATAR_CONFIG = {
  defaultAvatarId: 'amy-jcwCkr1g27',
  defaultImageUrl: 'https://d-id-public-bucket.s3.amazonaws.com/alice.jpg',
  videoQuality: 'high',
  fluent: true,
  padAudio: 0.0,
};

// Voice settings for ElevenLabs
export const VOICE_CONFIG = {
  stability: 0.5,
  similarityBoost: 0.5,
  style: 0.0,
  useSpeakerBoost: true,
  modelId: 'eleven_monolingual_v1',
};

// Validation function to check if API keys are configured
export const validateApiKeys = () => {
  const errors = [];
  
  if (!ELEVENLABS_API_KEY || ELEVENLABS_API_KEY === 'your_elevenlabs_api_key_here') {
    errors.push('ElevenLabs API key not configured');
  }
  
  if (!DID_API_KEY || DID_API_KEY === 'your_did_api_key_here') {
    errors.push('D-ID API key not configured');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Helper function to get masked API key for logging
export const getMaskedApiKey = (apiKey) => {
  if (!apiKey || apiKey.length < 8) return '***';
  return apiKey.substring(0, 4) + '***' + apiKey.substring(apiKey.length - 4);
};

export default {
  ELEVENLABS_API_KEY,
  ELEVENLABS_VOICE_ID,
  DID_API_KEY,
  API_CONFIG,
  AVATAR_CONFIG,
  VOICE_CONFIG,
  validateApiKeys,
  getMaskedApiKey,
  DEEPGRAM_API_KEY,
};
