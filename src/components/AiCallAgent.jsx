import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { NeelkanthLogo } from './BrandMarks.jsx';
import { STORE_CONFIG } from '../data/storeConfig.js';
import { INITIAL_GREETING, QUICK_PROMPTS, getMeeraResponse } from '../data/meeraBrain.js';

const formatINR = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const formatTimer = (sec) => {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
};

export function AiCallAgent({ open, onClose, onSelectProduct }) {
  const [messages, setMessages] = useState([INITIAL_GREETING]);
  const [orderState, setOrderState] = useState(null);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [muted, setMuted] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [speechSupported, setSpeechSupported] = useState(true);

  const recognitionRef = useRef(null);
  const scrollEndRef = useRef(null);

  const stopVoiceOutput = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const speakText = (text) => {
    if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    stopVoiceOutput();
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang === 'hi-IN') ||
      voices.find((v) => v.lang === 'en-IN') ||
      voices.find((v) => v.lang.startsWith('hi')) ||
      voices[0];
    if (preferred) utter.voice = preferred;
    utter.lang = preferred ? preferred.lang : 'hi-IN';
    utter.rate = 0.98;
    utter.pitch = 1.04;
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

    setCallSeconds(0);
    setMessages([INITIAL_GREETING]);
    setOrderState(null);
    const timer = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    const speakTimer = setTimeout(() => speakText(INITIAL_GREETING.text), 420);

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
      // Silent fail in demo mode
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
      cards: result.cards || [],
      completedOrder: result.completedOrder || null,
      callbackBooking: result.callbackBooking || false,
    };

    setMessages((prev) => [...prev, userMsg, meeraMsg]);
    setOrderState(result.nextOrderState || null);
    setInput('');
    speakText(result.reply);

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

  return (
    <div className="backdrop" onClick={(e) => e.target === e.currentTarget && handleEndCall()}>
      <div className="call-modal" role="dialog" aria-modal="true" aria-label="AI Calling Agent Meera">
        {/* Call Header */}
        <div className="call-head">
          <div className="call-brand">
            <div className={`call-avatar ${speaking || listening ? 'active' : ''}`}>
              <NeelkanthLogo size={48} variant="light" />
            </div>
            <div>
              <div className="call-name">Meera • AI Assistant</div>
              <div className="call-status">
                <span className={`call-dot ${listening ? 'listening' : speaking ? 'speaking' : ''}`} />
                {listening
                  ? 'Listening to you...'
                  : speaking
                  ? 'Speaking...'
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
