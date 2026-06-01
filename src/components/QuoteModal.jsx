import { useState, useRef } from 'react';
import html2canvas from 'html2canvas';

const QUOTES = [
  { text: "The most beautiful things in the world cannot be seen or touched — they must be felt with the heart.", author: "Helen Keller" },
  { text: "One day you will look back and see that all along, you were blooming.", author: "Morgan Harper Nichols" },
  { text: "Be gentle with yourself. You are a child of the universe, no less than the trees and the stars.", author: "Max Ehrmann" },
  { text: "Not all those who wander are lost.", author: "J.R.R. Tolkien" },
  { text: "You are enough. A thousand times enough.", author: "Atticus" },
  { text: "The world is full of magic things, patiently waiting for our senses to grow sharper.", author: "W.B. Yeats" },
  { text: "Do small things with great love.", author: "Mother Teresa" },
  { text: "Even the darkest night will end and the sun will rise.", author: "Victor Hugo" },
  { text: "What if I fall? Oh, but my darling, what if you fly?", author: "Erin Hanson" },
  { text: "Almost everything will work again if you unplug it for a few minutes — including you.", author: "Anne Lamott" },
  { text: "In a world where you can be anything, be kind.", author: "Unknown" },
  { text: "She remembered who she was and the game changed.", author: "Lalah Delia" },
  { text: "Bloom where you are planted.", author: "Saint Francis de Sales" },
  { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
  { text: "Let yourself be silently drawn by the strange pull of what you really love.", author: "Rumi" },
  { text: "Every day may not be good, but there is something good in every day.", author: "Alice Morse Earle" },
  { text: "Perhaps the butterfly is proof that you can go through a great deal of darkness yet become something beautiful.", author: "Unknown" },
  { text: "You were given this life because you are strong enough to live it.", author: "Unknown" },
  { text: "Collect beautiful moments.", author: "Unknown" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "You are made of stardust and wishes and things that cannot be tamed.", author: "Nicole Lyons" },
  { text: "Be the energy you want to attract.", author: "Unknown" },
  { text: "Stay close to anything that makes you glad you are alive.", author: "Hafez" },
  { text: "You are braver than you believe, stronger than you seem, and smarter than you think.", author: "A.A. Milne" },
  { text: "The sun is a daily reminder that we too can rise again from the darkness.", author: "S. Ajna" },
  { text: "Everything you need is already inside you.", author: "Unknown" },
  { text: "Be yourself; everyone else is already taken.", author: "Oscar Wilde" },
  { text: "She is clothed in strength and dignity, and she laughs without fear of the future.", author: "Proverbs 31:25" },
  { text: "I am not afraid of storms, for I am learning how to sail my ship.", author: "Louisa May Alcott" },
  { text: "Hope is the thing with feathers that perches in the soul.", author: "Emily Dickinson" },
  { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
  { text: "And still, I rise.", author: "Maya Angelou" },
  { text: "We are all of us stars, and we deserve to twinkle.", author: "Marilyn Monroe" },
  { text: "Carry what you can. Put down what you must. Rest when you need to. Keep going.", author: "Unknown" },
  { text: "Your soul is attracted to people the same way flowers are attracted to the sun.", author: "Unknown" },
  { text: "She was a girl who knew how to be happy even when she was sad.", author: "Marilyn Monroe" },
  { text: "Darling, you are a work of art. Take your time.", author: "Unknown" },
  { text: "The moon keeps shining even when it is not full.", author: "Unknown" },
  { text: "Go slowly. Breathe and smile.", author: "Thich Nhat Hanh" },
  { text: "There is no force more powerful than a woman determined to rise.", author: "W.E.B. Du Bois" },
];

const PETS = [
  { emoji: '🐶', rotation: -12, bg: '#fff9e0', border: '#f5d67a' },
  { emoji: '🐱', rotation: 8,  bg: '#f0fff4', border: '#8ff6d0' },
  { emoji: '🐾', rotation: -5, bg: '#f9f0ff', border: '#d2bcfb' },
  { emoji: '🐕', rotation: 15, bg: '#fff0f5', border: '#ffb3ba' },
  { emoji: '🐈', rotation: -10, bg: '#f0f5ff', border: '#b3c9ff' },
  { emoji: '🐩', rotation: 6,  bg: '#fff5f0', border: '#ffcbb3' },
  { emoji: '😺', rotation: -8, bg: '#f0fff5', border: '#6ddaae' },
  { emoji: '🦮', rotation: 12, bg: '#fffff0', border: '#e0dc7a' },
  { emoji: '😸', rotation: -6, bg: '#fff0fa', border: '#f5b3e0' },
  { emoji: '🐕‍🦺', rotation: 9, bg: '#f5f0ff', border: '#c9b3ff' },
  { emoji: '🐱', rotation: -14, bg: '#fffbe6', border: '#f5d67a' },
  { emoji: '🐶', rotation: 11, bg: '#f0f9ff', border: '#93c5fd' },
];

const THEMES = [
  { bg: '#fffef0', lines: 'rgba(0,0,0,0.07)', margin: '#ffb3ba', ring: '#f5b3e0', accent: '#9b8abf' },
  { bg: '#f4fff8', lines: 'rgba(0,0,0,0.07)', margin: '#8ff6c8', ring: '#6ddaae', accent: '#006c52' },
  { bg: '#fff5f2', lines: 'rgba(0,0,0,0.07)', margin: '#ffcbb3', ring: '#edbca6', accent: '#7b5644' },
  { bg: '#f6f2ff', lines: 'rgba(0,0,0,0.07)', margin: '#c9b3ff', ring: '#b19cd9', accent: '#67558c' },
  { bg: '#fff8f0', lines: 'rgba(0,0,0,0.07)', margin: '#ffd9a0', ring: '#f5c87a', accent: '#a06820' },
];

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

export default function QuoteModal() {
  const [open, setOpen] = useState(false);
  const [slide, setSlide] = useState(null);
  const [saving, setSaving] = useState(false);
  const cardRef = useRef();

  function roll() {
    setSlide({ quote: pick(QUOTES), pet1: pick(PETS), pet2: pick(PETS), theme: pick(THEMES) });
  }

  function handleOpen() { roll(); setOpen(true); }

  async function handleSave() {
    if (!cardRef.current) return;
    setSaving(true);
    try {
      await document.fonts.ready;
      const canvas = await html2canvas(cardRef.current, { scale: 3, useCORS: true, logging: false });
      const a = document.createElement('a');
      a.download = 'paperkeep-quote.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button className="quote-btn" onClick={handleOpen}>✨ Daily Quote</button>

      {open && slide && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="quote-modal-wrap">

            {/* ── Exportable notebook card ── */}
            <div
              ref={cardRef}
              className="quote-notebook"
              style={{
                backgroundColor: slide.theme.bg,
                backgroundImage: `repeating-linear-gradient(transparent, transparent 31px, ${slide.theme.lines} 31px, ${slide.theme.lines} 32px)`,
              }}
            >
              {/* Washi tape strip across the very top */}
              <div
                className="quote-washi"
                style={{ background: slide.theme.ring }}
              />

              {/* Spiral spine */}
              <div className="quote-spine" style={{ borderRightColor: slide.theme.margin }}>
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="quote-ring" style={{ borderColor: slide.theme.ring }} />
                ))}
              </div>

              {/* Notebook page area */}
              <div className="quote-page">

                {/* Top scatter doodles */}
                <div className="q-doodles-row">
                  <span className="q-doodle" style={{ color: slide.theme.accent, fontSize: 16, transform: 'rotate(-20deg)' }}>✦</span>
                  <span className="q-doodle" style={{ color: slide.theme.accent, fontSize: 12, transform: 'rotate(10deg)' }}>✿</span>
                  <span className="q-doodle" style={{ color: slide.theme.accent, fontSize: 18, transform: 'rotate(-5deg)' }}>★</span>
                  <span className="q-doodle" style={{ color: slide.theme.accent, fontSize: 11, transform: 'rotate(15deg)' }}>◎</span>
                </div>

                {/* Pet sticker — top right */}
                <div
                  className="q-sticker"
                  style={{
                    top: 44, right: 14,
                    transform: `rotate(${slide.pet1.rotation}deg)`,
                    background: slide.pet1.bg,
                    borderColor: slide.pet1.border,
                  }}
                >
                  {slide.pet1.emoji}
                </div>

                {/* Quote body */}
                <div className="q-body">
                  <span className="q-mark" style={{ color: slide.theme.accent }}>"</span>
                  <p className="q-text">{slide.quote.text}</p>
                  <span className="q-mark q-mark-r" style={{ color: slide.theme.accent }}>"</span>
                  <p className="q-author" style={{ color: slide.theme.accent }}>— {slide.quote.author}</p>
                </div>

                {/* Pet sticker — bottom left */}
                <div
                  className="q-sticker"
                  style={{
                    bottom: 54, left: 14,
                    transform: `rotate(${slide.pet2.rotation}deg)`,
                    background: slide.pet2.bg,
                    borderColor: slide.pet2.border,
                  }}
                >
                  {slide.pet2.emoji}
                </div>

                {/* Bottom scatter doodles */}
                <div className="q-doodles-row q-doodles-right">
                  <span className="q-doodle" style={{ color: slide.theme.accent, fontSize: 14 }}>♡</span>
                  <span className="q-doodle" style={{ color: slide.theme.accent, fontSize: 10 }}>◇</span>
                  <span className="q-doodle" style={{ color: slide.theme.accent, fontSize: 18 }}>✧</span>
                  <span className="q-doodle" style={{ color: slide.theme.accent, fontSize: 12 }}>❋</span>
                </div>

                {/* PaperKeep watermark */}
                <div className="q-watermark" style={{ color: slide.theme.accent }}>
                  ✦ PaperKeep ✦
                </div>
              </div>
            </div>

            {/* Action buttons — not captured in PNG */}
            <div className="quote-actions">
              <button className="btn-secondary" onClick={roll}>✨ New Quote</button>
              <button className="btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : '⬇ Save as PNG'}
              </button>
              <button className="btn-ghost" onClick={() => setOpen(false)}>✕ Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
