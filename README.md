# 💜 Soulingo

A modern React Native application that generates talking avatars using AI-powered text-to-speech technology. Create personalized video avatars that speak your text in multiple languages with realistic voices featuring a stunning purple/cyan gradient UI.

![Soulingo](https://img.shields.io/badge/Soulingo-v1.0.0-purple.svg)
![React Native](https://img.shields.io/badge/React%20Native-0.81.5-blue.svg)
![Expo](https://img.shields.io/badge/Expo-~54.0.0-black.svg)
![D-ID API](https://img.shields.io/badge/D--ID-API-cyan.svg)
![ElevenLabs](https://img.shields.io/badge/ElevenLabs-API-purple.svg)

## ✨ Features

- 🎭 **AI Avatar Generation** - Create realistic talking avatars with high-quality video output
- 🎤 **Multi-Language Support** - English and Turkish voices with premium ElevenLabs and Microsoft Neural voices
- 🎬 **Video Replay** - Play videos multiple times with intuitive corner controls
- 📱 **Modern UI** - Beautiful purple/cyan gradient theme with smooth animations
- 💾 **Save & Manage** - Save your generated avatars and manage saved sentences with delete functionality
- 🔄 **Idle State** - Pulsing animation while waiting for user input
- 🎯 **Recording & Accuracy** - Record your pronunciation and get accuracy scores
- 🌐 **Network Handling** - Robust connectivity and error management
- 🔧 **Easy Configuration** - Simple API key setup

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- Expo CLI (`npm install -g @expo/cli`)
- Expo Go app on your mobile device
- D-ID API account
- ElevenLabs API account
- Deepgram API account (for speech-to-text transcription)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd avatar-tts-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API Keys**
   
   Edit `src/config/apiKeys.js` and add your API keys:
   ```javascript
   export const ELEVENLABS_API_KEY = 'your_elevenlabs_api_key_here';
   export const DID_API_KEY = 'your_did_api_key_here';
   export const DEEPGRAM_API_KEY = 'your_deepgram_api_key_here';
   ```

4. **Start the development server**
   ```bash
   npx expo start --tunnel
   ```

5. **Connect your device**
   - Install Expo Go app on your phone
   - Scan the QR code from the terminal
   - The app will load on your device

## 🔑 API Setup

### D-ID API
1. Visit [D-ID](https://www.d-id.com/)
2. Sign up for a free account
3. Get your API key from the dashboard
4. Add it to `src/config/apiKeys.js`

### ElevenLabs API
1. Visit [ElevenLabs](https://elevenlabs.io/)
2. Create a free account
3. Generate an API key
4. Add it to `src/config/apiKeys.js`

### Deepgram API
1. Visit [Deepgram Console](https://console.deepgram.com/)
2. Create a free account
3. Generate an API key
4. Add it to `src/config/apiKeys.js`

## 📱 How to Use

1. **View Avatar** - See the avatar at the top in idle state (pulsing animation)
2. **Select Language** - Choose between English 🇺🇸 and Turkish 🇹🇷
3. **Enter Text** - Type what you want the avatar to say (up to 500 characters)
4. **Generate Avatar** - Tap the generate button to create your talking avatar
5. **Watch & Replay** - Play the video with corner controls (▶️ bottom-left, 🔄 bottom-right)
6. **Auto-return** - Video automatically returns to idle state after completion
7. **Save & Manage** - View saved sentences and delete them as needed

## 🎮 Video Controls

- **▶️ Play/Pause** - Cyan button in bottom-left corner
- **🔄 Restart** - Purple button in bottom-right corner

## 🏗️ Project Structure

```
soulingo/
├── App.js                      # Main application component
├── app.json                    # Expo configuration
├── package.json               # Dependencies and scripts
├── babel.config.js            # Babel configuration
├── src/
│   ├── components/
│   │   ├── Avatar.js          # Video player component with idle state
│   │   └── TextInput.js       # Text input component
│   ├── config/
│   │   └── apiKeys.js         # API configuration
│   └── services/
│       ├── did.js             # D-ID API service
│       ├── network.js         # Network connectivity service
│       ├── storage.js         # Local storage service (save/delete talks)
│       ├── stt.js             # Speech-to-text service (Deepgram)
│       └── textSimilarity.js  # Text similarity calculation
└── assets/                    # App icons and splash screen
```

## 🎯 Available Options

### Languages
- **English** 🇺🇸 - Full support with ElevenLabs Bella voice
- **Turkish** 🇹🇷 - Full support with Microsoft Neural voice

### Avatars
- **Female Avatar** - D-ID built-in avatar with pulsing idle animation

### Voices
- **English**: `EXAVITQu4vr4xnSDxMaL` - ElevenLabs Bella (American female)
- **Turkish**: `tr-TR-EmelNeural` - Microsoft Neural (Turkish female)

## 🎨 UI Theme

The app features a modern purple/cyan gradient theme:
- **Background**: Dark navy (#0f0c29)
- **Primary Accent**: Cyan (#00d4ff)
- **Secondary**: Purple (#7b2cbf)
- **Cards**: Dark purple/blue tones with subtle glows
- **Buttons**: Gradient effects with smooth shadows

## 🔧 Configuration

### Voice Settings
The app automatically detects and uses the appropriate provider:
- **English**: Uses ElevenLabs provider with Bella voice
- **Turkish**: Uses Microsoft Neural provider (ElevenLabs doesn't support Turkish)

### API Limits
- **D-ID Free Tier**: 20 credits/month
- **ElevenLabs Free Tier**: 10,000 characters/month
- **Deepgram Free Tier**: 12,000 minutes/month

## 🚨 Troubleshooting

### Common Issues

**"Internet connection appears to be offline"**
- Use tunnel mode: `npx expo start --tunnel`
- Check your internet connection
- Ensure phone and computer are on same network

**"Invalid parameters" error**
- Verify your API keys are correct
- Check if you have sufficient API credits
- Try with shorter text first

**Video not playing**
- Check if video generation completed successfully
- Try tapping the restart button 🔄
- Ensure stable internet connection

**Voice not working**
- Verify ElevenLabs API key is valid
- Check D-ID API credits
- Ensure voice ID is correct

### Debug Mode
Enable debug logging by checking the console output in your terminal.

## 📊 Performance

- **Video Generation**: 30-60 seconds
- **Video Quality**: High definition
- **Supported Text Length**: Up to 500 characters
- **Replay**: Unlimited
- **Auto-return**: Automatically returns to idle state after video ends

## 🛠️ Development

### Available Scripts

```bash
npm start          # Start development server
npm run android    # Run on Android
npm run ios        # Run on iOS
npm run web        # Run on web
npm run tunnel     # Start with tunnel mode
npm run clear      # Clear cache and start
```

### Environment Variables

You can use environment variables instead of hardcoding API keys:

```bash
# Create .env file
ELEVENLABS_API_KEY=your_key_here
DID_API_KEY=your_key_here
DEEPGRAM_API_KEY=your_key_here
```

## 💾 Saved Sentences

- **Save**: Generated videos are automatically saved locally
- **View**: Browse through saved sentences with Previous/Next buttons
- **Delete**: Remove unwanted saved sentences with confirmation dialog
- **Show Video**: Replay any saved avatar video

## 🎯 Recording & Accuracy

- **Record**: Record your pronunciation of the reference text
- **Playback**: Listen to your recording
- **Transcribe**: Convert speech to text using Deepgram
- **Score**: Get accuracy percentage comparing your pronunciation to the reference

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [D-ID](https://www.d-id.com/) for avatar generation API
- [ElevenLabs](https://elevenlabs.io/) for premium text-to-speech API
- [Deepgram](https://deepgram.com/) for speech-to-text transcription
- [Expo](https://expo.dev/) for React Native framework
- [Microsoft](https://azure.microsoft.com/) for neural voices

## 📞 Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Verify your API keys and credits
3. Check the console for error messages
4. Ensure stable internet connection

## 🎉 Features Roadmap

- [x] Modern purple/cyan gradient UI
- [x] Idle state with pulsing animation
- [x] ElevenLabs voice integration
- [x] Save and delete sentences
- [x] Recording and accuracy scoring
- [ ] Multiple avatar options
- [ ] More language support
- [ ] Voice selection UI
- [ ] Video download feature
- [ ] Batch processing
- [ ] Custom avatar upload

---

**Made with ❤️ using React Native and AI technology**

*Soulingo - Bring your words to life with AI avatars*
"# AvatarApp" 
"# AvatarApp" 
