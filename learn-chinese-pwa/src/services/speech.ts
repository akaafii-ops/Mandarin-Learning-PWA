export function speakMandarin(text: string, rate = 0.82) {
  if (!('speechSynthesis' in window)) throw new Error('Speech playback is not supported by this browser.')
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'zh-CN'
  utterance.rate = rate
  const voices = window.speechSynthesis.getVoices()
  const voice = voices.find(v => v.lang.toLowerCase() === 'zh-cn') || voices.find(v => v.lang.toLowerCase().startsWith('zh'))
  if (voice) utterance.voice = voice
  window.speechSynthesis.speak(utterance)
}

export function recognizeMandarin(): Promise<string> {
  return new Promise((resolve, reject) => {
    const SpeechRecognitionCtor = (window as Window & { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }).SpeechRecognition
      || (window as Window & { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition
    if (!SpeechRecognitionCtor) return reject(new Error('Speech recognition is not available in this browser. Try Chrome on Android or use the listening practice.'))
    const recognition = new SpeechRecognitionCtor()
    recognition.lang = 'zh-CN'
    recognition.interimResults = false
    recognition.maxAlternatives = 3
    recognition.onresult = (event: any) => resolve(event.results?.[0]?.[0]?.transcript || '')
    recognition.onerror = (event: any) => reject(new Error(event.error || 'Speech recognition failed.'))
    recognition.onend = () => undefined
    recognition.start()
  })
}
