import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Alert,
  TouchableOpacity,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Video, Audio } from 'expo-av';
import Avatar from './src/components/Avatar';
import TextInput from './src/components/TextInput';
import { createTalk, getTalk, createTalkWithFallback } from './src/services/did';
import { NetworkService } from './src/services/network';
import { getSavedTalks, saveTalk, deleteTalk } from './src/services/storage';
import { transcribeWithDeepgram } from './src/services/stt';
import { similarityPercent } from './src/services/textSimilarity';

export default function App() {
  const [text, setText] = useState('');
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('english');
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState('');
  const videoRef = useRef(null);
  const [savedTalks, setSavedTalks] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [saveNotice, setSaveNotice] = useState('');
  const [recording, setRecording] = useState(null);
  const [recordedUri, setRecordedUri] = useState(null);
  const [recordedSound, setRecordedSound] = useState(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [sttText, setSttText] = useState('');
  const [accuracy, setAccuracy] = useState(null);

  // Default avatar - using D-ID's built-in avatar
  const defaultAvatar = 'https://d-id-public-bucket.s3.amazonaws.com/alice.jpg';

  // Available languages
  const languages = [
    { id: 'english', name: 'English', flag: '🇺🇸' },
    { id: 'turkish', name: 'Türkçe', flag: '🇹🇷' },
  ];

  // Default voices by language - ElevenLabs Bella voice
  const defaultEnglishVoice = 'EXAVITQu4vr4xnSDxMaL'; // Bella - ElevenLabs American female
  const defaultTurkishVoice = 'tr-TR-EmelNeural'; // Still using Microsoft for Turkish

  React.useEffect(() => {
    (async () => {
      const items = await getSavedTalks();
      setSavedTalks(items);
    })();
  }, []);

  const handleGenerateAvatar = async () => {
    if (!text.trim()) {
      Alert.alert('Error', 'Please enter some text first');
      return;
    }

    // Check network connectivity first
    const connectivity = await NetworkService.checkConnectivity();
    if (!NetworkService.showConnectivityAlert(connectivity)) {
      return;
    }

    setIsLoading(true);
    setError(null);
    setProgress(selectedLanguage === 'turkish' ? 'Avatar oluşturuluyor...' : 'Creating avatar...');
    
    try {
      // Use default avatar
      const avatarImageUrl = defaultAvatar;
      
      setProgress(selectedLanguage === 'turkish' ? 'Konuşma ve video oluşturuluyor...' : 'Generating speech and video...');
      
      // Use default voice based on language
      const voiceId = selectedLanguage === 'turkish' ? defaultTurkishVoice : defaultEnglishVoice;
      
      // Create talk with D-ID using fallback system
      const talkResponse = await createTalkWithFallback(text, avatarImageUrl, voiceId);
      const talkId = talkResponse.id;
      
      console.log('Talk created, ID:', talkId);
      setProgress(selectedLanguage === 'turkish' ? 'Video işleniyor...' : 'Processing video...');
      
      // Poll for completion
      let videoUrl = null;
      let attempts = 0;
      const maxAttempts = 30;
      
      while (!videoUrl && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
        
        const talkStatus = await getTalk(talkId);
        console.log('Talk status:', talkStatus.status);
        
        if (talkStatus.status === 'done') {
          videoUrl = talkStatus.result_url;
          setProgress(selectedLanguage === 'turkish' ? 'Video hazır!' : 'Video ready!');
          break;
        } else if (talkStatus.status === 'error') {
          throw new Error(selectedLanguage === 'turkish' ? 'Konuşma oluşturma başarısız' : 'Talk generation failed');
        } else if (talkStatus.status === 'started') {
          setProgress(selectedLanguage === 'turkish' ? 'Video oluşturuluyor...' : 'Generating video...');
        }
        
        attempts++;
      }
      
      if (!videoUrl) {
        throw new Error(selectedLanguage === 'turkish' 
          ? 'Konuşma oluşturma zaman aşımına uğradı. Lütfen tekrar deneyin.' 
          : 'Talk generation timed out. Please try again.');
      }
      
      setAvatarUrl(videoUrl);
      setProgress('');
      
      // Reset video player state for new video
      setIsPlaying(false);
      if (videoRef.current) {
        videoRef.current.setPositionAsync(0);
      }

      // Save generated talk locally (sentence + local video file)
      try {
        const saved = await saveTalk({
          text,
          language: selectedLanguage,
          remoteVideoUrl: videoUrl,
        });
        setSavedTalks((prev) => [saved, ...prev]);
        setCurrentIndex(0);
        setSaveNotice(selectedLanguage === 'turkish' ? 'Kaydedildi ✓' : 'Saved ✓');
        setTimeout(() => setSaveNotice(''), 3000);
      } catch (e) {
        console.warn('Failed to persist talk locally:', e?.message || e);
        Alert.alert(
          selectedLanguage === 'turkish' ? 'Kaydetme Hatası' : 'Save Error',
          (e?.message || 'Unknown error').toString()
        );
      }
    } catch (error) {
      console.error('Error generating avatar:', error);
      setError(error.message);
      Alert.alert('Error', `Failed to generate avatar: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlayPause = async () => {
    if (videoRef.current) {
      if (isPlaying) {
        await videoRef.current.pauseAsync();
        setIsPlaying(false);
      } else {
        // Reset video to beginning before playing
        await videoRef.current.setPositionAsync(0);
        await videoRef.current.playAsync();
        setIsPlaying(true);
      }
    }
  };

  const handleVideoEnd = () => {
    setIsPlaying(false);
    // Reset video position to beginning for next play
    if (videoRef.current) {
      videoRef.current.setPositionAsync(0);
    }
    // Return to idle/loop state after video finishes
    setAvatarUrl(null);
  };

  // Recording controls
  const startRecording = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Error', 'Microphone permission denied');
        return;
      }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await rec.startAsync();
      setRecording(rec);
      // reset previous state
      setRecordedUri(null);
      setSttText('');
      setAccuracy(null);
    } catch (e) {
      Alert.alert('Error', e?.message || 'Failed to start recording');
    }
  };

  const stopRecording = async () => {
    try {
      if (!recording) return;
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);
      setRecordedUri(uri);
      // prepare sound for playback
      if (recordedSound) {
        await recordedSound.unloadAsync();
        setRecordedSound(null);
      }
      const { sound } = await Audio.Sound.createAsync({ uri });
      setRecordedSound(sound);
    } catch (e) {
      Alert.alert('Error', e?.message || 'Failed to stop recording');
    }
  };

  const playRecorded = async () => {
    try {
      if (!recordedUri) return;
      if (!recordedSound) {
        const { sound } = await Audio.Sound.createAsync({ uri: recordedUri });
        setRecordedSound(sound);
        await sound.replayAsync();
      } else {
        await recordedSound.replayAsync();
      }
    } catch (e) {
      console.warn('Playback error:', e);
    }
  };

  const transcribeAndScore = async () => {
    try {
      if (!recordedUri) {
        Alert.alert('Error', 'No recording found');
        return;
      }
      setIsTranscribing(true);
      const langHint = selectedLanguage === 'turkish' ? 'tr' : 'en';
      const resultText = await transcribeWithDeepgram(recordedUri, langHint);
      setSttText(resultText);
      const reference = (savedTalks && savedTalks.length > 0)
        ? (savedTalks[currentIndex]?.text || '')
        : text;
      const pct = similarityPercent(reference, resultText);
      setAccuracy(Math.round(pct));
    } catch (e) {
      Alert.alert('Transcribe Error', e?.message || 'Failed to transcribe');
    } finally {
      setIsTranscribing(false);
    }
  };

  const hasSaved = savedTalks.length > 0;

  const showAtIndex = (idx) => {
    const item = savedTalks[idx];
    if (!item) return;
    setAvatarUrl(item.localUri);
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.setPositionAsync(0);
    }
  };

  const handleNext = () => {
    if (!hasSaved) return;
    const next = (currentIndex + 1) % savedTalks.length;
    setCurrentIndex(next);
    showAtIndex(next);
  };

  const handlePrev = () => {
    if (!hasSaved) return;
    const prev = (currentIndex - 1 + savedTalks.length) % savedTalks.length;
    setCurrentIndex(prev);
    showAtIndex(prev);
  };

  const handleDelete = async () => {
    if (!hasSaved) return;
    const currentTalk = savedTalks[currentIndex];
    if (!currentTalk) return;

    Alert.alert(
      selectedLanguage === 'turkish' ? 'Konuşmayı Sil' : 'Delete Sentence',
      selectedLanguage === 'turkish' 
        ? 'Bu konuşmayı silmek istediğinizden emin misiniz?' 
        : 'Are you sure you want to delete this sentence?',
      [
        { text: selectedLanguage === 'turkish' ? 'İptal' : 'Cancel', style: 'cancel' },
        {
          text: selectedLanguage === 'turkish' ? 'Sil' : 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteTalk(currentTalk.id);
            if (success) {
              const updated = await getSavedTalks();
              setSavedTalks(updated);
              if (updated.length === 0) {
                setCurrentIndex(0);
                setAvatarUrl(null);
              } else {
                const newIndex = currentIndex >= updated.length ? updated.length - 1 : currentIndex;
                setCurrentIndex(newIndex);
                if (newIndex < updated.length) {
                  showAtIndex(newIndex);
                }
              }
            } else {
              Alert.alert(
                selectedLanguage === 'turkish' ? 'Hata' : 'Error',
                selectedLanguage === 'turkish' ? 'Silme başarısız oldu' : 'Failed to delete'
              );
            }
          },
        },
      ]
    );
  };



  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Soulingo</Text>
        <Text style={styles.subtitle}>Generate talking avatars with AI</Text>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar Section - Moved to Top */}
        <Avatar
          videoUrl={avatarUrl}
          onPlayPause={handlePlayPause}
          isPlaying={isPlaying}
          videoRef={videoRef}
          onVideoEnd={handleVideoEnd}
          selectedLanguage={selectedLanguage}
        />

        {/* Language Selection */}
        <View style={styles.languageSelection}>
          <Text style={styles.languageTitle}>
            {selectedLanguage === 'turkish' ? 'Dil Seçin:' : 'Choose Language:'}
          </Text>
          <View style={styles.languageGrid}>
            {languages.map((language) => (
              <TouchableOpacity
                key={language.id}
                style={[
                  styles.languageOption,
                  selectedLanguage === language.id && styles.languageOptionSelected
                ]}
                onPress={() => {
                  setSelectedLanguage(language.id);
                }}
              >
                <Text style={styles.languageFlag}>{language.flag}</Text>
                <Text style={[
                  styles.languageName,
                  selectedLanguage === language.id && styles.languageNameSelected
                ]}>
                  {language.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={selectedLanguage === 'turkish' 
            ? "Avatarınızın konuşması için metin girin..." 
            : "Enter text for your avatar to speak..."
          }
          language={selectedLanguage}
        />


        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleGenerateAvatar}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading 
              ? (selectedLanguage === 'turkish' ? 'Oluşturuluyor...' : 'Generating...')
              : (selectedLanguage === 'turkish' ? 'Avatar Oluştur' : 'Generate Avatar')
            }
          </Text>
        </TouchableOpacity>



        {/* Progress Indicator */}
        {isLoading && progress && (
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>{progress}</Text>
            <View style={styles.progressBar}>
              <View style={styles.progressFill} />
            </View>
          </View>
        )}

        {!!saveNotice && (
          <View style={{ marginTop: 8, padding: 12, backgroundColor: 'rgba(6, 255, 165, 0.15)', borderRadius: 10, borderWidth: 1, borderColor: '#06ffa5' }}>
            <Text style={{ color: '#06ffa5', fontWeight: '700', textAlign: 'center' }}>{saveNotice}</Text>
          </View>
        )}

        {/* Error Display */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Error: {error}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => setError(null)}
            >
              <Text style={styles.retryButtonText}>Dismiss</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Recording & Accuracy Section */}
        <View style={{ marginTop: 12, backgroundColor: '#1e1b3d', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#7b2cbf' }}>
          <Text style={{ color: '#00d4ff', fontWeight: '800', fontSize: 16, textAlign: 'center', marginBottom: 8 }}>
            {selectedLanguage === 'turkish' ? 'Kayıt ve Doğruluk' : 'Recording & Accuracy'}
          </Text>

          {/* Reference indicator */}
          <Text style={{ color: '#ffffff', fontSize: 12, textAlign: 'center', marginBottom: 8, opacity: 0.7 }}>
            {(savedTalks && savedTalks.length > 0)
              ? `Reference: ${savedTalks[currentIndex]?.text?.slice(0, 80) || ''}${(savedTalks[currentIndex]?.text?.length || 0) > 80 ? '…' : ''}`
              : `Reference: ${text?.slice(0, 80) || ''}${(text?.length || 0) > 80 ? '…' : ''}`}
          </Text>

          {!recording ? (
            <TouchableOpacity onPress={startRecording} style={{ backgroundColor: '#2d2142', paddingVertical: 12, borderRadius: 10, borderWidth: 2, borderColor: '#7b2cbf', alignItems: 'center', marginBottom: 8 }}>
              <Text style={{ color: '#ffffff', fontWeight: '800' }}>{selectedLanguage === 'turkish' ? 'Kaydı Başlat' : 'Start Recording'}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={stopRecording} style={{ backgroundColor: '#ef233c', paddingVertical: 12, borderRadius: 10, borderWidth: 2, borderColor: '#d90429', alignItems: 'center', marginBottom: 8 }}>
              <Text style={{ color: '#fff', fontWeight: '900' }}>{selectedLanguage === 'turkish' ? 'Kaydı Durdur' : 'Stop Recording'}</Text>
            </TouchableOpacity>
          )}

          {/* Playback and Actions */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <TouchableOpacity disabled={!recordedUri} onPress={playRecorded} style={{ opacity: recordedUri ? 1 : 0.5, backgroundColor: '#00d4ff', paddingVertical: 12, paddingHorizontal: 18, borderRadius: 10, borderWidth: 2, borderColor: '#00d4ff' }}>
              <Text style={{ color: '#0f0c29', fontWeight: '900' }}>{selectedLanguage === 'turkish' ? 'Kaydı Çal' : 'Play Recording'}</Text>
            </TouchableOpacity>
            <TouchableOpacity disabled={!recordedUri || isTranscribing} onPress={transcribeAndScore} style={{ opacity: recordedUri && !isTranscribing ? 1 : 0.5, backgroundColor: '#2d2142', paddingVertical: 12, paddingHorizontal: 18, borderRadius: 10, borderWidth: 2, borderColor: '#7b2cbf' }}>
              <Text style={{ color: '#ffffff', fontWeight: '800' }}>{isTranscribing ? (selectedLanguage === 'turkish' ? 'Çözümleniyor...' : 'Transcribing...') : (selectedLanguage === 'turkish' ? 'Çevir ve Puanla' : 'Transcribe & Score')}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={startRecording} style={{ backgroundColor: '#2d2142', paddingVertical: 12, paddingHorizontal: 18, borderRadius: 10, borderWidth: 2, borderColor: '#7b2cbf' }}>
              <Text style={{ color: '#ffffff', fontWeight: '800' }}>{selectedLanguage === 'turkish' ? 'Tekrar Dene' : 'Try Again'}</Text>
            </TouchableOpacity>
          </View>

          {!!sttText && (
            <View style={{ marginTop: 10 }}>
              <Text style={{ color: '#00d4ff', fontWeight: '700' }}>{selectedLanguage === 'turkish' ? 'Dönüştürülen Metin:' : 'Transcribed Text:'}</Text>
              <Text style={{ color: '#ffffff', marginTop: 6, opacity: 0.9 }}>{sttText}</Text>
            </View>
          )}

          {accuracy !== null && (
            <Text style={{ color: '#06ffa5', fontWeight: '800', marginTop: 10, textAlign: 'center' }}>
              {selectedLanguage === 'turkish' ? 'Doğruluk' : 'Accuracy'}: {accuracy}%
            </Text>
          )}
        </View>

        {hasSaved && (
          <View style={{ marginTop: 10, backgroundColor: '#1e1b3d', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#7b2cbf' }}>
            <Text style={{ color: '#00d4ff', fontWeight: '800', fontSize: 16, textAlign: 'center', marginBottom: 8 }}>
              {selectedLanguage === 'turkish' ? 'Kaydedilen Konuşmalar' : 'Saved Sentences'}
            </Text>
            
            <Text style={{ color: '#ffffff', fontSize: 14, textAlign: 'center', marginBottom: 12, opacity: 0.9 }}>
              {savedTalks[currentIndex]?.text?.slice(0, 120) || ''}{savedTalks[currentIndex]?.text?.length > 120 ? '…' : ''}
            </Text>
            
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
              <TouchableOpacity onPress={handlePrev} style={{ backgroundColor: '#2d2142', paddingVertical: 12, paddingHorizontal: 18, borderRadius: 10, borderWidth: 2, borderColor: '#7b2cbf' }}>
                <Text style={{ color: '#ffffff', fontWeight: '800' }}>{selectedLanguage === 'turkish' ? 'Önceki' : 'Previous'}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => showAtIndex(currentIndex)} style={{ backgroundColor: '#00d4ff', paddingVertical: 12, paddingHorizontal: 18, borderRadius: 10, borderWidth: 2, borderColor: '#00d4ff' }}>
                <Text style={{ color: '#0f0c29', fontWeight: '900' }}>{selectedLanguage === 'turkish' ? 'Videoyu Göster' : 'Show Video'}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleNext} style={{ backgroundColor: '#2d2142', paddingVertical: 12, paddingHorizontal: 18, borderRadius: 10, borderWidth: 2, borderColor: '#7b2cbf' }}>
                <Text style={{ color: '#ffffff', fontWeight: '800' }}>{selectedLanguage === 'turkish' ? 'Sonraki' : 'Next'}</Text>
              </TouchableOpacity>
            </View>
            
            {/* Delete button under Show Video */}
            <View style={{ alignItems: 'center', marginBottom: 12 }}>
              <TouchableOpacity 
                onPress={handleDelete} 
                style={{ backgroundColor: '#ef233c', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 10, borderWidth: 2, borderColor: '#d90429' }}
              >
                <Text style={{ color: '#fff', fontWeight: '900', fontSize: 14 }}>
                  🗑️ {selectedLanguage === 'turkish' ? 'Sil' : 'Delete'}
                </Text>
              </TouchableOpacity>
            </View>
            <Text style={{ color: '#ffffff', fontSize: 12, textAlign: 'center', marginTop: 8, opacity: 0.8 }}>
              {currentIndex + 1} / {savedTalks.length}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0c29',
  },
  header: {
    padding: 25,
    alignItems: 'center',
    backgroundColor: '#1a1440',
    borderBottomWidth: 3,
    borderBottomColor: '#00d4ff',
    shadowColor: '#00d4ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#00d4ff',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 212, 255, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: '500',
    opacity: 0.8,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 25,
    paddingBottom: 50,
  },
  button: {
    backgroundColor: '#00d4ff',
    paddingVertical: 18,
    paddingHorizontal: 40,
    borderRadius: 30,
    alignItems: 'center',
    marginVertical: 25,
    shadowColor: '#00d4ff',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 15,
    borderWidth: 2,
    borderColor: '#00d4ff',
    transform: [{ scale: 1 }],
  },
  buttonDisabled: {
    backgroundColor: '#2d2142',
    borderColor: '#7b2cbf',
    shadowOpacity: 0.2,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#0f0c29',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  progressContainer: {
    marginVertical: 20,
    padding: 20,
    backgroundColor: '#1e1b3d',
    borderRadius: 15,
    borderLeftWidth: 5,
    borderLeftColor: '#00d4ff',
    borderWidth: 1,
    borderColor: '#7b2cbf',
    shadowColor: '#00d4ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  progressText: {
    fontSize: 16,
    color: '#00d4ff',
    marginBottom: 12,
    textAlign: 'center',
    fontWeight: '700',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#2d2142',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#00d4ff',
    width: '100%',
    borderRadius: 4,
  },
  errorContainer: {
    marginVertical: 20,
    padding: 20,
    backgroundColor: '#2d1a1a',
    borderRadius: 15,
    borderLeftWidth: 5,
    borderLeftColor: '#ef233c',
    borderWidth: 1,
    borderColor: '#ef233c',
    shadowColor: '#ef233c',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  errorText: {
    fontSize: 16,
    color: '#ef233c',
    marginBottom: 12,
    fontWeight: '700',
  },
  retryButton: {
    backgroundColor: '#ef233c',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  languageSelection: {
    marginVertical: 25,
    backgroundColor: '#1e1b3d',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#7b2cbf',
    shadowColor: '#7b2cbf',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  languageTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#00d4ff',
    marginBottom: 15,
    textAlign: 'center',
  },
  languageGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  languageOption: {
    backgroundColor: '#2d2142',
    paddingVertical: 20,
    paddingHorizontal: 25,
    borderRadius: 30,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#7b2cbf',
    minWidth: '45%',
    shadowColor: '#7b2cbf',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  languageOptionSelected: {
    backgroundColor: '#00d4ff',
    borderColor: '#00d4ff',
    shadowColor: '#00d4ff',
    shadowOpacity: 0.6,
    transform: [{ scale: 1.05 }],
  },
  languageFlag: {
    fontSize: 32,
    marginBottom: 8,
  },
  languageName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
    opacity: 0.9,
  },
  languageNameSelected: {
    color: '#0f0c29',
    fontWeight: '900',
    opacity: 1,
  },
});
