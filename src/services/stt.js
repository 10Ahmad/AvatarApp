import { DEEPGRAM_API_KEY } from '../config/apiKeys';

const DG_LISTEN_URL = 'https://api.deepgram.com/v1/listen?model=nova-2-general&smart_format=true';

// language: 'en' or 'tr' hint; Deepgram can auto-detect, but we pass hints via 'language' param optionally
export async function transcribeWithDeepgram(fileUri, languageHint = 'en') {
  // Fetch file and send as binary to Deepgram
  const response = await fetch(fileUri);
  const blob = await response.blob();

  const url = `${DG_LISTEN_URL}${languageHint ? `&language=${encodeURIComponent(languageHint)}` : ''}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Token ${DEEPGRAM_API_KEY}`,
      'Content-Type': blob.type || 'audio/m4a',
    },
    body: blob,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Deepgram error: ${res.status} ${text}`);
  }

  const data = await res.json();
  // Deepgram nova-2 returns channels[0].alternatives[0].transcript
  const transcript = data?.results?.channels?.[0]?.alternatives?.[0]?.transcript || '';
  return transcript;
}







