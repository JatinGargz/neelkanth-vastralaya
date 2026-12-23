import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Mic,
  MicOff,
  PhoneOff,
  Play,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { NeelkanthLogo } from './BrandMarks.jsx';
import { STORE_CONFIG } from '../data/storeConfig.js';
import {
  INITIAL_GREETING,
  QUICK_PROMPTS,
  getMeeraResponse,
  normalizeForSpeech,
} from '../data/meeraBrain.js';

const formatINR = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const formatTimer = (sec) => {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
};

// Known male voice names to strictly avoid so Meera always uses a female voice
const MALE_VOICE_REGEX =
  /\b(male|madhur|ravi|prabhat|hemant|rishi|david|mark|daniel|george|james|richard|guy|andrew|brian|christopher|eric|ryan|thomas|william)\b/i;

// Ranked preference for warm, natural Indian FEMALE voices across Edge, Chrome, Android & iOS
function scoreIndianFemaleVoice(voice) {
  const name = (voice.name || '').toLowerCase();
  const lang = (voice.lang || '').toLowerCase();

  // Strictly reject known male voices
  if (MALE_VOICE_REGEX.test(name)) return -100;

  let score = 0;

  // Top-tier natural Indian female voices
  if (name.includes('swara')) score += 200; // Edge Neural Hindi Female (best!)
  if (name.includes('ananya') || name.includes('kavya')) score += 190;
  if (name.includes('neerja')) score += 180; // Edge Neural Indian English Female (great!)
  if (name.includes('google हिन्दी') || name.includes('google hindi')) score += 175; // Chrome/Android Hindi Female
  if (name.includes('lekha')) score += 165; // macOS/iOS Hindi Female
  if (name.includes('veena')) score += 155; // macOS/iOS Indian English Female
  if (name.includes('heera')) score += 150; // Windows Indian English Female
  if (name.includes('aditi') || name.includes('raveena') || name.includes('kajal') || name.includes('priya')) score += 145;

  // Language preference: Hindi (India) first, then English (India)
  if (lang === 'hi-in' || lang.startsWith('hi-')) score += 100;
  else if (lang === 'en-in') score += 80;
  else if (name.includes('india')) score += 60;

  // Natural/Online/Neural voices sound far more human
  if (name.includes('online') || name.includes('natural') || name.includes('neural')) score += 35;
  if (name.includes('female') || name.includes('woman')) score += 25;

  return score;
}

function getRankedIndianVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const all = window.speechSynthesis.getVoices() || [];
  const scored = all
    .map((v) => ({ voice: v, score: scoreIndianFemaleVoice(v) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) return scored.map((s) => s.voice);

  // Fallback: any non-male voice
  return all.filter((v) => !MALE_VOICE_REGEX.test(v.name || ''));
}

export function AiCallAgent({ open, onClose, onSelectProduct }) {
  const [messages, setMessages] = useState([INITIAL_GREETING]);
  const [orderState, setOrderState] = useState(null);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [muted, setMuted] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [speechSupported, setSpeechSupported] = useState(true);

  const [availableVoices, setAvailableVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');

  const recognitionRef = useRef(null);
  const scrollEndRef = useRef(null);
  const voicesLoadedRef = useRef(false);

  const stopVoiceOutput = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  // Properly load voices asynchronously (crucial on Chrome/Edge/Android!)
  const refreshVoices = () => {
    const ranked = getRankedIndianVoices();
    setAvailableVoices(ranked);
    if (ranked.length > 0) {
      setSelectedVoiceURI((prev) =>
        prev && ranked.some((v) => v.voiceURI === prev) ? prev : ranked[0].voiceURI
      );
      voicesLoadedRef.current = true;
    }
    return ranked;
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    refreshVoices();
    window.speechSynthesis.onvoiceschanged = refreshVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const getActiveVoice = () => {
    const ranked = availableVoices.length > 0 ? availableVoices : refreshVoices();
    return ranked.find((v) => v.voiceURI === selectedVoiceURI) || ranked[0] || null;
  };

  const speakText = (msgOrText, voiceOverride) => {
    if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    stopVoiceOutput();

    const voice = voiceOverride || getActiveVoice();
    const isHindiVoice = voice && (voice.lang || '').toLowerCase().startsWith('hi');

    const rawHindi = typeof msgOrText === 'object' ? msgOrText.voiceText : '';
    const rawHinglish = typeof msgOrText === 'object' ? msgOrText.text || msgOrText.reply : msgOrText;

    // Feed authentic Devanagari Hindi to hi-IN voices for natural desi pronunciation!
    const textToSpeak = isHindiVoice && rawHindi ? rawHindi : normalizeForSpeech(rawHinglish);
    if (!textToSpeak) return;

    const utter = new SpeechSynthesisUtterance(textToSpeak);
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang;
    } else {
      utter.lang = 'hi-IN';
    }
    // Slightly warm, friendly Indian boutique cadence
    utter.rate = isHindiVoice ? 0.96 : 0.95;
    utter.pitch = 1.08; // Gentle, warm female tone

    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utter);
  };

  useEffect(() => {
    if (!open) {
      stopVoiceOutput();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      setListening(false);
      return;
    }

    refreshVoices();
    setCallSeconds(0);
    setMessages([INITIAL_GREETING]);
    setOrderState(null);
    const timer = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    // Slight wait so browsers finish populating hi-IN voices
    const speakTimer = setTimeout(() => {
      speakText(INITIAL_GREETING);
    }, 520);

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSpeechSupported(Boolean(SpeechRec));

    return () => {
      clearInterval(timer);
      clearTimeout(speakTimer);
      stopVoiceOutput();
    };
  }, [open]);

  useEffect(() => {
    if (scrollEndRef.current) {
      scrollEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const sendToWebhook = async (payload) => {
    if (!STORE_CONFIG.orderWebhookUrl) return;
    try {
      await fetch(STORE_CONFIG.orderWebhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // ignore in demo mode
    }
  };

  const handleUserMessage = (rawText) => {
    const clean = (rawText || '').trim();
    if (!clean) return;

    const userMsg = { sender: 'user', text: clean };
    const result = getMeeraResponse(clean, orderState);

    const meeraMsg = {
      sender: 'meera',
      text: result.reply,
      voiceText: result.voiceText,
      cards: result.cards || [],
      completedOrder: result.completedOrder || null,
      callbackBooking: result.callbackBooking || false,
    };

    setMessages((prev) => [...prev, userMsg, meeraMsg]);
    setOrderState(result.nextOrderState || null);
    setInput('');
    speakText(meeraMsg);

    if (result.completedOrder) {
      sendToWebhook(result.completedOrder);
    }
  };

  const toggleMic = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechSupported(false);
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    stopVoiceOutput();
    const rec = new SpeechRec();
    rec.lang = 'hi-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    recognitionRef.current = rec;

    rec.onstart = () => setListening(true);
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) handleUserMessage(transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);

    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const handleEndCall = () => {
    stopVoiceOutput();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setListening(false);
    onClose();
  };

  if (!open) return null;

  const activeVoice = availableVoices.find((v) => v.voiceURI === selectedVoiceURI);

  return (
    <div className="backdrop" onClick={(e) => e.target === e.currentTarget && handleEndCall()}>
      <div className="call-modal" role="dialog" aria-modal="true" aria-label="AI Calling Agent Meera">
        {/* Call Header */}
        <div className="call-head">
          <div className="call-brand">
            <div className={`call-avatar ${speaking || listening ? 'active' : ''}`}>
              <NeelkanthLogo size={46} variant="light" />
            </div>
            <div>
              <div className="call-name">Meera • AI Assistant</div>
              <div className="call-status">
                <span className={`call-dot ${listening ? 'listening' : speaking ? 'speaking' : ''}`} />
                {listening
                  ? 'Sun rahi hoon...'
                  : speaking
                  ? 'Bol rahi hoon...'
                  : `Connected • ${formatTimer(callSeconds)}`}
              </div>
            </div>
          </div>

          <div className="call-head-actions">
            <button
              className="call-icon-btn"
              onClick={() => {
                if (!muted) stopVoiceOutput();
                setMuted((m) => !m);
              }}
              aria-label={muted ? 'Unmute Meera voice' : 'Mute Meera voice'}
              title={muted ? 'Unmute voice' : 'Mute voice'}
            >
              {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            </button>
            <button className="call-icon-btn" onClick={handleEndCall} aria-label="Close call">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Live Voice Wave */}
        <div className={`call-wave ${speaking || listening ? 'live' : ''}`} aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>

        {/* Indian Female Voice Picker Bar */}
        <div className="call-voice-bar">
          <select
            className="call-voice-select"
            value={selectedVoiceURI}
            onChange={(e) => {
              const nextURI = e.target.value;
              setSelectedVoiceURI(nextURI);
              const v = availableVoices.find((item) => item.voiceURI === nextURI);
              if (v) speakText(INITIAL_GREETING, v);
            }}
            aria-label="Choose Indian female voice"
          >
            {availableVoices.length === 0 ? (
              <option value="">Default Hindi/Indian Voice (hi-IN)</option>
            ) : (
              availableVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))
            )}
          </select>
          <button
            type="button"
            className="call-test-btn"
            onClick={() => speakText(INITIAL_GREETING, activeVoice)}
            title="Test Indian female voice"
          >
            <Play size={11} fill="currentColor" /> Test
          </button>
        </div>

        {/* Conversation Transcript */}
        <div className="call-body">
          {messages.map((m, idx) => (
            <div key={idx} className={`call-msg ${m.sender}`}>
              <div className="call-bubble">
                <div className="call-sender">{m.sender === 'meera' ? 'Meera (AI)' : 'You'}</div>
                <p>{m.text}</p>

                {m.cards && m.cards.length > 0 && (
                  <div className="call-product-list">
                    {m.cards.map((p) => (
                      <button
                        key={p.sku}
                        className="call-product-card"
                        onClick={() => {
                          handleEndCall();
                          onSelectProduct(p);
                        }}
                      >
                        <img src={p.image} alt={p.name} />
                        <div>
                          <strong>{p.name}</strong>
                          <span>
                            {formatINR(p.price)} • {p.fabric}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {m.completedOrder && (
                  <div className="call-order-confirm">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#1b6e4a' }}>
                      <CheckCircle2 size={16} /> Order Saved: {m.completedOrder.orderId}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: '#3b4548', margin: '4px 0 8px' }}>
                      {m.completedOrder.itemName} ({m.completedOrder.size}) •{' '}
                      {formatINR(m.completedOrder.total)} • {m.completedOrder.paymentPref}
                    </div>
                    <a
                      href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                        `Namaste ${STORE_CONFIG.brandName}! Confirming my AI Call Order:\nOrder ID: ${m.completedOrder.orderId}\nItem: ${m.completedOrder.itemName} (${m.completedOrder.sku})\nSize: ${m.completedOrder.size}\nName: ${m.completedOrder.customerName}\nPhone: ${m.completedOrder.phone}\nAddress: ${m.completedOrder.address}\nPayment: ${m.completedOrder.paymentPref}\nTotal: ${formatINR(m.completedOrder.total)}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-whatsapp btn-sm btn-full"
                    >
                      <MessageCircle size={15} /> Confirm Order on WhatsApp
                    </a>
                  </div>
                )}

                {m.callbackBooking && (
                  <a
                    href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                      `Namaste ${STORE_CONFIG.brandName}! Meera (AI) se baat hui thi — mujhe 10-minute WhatsApp video call shopping slot book karna hai.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-whatsapp btn-sm btn-full"
                    style={{ marginTop: 8 }}
                  >
                    <MessageCircle size={15} /> Book Video Call on WhatsApp
                  </a>
                )}
              </div>
            </div>
          ))}
          <div ref={scrollEndRef} />
        </div>

        {/* Quick Tap Hinglish Prompts */}
        <div className="call-chips">
          {QUICK_PROMPTS.map((chip) => (
            <button key={chip} className="call-chip" onClick={() => handleUserMessage(chip)}>
              {chip}
            </button>
          ))}
        </div>

        {/* Voice + Text Controls */}
        <form
          className="call-controls"
          onSubmit={(e) => {
            e.preventDefault();
            handleUserMessage(input);
          }}
        >
          <button
            type="button"
            className={`call-mic-btn ${listening ? 'listening' : ''}`}
            onClick={toggleMic}
            title={speechSupported ? 'Speak in Hindi/English' : 'Mic not supported in this browser'}
            aria-label={listening ? 'Stop listening' : 'Speak to Meera'}
          >
            {listening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          <input
            type="text"
            className="input call-input"
            placeholder={listening ? 'Sun rahi hoon... boliye!' : 'Speak or type in Hinglish...'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          <button type="submit" className="call-send-btn" aria-label="Send message">
            <Send size={16} />
          </button>

          <button
            type="button"
            className="call-end-btn"
            onClick={handleEndCall}
            aria-label="End AI Call"
            title="End Call"
          >
            <PhoneOff size={17} />
          </button>
        </form>
      </div>
    </div>
  );
}
