import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  Image,
} from 'react-native';
import { Video } from 'expo-av';

const { width } = Dimensions.get('window');

const Avatar = ({ videoUrl, onPlayPause, isPlaying, videoRef, onVideoEnd, selectedLanguage }) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const idleImageUrl = 'https://d-id-public-bucket.s3.amazonaws.com/alice.jpg';

  useEffect(() => {
    // Start pulsing animation when in idle mode
    if (!videoUrl) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [videoUrl, pulseAnim]);

  const handleRestart = async () => {
    if (videoRef.current) {
      await videoRef.current.setPositionAsync(0);
      await videoRef.current.playAsync();
    }
  };

  // Idle/Waiting state - show looping avatar image with pulsing animation
  if (!videoUrl) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>
          {selectedLanguage === 'turkish' ? 'Avatarınız Hazır' : 'Your Avatar'}
        </Text>
        
        <View style={styles.videoContainer}>
          <Animated.View
            style={[
              styles.idleContainer,
              {
                transform: [{ scale: pulseAnim }],
              },
            ]}
          >
            <Image
              source={{ uri: idleImageUrl }}
              style={styles.idleImage}
              resizeMode="cover"
            />
          </Animated.View>
        </View>
        
        <Text style={styles.instruction}>
          {selectedLanguage === 'turkish' 
            ? '👤 Konuşmak için metin girin veya kayıt yapın' 
            : '👤 Enter text or record to make me speak'}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Avatar</Text>
      
      <View style={styles.videoContainer}>
        <Video
          ref={videoRef}
          source={{ uri: videoUrl }}
          style={styles.video}
          useNativeControls={false}
          resizeMode="contain"
          shouldPlay={false}
          isLooping={false}
          onPlaybackStatusUpdate={(status) => {
            if (status.didJustFinish && onVideoEnd) {
              onVideoEnd();
            }
          }}
        />
        
        <TouchableOpacity
          style={styles.playButton}
          onPress={onPlayPause}
        >
          <Text style={styles.playButtonText}>
            {isPlaying ? '⏸️' : '▶️'}
          </Text>
        </TouchableOpacity>
        
        {/* Restart Button */}
        <TouchableOpacity
          style={styles.restartButton}
          onPress={handleRestart}
        >
          <Text style={styles.restartButtonText}>🔄</Text>
        </TouchableOpacity>
      </View>
      
      <Text style={styles.instruction}>
        ▶️ | 🔄
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 25,
    alignItems: 'center',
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
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: '#00d4ff',
    marginBottom: 18,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 212, 255, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    letterSpacing: 0.5,
  },
  videoContainer: {
    position: 'relative',
    width: width - 80,
    height: (width - 80) * 0.75,
    backgroundColor: '#0f0c29',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#00d4ff',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.6,
    shadowRadius: 15,
    elevation: 15,
    borderWidth: 3,
    borderColor: '#00d4ff',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  idleContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  idleImage: {
    width: '100%',
    height: '100%',
  },
  playButton: {
    position: 'absolute',
    bottom: 15,
    left: 15,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#00d4ff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#0f0c29',
    shadowColor: '#00d4ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.7,
    shadowRadius: 10,
    elevation: 10,
  },
  playButtonText: {
    fontSize: 24,
    color: '#0f0c29',
    fontWeight: '900',
  },
  restartButton: {
    position: 'absolute',
    bottom: 15,
    right: 15,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(123, 44, 191, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
    shadowColor: '#7b2cbf',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  restartButtonText: {
    fontSize: 20,
    color: '#ffffff',
    fontWeight: '900',
  },
  instruction: {
    fontSize: 15,
    color: '#ffffff',
    textAlign: 'center',
    marginTop: 15,
    fontWeight: '600',
    opacity: 0.8,
  },
});

export default Avatar;
