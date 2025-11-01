import React from 'react';
import {
  View,
  TextInput as RNTextInput,
  Text,
  StyleSheet,
} from 'react-native';

const TextInput = ({ value, onChangeText, placeholder, multiline = true, language = 'english' }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {language === 'turkish' ? 'Metninizi Girin:' : 'Enter Your Text:'}
      </Text>
      <RNTextInput
        style={[styles.input, multiline && styles.multilineInput]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#999"
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        maxLength={500}
        returnKeyType="done"
        blurOnSubmit={true}
      />
      <Text style={styles.characterCount}>
        {language === 'turkish' 
          ? `${value.length}/500 karakter` 
          : `${value.length}/500 characters`
        }
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 25,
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
  label: {
    fontSize: 18,
    fontWeight: '800',
    color: '#00d4ff',
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 2,
    borderColor: '#7b2cbf',
    borderRadius: 15,
    padding: 18,
    fontSize: 16,
    backgroundColor: '#2d2142',
    color: '#FFFFFF',
    shadowColor: '#7b2cbf',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    fontWeight: '500',
  },
  multilineInput: {
    height: 140,
    textAlignVertical: 'top',
  },
  characterCount: {
    fontSize: 13,
    color: '#ffffff',
    textAlign: 'right',
    marginTop: 8,
    fontWeight: '600',
    opacity: 0.7,
  },
});

export default TextInput;
