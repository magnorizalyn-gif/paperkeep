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
  { text: "She believed she could, so she did.", author: "R.S. Grey" },
  { text: "Stars can't shine without darkness.", author: "D.H. Sidebottom" },
  { text: "Life is the art of drawing without an eraser.", author: "John W. Gardner" },
  { text: "Every moment is a fresh beginning.", author: "T.S. Eliot" },
];

/* ── DOODLE sticker set: flat colour, thick outline, round faces ── */
const DOODLE = [
  `<ellipse cx="32" cy="35" rx="30" ry="26" fill="#7a8888" stroke="#1a1a1a" stroke-width="2.5" stroke-linejoin="round"/>
   <path d="M9,18 L14,2 L24,20 Z" fill="#7a8888" stroke="#1a1a1a" stroke-width="2.5" stroke-linejoin="round"/>
   <path d="M40,20 L50,2 L56,18 Z" fill="#7a8888" stroke="#1a1a1a" stroke-width="2.5" stroke-linejoin="round"/>
   <path d="M11,17 L14,5 L22,19 Z" fill="#e07878" opacity="0.7"/>
   <path d="M42,19 L50,5 L54,17 Z" fill="#e07878" opacity="0.7"/>
   <ellipse cx="22" cy="32" rx="5" ry="4.5" fill="#1a1a1a"/>
   <ellipse cx="42" cy="32" rx="5" ry="4.5" fill="#1a1a1a"/>
   <circle cx="23.5" cy="30.5" r="1.5" fill="white"/>
   <circle cx="43.5" cy="30.5" r="1.5" fill="white"/>
   <path d="M29,38 L32,42 L35,38" fill="#444"/>
   <path d="M27,43 Q29.5,46.5 32,43.5 Q34.5,46.5 37,43" stroke="#1a1a1a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
   <line x1="2" y1="35" x2="20" y2="37" stroke="#1a1a1a" stroke-width="1.2"/>
   <line x1="2" y1="39" x2="20" y2="39" stroke="#1a1a1a" stroke-width="1.2"/>
   <line x1="44" y1="37" x2="62" y2="35" stroke="#1a1a1a" stroke-width="1.2"/>
   <line x1="44" y1="39" x2="62" y2="39" stroke="#1a1a1a" stroke-width="1.2"/>`,

  `<ellipse cx="32" cy="34" rx="30" ry="25" fill="#e8a060" stroke="#1a1a1a" stroke-width="2.5" stroke-linejoin="round"/>
   <path d="M5,16 L13,0 L24,18 Z" fill="#e8a060" stroke="#1a1a1a" stroke-width="2.5" stroke-linejoin="round"/>
   <path d="M40,18 L51,0 L59,16 Z" fill="#e8a060" stroke="#1a1a1a" stroke-width="2.5" stroke-linejoin="round"/>
   <path d="M7,15 L13,3 L22,17 Z" fill="#c86840" opacity="0.65"/>
   <path d="M42,17 L51,3 L57,15 Z" fill="#c86840" opacity="0.65"/>
   <path d="M24,16 L26,10" stroke="#a85030" stroke-width="2" stroke-linecap="round"/>
   <path d="M31,14 L31,8" stroke="#a85030" stroke-width="2" stroke-linecap="round"/>
   <path d="M38,16 L36,10" stroke="#a85030" stroke-width="2" stroke-linecap="round"/>
   <ellipse cx="22" cy="30" rx="5" ry="4.5" fill="#1a1a1a"/>
   <ellipse cx="42" cy="30" rx="5" ry="4.5" fill="#1a1a1a"/>
   <circle cx="23.5" cy="28.5" r="1.5" fill="white"/>
   <circle cx="43.5" cy="28.5" r="1.5" fill="white"/>
   <path d="M29,36 L32,40 L35,36" fill="#444"/>
   <path d="M27,41 Q29.5,44.5 32,41.5 Q34.5,44.5 37,41" stroke="#1a1a1a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
   <line x1="2" y1="33" x2="20" y2="35" stroke="#1a1a1a" stroke-width="1.2"/>
   <line x1="2" y1="37" x2="20" y2="37" stroke="#1a1a1a" stroke-width="1.2"/>
   <line x1="44" y1="35" x2="62" y2="33" stroke="#1a1a1a" stroke-width="1.2"/>
   <line x1="44" y1="37" x2="62" y2="37" stroke="#1a1a1a" stroke-width="1.2"/>`,

  `<ellipse cx="44" cy="30" rx="42" ry="21" fill="#c07838" stroke="#1a1a1a" stroke-width="2.5"/>
   <path d="M2,30 Q10,10 44,8 Q78,10 86,30 Z" fill="#2a1808"/>
   <ellipse cx="44" cy="30" rx="42" ry="21" fill="none" stroke="#1a1a1a" stroke-width="2.5"/>
   <path d="M10,22 Q2,30 4,44 Q8,52 16,50 Q22,46 20,36 Q18,28 10,22 Z" fill="#2a1808" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round"/>
   <circle cx="66" cy="27" r="5.5" fill="#1a1a1a"/>
   <circle cx="67.5" cy="25.5" r="1.8" fill="white"/>
   <ellipse cx="82" cy="31" rx="4.5" ry="3" fill="#1a1a1a"/>
   <path d="M75,36 Q82,40 88,36" stroke="#1a1a1a" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,

  `<ellipse cx="32" cy="37" rx="30" ry="30" fill="white" stroke="#1a1a1a" stroke-width="2.5"/>
   <path d="M5,26 Q-4,38 2,54 Q7,63 16,59 Q22,54 20,40 Q18,28 8,22 Z" fill="#1a1a1a" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round"/>
   <path d="M60,22 Q70,32 64,48 Q58,57 50,52 Q44,46 48,34 Q52,22 60,22 Z" fill="white" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round"/>
   <ellipse cx="22" cy="30" rx="12" ry="10" fill="#1a1a1a"/>
   <circle cx="22" cy="30" r="5.5" fill="#1a1a1a"/>
   <circle cx="23.5" cy="28.5" r="1.8" fill="white"/>
   <circle cx="43" cy="30" r="5.5" fill="#1a1a1a"/>
   <circle cx="44.5" cy="28.5" r="1.8" fill="white"/>
   <ellipse cx="32" cy="44" rx="5" ry="3.5" fill="#1a1a1a"/>
   <path d="M27,49 Q32,54 37,49" stroke="#1a1a1a" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
];

/* ── HALFTONE sticker set: grayscale, sketch-photo style ── */
const HALFTONE = [
  `<path d="M5,36 Q6,18 16,10 Q26,3 38,4 Q52,3 61,12 Q70,22 70,38 Q69,55 58,63 Q50,68 38,68 Q26,68 16,62 Q5,52 5,36Z" fill="white"/>
   <path d="M12,42 Q13,24 22,15 Q30,8 38,9 Q48,8 56,16 Q63,26 63,42 Q62,56 52,63 Q44,67 38,67 Q30,67 21,62 Q12,54 12,42Z" fill="#c8c8c8"/>
   <path d="M22,20 Q30,14 38,14 Q46,14 54,20 Q50,22 38,22 Q26,22 22,20Z" fill="#888"/>
   <path d="M14,18 L20,4 L30,16 Z" fill="#b0b0b0"/>
   <path d="M16,17 L20,7 L28,16 Z" fill="#777"/>
   <path d="M46,16 L56,4 L61,18 Z" fill="#b0b0b0"/>
   <path d="M48,16 L56,7 L59,17 Z" fill="#777"/>
   <ellipse cx="26" cy="36" rx="8" ry="7" fill="#ddd"/>
   <ellipse cx="50" cy="36" rx="8" ry="7" fill="#ddd"/>
   <ellipse cx="26" cy="36" rx="6" ry="5.5" fill="#666"/>
   <ellipse cx="50" cy="36" rx="6" ry="5.5" fill="#666"/>
   <ellipse cx="26" cy="36" rx="2.5" ry="4.5" fill="#111"/>
   <ellipse cx="50" cy="36" rx="2.5" ry="4.5" fill="#111"/>
   <circle cx="24" cy="34" r="1.5" fill="white"/>
   <circle cx="48" cy="34" r="1.5" fill="white"/>
   <path d="M33,46 L38,50 L43,46 L38,44 Z" fill="#888"/>
   <path d="M35,51 Q38,54 41,51" stroke="#666" stroke-width="1.5" fill="none" stroke-linecap="round"/>
   <line x1="5" y1="46" x2="24" y2="48" stroke="#888" stroke-width="1"/>
   <line x1="5" y1="50" x2="24" y2="50" stroke="#888" stroke-width="1"/>
   <line x1="52" y1="48" x2="71" y2="46" stroke="#888" stroke-width="1"/>
   <line x1="52" y1="50" x2="71" y2="50" stroke="#888" stroke-width="1"/>
   <text x="60" y="16" font-family="Caveat,cursive" font-size="14" fill="#222" transform="rotate(12,60,16)" font-weight="700">lol</text>`,

  `<ellipse cx="37" cy="38" rx="36" ry="35" fill="white"/>
   <ellipse cx="37" cy="38" rx="30" ry="28" fill="#c0c0c0"/>
   <path d="M10,18 L17,3 L28,17 Z" fill="#b0b0b0"/>
   <path d="M12,17 L17,6 L26,17 Z" fill="#666"/>
   <path d="M46,17 L57,3 L64,18 Z" fill="#b0b0b0"/>
   <path d="M48,17 L57,6 L62,17 Z" fill="#666"/>
   <path d="M19,30 Q25,23 31,30" stroke="#222" stroke-width="2.5" fill="none" stroke-linecap="round"/>
   <path d="M43,30 Q49,23 55,30" stroke="#222" stroke-width="2.5" fill="none" stroke-linecap="round"/>
   <circle cx="20" cy="40" r="8" fill="#bbb" opacity="0.4"/>
   <circle cx="54" cy="40" r="8" fill="#bbb" opacity="0.4"/>
   <path d="M23,43 Q37,56 51,43" fill="#555"/>
   <rect x="28" y="43" width="8" height="7" rx="1.5" fill="white"/>
   <rect x="37" y="43" width="8" height="7" rx="1.5" fill="white"/>
   <ellipse cx="37" cy="53" rx="7" ry="4" fill="#aaa"/>
   <line x1="5" y1="44" x2="22" y2="46" stroke="#888" stroke-width="1"/>
   <line x1="5" y1="48" x2="22" y2="48" stroke="#888" stroke-width="1"/>
   <line x1="52" y1="46" x2="69" y2="44" stroke="#888" stroke-width="1"/>
   <line x1="52" y1="48" x2="69" y2="48" stroke="#888" stroke-width="1"/>`,

  `<ellipse cx="38" cy="40" rx="37" ry="36" fill="white"/>
   <ellipse cx="38" cy="42" rx="28" ry="26" fill="#b8b8b8"/>
   <path d="M10,28 Q1,40 4,58 Q8,68 18,64 Q24,58 22,44 Q20,30 10,28 Z" fill="#888"/>
   <path d="M66,28 Q75,40 72,58 Q68,68 58,64 Q52,58 54,44 Q56,30 66,28 Z" fill="#888"/>
   <circle cx="28" cy="36" r="7" fill="#e0e0e0"/>
   <circle cx="48" cy="36" r="7" fill="#e0e0e0"/>
   <circle cx="28" cy="36" r="5" fill="#555"/>
   <circle cx="48" cy="36" r="5" fill="#555"/>
   <circle cx="28" cy="36" r="2.5" fill="#111"/>
   <circle cx="48" cy="36" r="2.5" fill="#111"/>
   <circle cx="26.5" cy="34.5" r="1.5" fill="white"/>
   <circle cx="46.5" cy="34.5" r="1.5" fill="white"/>
   <ellipse cx="38" cy="52" rx="7" ry="5" fill="#333"/>
   <path d="M30,59 Q38,65 46,59" stroke="#555" stroke-width="2" fill="none" stroke-linecap="round"/>
   <text x="58" y="18" font-family="Georgia,serif" font-size="16" fill="#666">♥</text>`,

  `<ellipse cx="38" cy="38" rx="37" ry="35" fill="white"/>
   <ellipse cx="38" cy="38" rx="28" ry="27" fill="#b0b0b0"/>
   <path d="M10,24 Q0,38 4,56 Q8,64 18,60 Q24,53 22,40 Q20,26 10,24 Z" fill="#888"/>
   <path d="M62,27 Q70,36 66,52 Q62,62 54,57 Q50,50 52,38 Q54,26 62,27 Z" fill="#999"/>
   <circle cx="26" cy="30" r="6.5" fill="#e0e0e0"/>
   <circle cx="50" cy="30" r="6.5" fill="#e0e0e0"/>
   <circle cx="26" cy="30" r="5" fill="#444"/>
   <circle cx="50" cy="30" r="5" fill="#444"/>
   <circle cx="26" cy="30" r="2.5" fill="#111"/>
   <circle cx="50" cy="30" r="2.5" fill="#111"/>
   <circle cx="24.5" cy="28.5" r="1.5" fill="white"/>
   <circle cx="48.5" cy="28.5" r="1.5" fill="white"/>
   <ellipse cx="38" cy="46" rx="6.5" ry="5" fill="#333"/>
   <path d="M26,54 Q38,65 50,54" fill="#444"/>
   <rect x="30" y="54" width="6" height="6" rx="1.5" fill="white"/>
   <rect x="38" y="54" width="6" height="6" rx="1.5" fill="white"/>
   <text x="54" y="70" font-family="Caveat,cursive" font-size="12" fill="#444" transform="rotate(-8,54,70)" font-weight="700">meme</text>`,
];

/* ── KAWAII PETS sticker set: full-body characters with accessories ── */
const KAWAII_PETS = [
  `<path d="M48,62 Q62,51 59,68 Q57,77 49,75" stroke="#8a9898" stroke-width="6" fill="none" stroke-linecap="round"/>
   <path d="M48,62 Q62,51 59,68 Q57,77 49,75" stroke="#1a1a1a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
   <ellipse cx="28" cy="60" rx="20" ry="18" fill="#9aacac" stroke="#1a1a1a" stroke-width="1.8"/>
   <circle cx="28" cy="28" r="22" fill="#aabcbc" stroke="#1a1a1a" stroke-width="1.8"/>
   <path d="M11,14 L15,2 L23,14 Z" fill="#aabcbc" stroke="#1a1a1a" stroke-width="1.8" stroke-linejoin="round"/>
   <path d="M33,14 L41,2 L45,14 Z" fill="#aabcbc" stroke="#1a1a1a" stroke-width="1.8" stroke-linejoin="round"/>
   <path d="M13,14 L15.5,5 L21,14 Z" fill="#e08888" opacity="0.65"/>
   <path d="M35,14 L41,5 L43,14 Z" fill="#e08888" opacity="0.65"/>
   <circle cx="21" cy="26" r="4" fill="#1a1a1a"/>
   <circle cx="35" cy="26" r="4" fill="#1a1a1a"/>
   <circle cx="22" cy="25" r="1.2" fill="white"/>
   <circle cx="36" cy="25" r="1.2" fill="white"/>
   <circle cx="15" cy="32" r="5" fill="#f0a0a0" opacity="0.45"/>
   <circle cx="41" cy="32" r="5" fill="#f0a0a0" opacity="0.45"/>
   <circle cx="28" cy="31" r="2.5" fill="#444"/>
   <path d="M24,35 Q28,38 32,35" stroke="#1a1a1a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
   <path d="M18,50 L28,56 L18,62 Z" fill="#1a1a1a"/>
   <path d="M38,50 L28,56 L38,62 Z" fill="#1a1a1a"/>
   <circle cx="28" cy="56" r="3" fill="#555"/>
   <ellipse cx="18" cy="76" rx="7" ry="5" fill="#9aacac" stroke="#1a1a1a" stroke-width="1.5"/>
   <ellipse cx="38" cy="76" rx="7" ry="5" fill="#9aacac" stroke="#1a1a1a" stroke-width="1.5"/>`,

  `<path d="M50,52 Q64,42 62,57 Q60,66 51,63" stroke="#9a6830" stroke-width="5.5" fill="none" stroke-linecap="round"/>
   <path d="M50,52 Q64,42 62,57 Q60,66 51,63" stroke="#1a1a1a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
   <ellipse cx="28" cy="57" rx="18" ry="16" fill="#b07840" stroke="#1a1a1a" stroke-width="1.8"/>
   <circle cx="28" cy="26" r="22" fill="#c08848" stroke="#1a1a1a" stroke-width="1.8"/>
   <ellipse cx="28" cy="30" rx="14" ry="12" fill="#d8a060" opacity="0.65"/>
   <path d="M6,16 Q0,30 4,46 Q8,55 16,51 Q20,45 18,31 Q16,18 6,16 Z" fill="#8a5828" stroke="#1a1a1a" stroke-width="1.8" stroke-linejoin="round"/>
   <path d="M50,16 Q58,30 54,46 Q50,55 42,51 Q38,45 40,31 Q42,18 50,16 Z" fill="#8a5828" stroke="#1a1a1a" stroke-width="1.8" stroke-linejoin="round"/>
   <circle cx="21" cy="24" r="5.5" fill="#1a1a1a"/>
   <circle cx="35" cy="24" r="5.5" fill="#1a1a1a"/>
   <circle cx="19.5" cy="22.5" r="2" fill="white"/>
   <circle cx="33.5" cy="22.5" r="2" fill="white"/>
   <ellipse cx="28" cy="34" rx="5" ry="3.5" fill="#1a1a1a"/>
   <path d="M23,39 Q28,44 33,39" stroke="#1a1a1a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
   <ellipse cx="28" cy="43" rx="5" ry="3.5" fill="#e88888" stroke="#1a1a1a" stroke-width="1"/>
   <ellipse cx="18" cy="72" rx="7" ry="5" fill="#b07840" stroke="#1a1a1a" stroke-width="1.5"/>
   <ellipse cx="38" cy="72" rx="7" ry="5" fill="#b07840" stroke="#1a1a1a" stroke-width="1.5"/>`,

  `<path d="M10,58 Q8,48 12,42 Q14,36 10,30 Q12,22 18,18 Q24,14 30,16 Q36,14 42,18 Q48,22 50,30 Q52,36 50,44 Q52,50 50,58 Q46,70 38,74 Q30,76 22,74 Q14,70 10,58Z" fill="white" stroke="#1a1a1a" stroke-width="2"/>
   <path d="M10,44 Q6,42 8,38 Q6,34 10,34" fill="white" stroke="#1a1a1a" stroke-width="1.5" stroke-linejoin="round"/>
   <path d="M50,44 Q54,42 52,38 Q54,34 50,34" fill="white" stroke="#1a1a1a" stroke-width="1.5" stroke-linejoin="round"/>
   <circle cx="30" cy="24" r="20" fill="white" stroke="#1a1a1a" stroke-width="2"/>
   <path d="M16,12 L19,3 L24,12 Z" fill="white" stroke="#1a1a1a" stroke-width="1.8" stroke-linejoin="round"/>
   <path d="M36,12 L41,3 L44,12 Z" fill="white" stroke="#1a1a1a" stroke-width="1.8" stroke-linejoin="round"/>
   <path d="M17.5,12 L19,5 L22.5,12 Z" fill="#f0a0a0" opacity="0.6"/>
   <path d="M37.5,12 L41,5 L43,12 Z" fill="#f0a0a0" opacity="0.6"/>
   <circle cx="24" cy="22" r="4" fill="#1a1a1a"/>
   <circle cx="36" cy="22" r="4" fill="#1a1a1a"/>
   <circle cx="25" cy="21" r="1.2" fill="white"/>
   <circle cx="37" cy="21" r="1.2" fill="white"/>
   <circle cx="18" cy="28" r="5" fill="#f0a0a0" opacity="0.45"/>
   <circle cx="42" cy="28" r="5" fill="#f0a0a0" opacity="0.45"/>
   <ellipse cx="30" cy="29" rx="4" ry="3" fill="#222"/>
   <path d="M23,34 Q30,40 37,34" stroke="#1a1a1a" stroke-width="2" fill="none" stroke-linecap="round"/>
   <path d="M16,42 L30,50 L44,42 L40,42 L30,48 L20,42 Z" fill="#70b8d0" stroke="#1a1a1a" stroke-width="1.2"/>
   <circle cx="30" cy="50" r="4" fill="#50a0c0" stroke="#1a1a1a" stroke-width="1"/>
   <path d="M48,58 Q60,53 62,64 Q62,73 54,72 Q50,72 48,68" stroke="white" stroke-width="7" fill="none" stroke-linecap="round"/>
   <path d="M48,58 Q60,53 62,64 Q62,73 54,72 Q50,72 48,68" stroke="#1a1a1a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
   <ellipse cx="18" cy="75" rx="8" ry="5" fill="white" stroke="#1a1a1a" stroke-width="1.5"/>
   <ellipse cx="42" cy="75" rx="8" ry="5" fill="white" stroke="#1a1a1a" stroke-width="1.5"/>`,

  `<path d="M44,60 Q58,50 56,66 Q54,76 44,74" stroke="#111" stroke-width="7" fill="none" stroke-linecap="round"/>
   <ellipse cx="26" cy="58" rx="18" ry="17" fill="#1a1a1a" stroke="#333" stroke-width="1.8"/>
   <circle cx="26" cy="27" r="21" fill="#1a1a1a" stroke="#333" stroke-width="1.8"/>
   <path d="M10,14 L14,1 L22,14 Z" fill="#1a1a1a" stroke="#333" stroke-width="2" stroke-linejoin="round"/>
   <path d="M30,14 L38,1 L42,14 Z" fill="#1a1a1a" stroke="#333" stroke-width="2" stroke-linejoin="round"/>
   <path d="M11.5,14 L14,4 L20.5,14 Z" fill="#e07070" opacity="0.8"/>
   <path d="M31.5,14 L38,4 L40.5,14 Z" fill="#e07070" opacity="0.8"/>
   <ellipse cx="19" cy="26" rx="6.5" ry="6" fill="#c8e040"/>
   <ellipse cx="33" cy="26" rx="6.5" ry="6" fill="#c8e040"/>
   <ellipse cx="19" cy="26" rx="2" ry="5" fill="#1a1a1a"/>
   <ellipse cx="33" cy="26" rx="2" ry="5" fill="#1a1a1a"/>
   <circle cx="17.5" cy="24" r="1.5" fill="white" opacity="0.9"/>
   <circle cx="31.5" cy="24" r="1.5" fill="white" opacity="0.9"/>
   <path d="M23,32 L26,35 L29,32" fill="#555"/>
   <path d="M23,36 Q26,39 29,36" stroke="#555" stroke-width="1.5" fill="none" stroke-linecap="round"/>
   <path d="M16,50 L26,56 L16,62 Z" fill="#d03030"/>
   <path d="M36,50 L26,56 L36,62 Z" fill="#d03030"/>
   <circle cx="26" cy="56" r="3.5" fill="#e04040"/>
   <ellipse cx="16" cy="73" rx="7" ry="5" fill="#1a1a1a" stroke="#333" stroke-width="1.5"/>
   <ellipse cx="36" cy="73" rx="7" ry="5" fill="#1a1a1a" stroke="#333" stroke-width="1.5"/>`,
];

const CHARACTER_THEMES = [
  {
    bg: 'linear-gradient(135deg, #ffd6d6 0%, #ffb3ba 100%)',
    svg: `
      <circle cx="120" cy="100" r="35" fill="#ff6b8a" opacity="0.15"/>
      <circle cx="100" cy="80" r="22" fill="#e8404a"/>
      <circle cx="140" cy="85" r="22" fill="#e8404a"/>
      <circle cx="100" cy="80" r="16" fill="#f06070"/>
      <circle cx="140" cy="85" r="16" fill="#f06070"/>
      <circle cx="95" cy="76" r="2.5" fill="#c02030"/>
      <circle cx="105" cy="76" r="2.5" fill="#c02030"/>
      <path d="M93 82 Q100 87 107 82" stroke="#c02030" stroke-width="1.5" fill="none"/>
      <circle cx="135" cy="81" r="2.5" fill="#c02030"/>
      <circle cx="145" cy="81" r="2.5" fill="#c02030"/>
      <path d="M133 87 Q140 92 147 87" stroke="#c02030" stroke-width="1.5" fill="none"/>
      <path d="M100 58 Q115 40 140 63" stroke="#5a8a50" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="115" cy="42" rx="10" ry="6" fill="#6aaa5a" transform="rotate(-30 115 42)"/>
      <text x="30" y="50" font-size="16" fill="#ffd700" opacity="0.8">✦</text>
      <text x="185" y="60" font-size="12" fill="#ffd700" opacity="0.7">✦</text>
      <text x="20" y="140" font-size="20" opacity="0.6">🌸</text>
      <text x="175" y="130" font-size="16" opacity="0.5">🌺</text>
    `,
  },
  {
    bg: 'linear-gradient(135deg, #b8e8f0 0%, #9dd8e8 100%)',
    svg: `
      <circle cx="120" cy="90" r="50" fill="#d4f0f8" opacity="0.5"/>
      <path d="M50 130 Q100 50 190 90" stroke="#ff9eb5" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.7"/>
      <path d="M50 130 Q100 50 190 90" stroke="#ffd700" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.6"/>
      <polygon points="120,25 127,48 152,48 132,62 139,85 120,71 101,85 108,62 88,48 113,48" fill="#ffd700" opacity="0.95"/>
      <circle cx="113" cy="50" r="3" fill="#8a6a00"/>
      <circle cx="127" cy="50" r="3" fill="#8a6a00"/>
      <path d="M111 58 Q120 64 129 58" stroke="#8a6a00" stroke-width="1.5" fill="none"/>
      <text x="30" y="60" font-size="14" fill="#ffd700" opacity="0.8">✦</text>
      <text x="190" y="50" font-size="10" fill="#ffd700" opacity="0.7">✦</text>
      <text x="15" y="130" font-size="18" opacity="0.5">🌸</text>
      <text x="175" y="145" font-size="14" opacity="0.5">🌺</text>
    `,
  },
  {
    bg: 'linear-gradient(135deg, #c8b8e8 0%, #b0a0d8 100%)',
    svg: `
      <ellipse cx="120" cy="160" rx="130" ry="50" fill="#9ad8f0" opacity="0.3"/>
      <ellipse cx="120" cy="100" rx="70" ry="48" fill="#7ac8e8"/>
      <ellipse cx="120" cy="100" rx="65" ry="43" fill="#88d4f0"/>
      <path d="M80 105 Q120 120 160 105" stroke="white" stroke-width="3" fill="none" opacity="0.5"/>
      <path d="M185 90 L210 70 L210 115 Z" fill="#6ab8d8"/>
      <circle cx="78" cy="88" r="10" fill="white"/>
      <circle cx="78" cy="88" r="6" fill="#2a2a4a"/>
      <circle cx="80" cy="86" r="2" fill="white"/>
      <path d="M72 84 Q78 79 84 84" stroke="#2a2a4a" stroke-width="2" fill="none"/>
      <path d="M62 98 Q75 107 88 98" stroke="#5aaccf" stroke-width="2" fill="none"/>
      <text x="20" y="50" font-size="16" fill="#ffd700" opacity="0.8">★</text>
      <text x="185" y="45" font-size="12" fill="#ffd700" opacity="0.7">★</text>
      <text x="160" y="80" font-size="18" fill="#ff9eb5" opacity="0.8">♥</text>
    `,
  },
];

const PLACEMENTS = {
  kawaii:    [{ x: 2, y: 2, r: -18 }, { x: 292, y: 2, r: 15 }, { x: 2, y: 532, r: -12 }, { x: 288, y: 528, r: 18 }],
  character: [{ x: 2, y: 2, r: -16 }, { x: 292, y: 2, r: 14 }, { x: 2, y: 532, r: -11 }, { x: 288, y: 526, r: 20 }],
  vintage:   [{ x: 5, y: 10, r: -22 }, { x: 288, y: 8, r: 18 }, { x: 2, y: 534, r: -14 }, { x: 282, y: 526, r: 20 }],
};

const KAWAII_EXTRAS = `
  <g transform="translate(65,8)" opacity="0.7">
    <ellipse cx="9" cy="12" rx="7" ry="6" fill="#f0a0c0"/>
    <circle cx="3" cy="5" r="3" fill="#f0a0c0"/>
    <circle cx="9" cy="3" r="3" fill="#f0a0c0"/>
    <circle cx="15" cy="5" r="3" fill="#f0a0c0"/>
  </g>
  <g transform="translate(278,68)" opacity="0.65">
    <ellipse cx="9" cy="12" rx="7" ry="6" fill="#a0d0f0"/>
    <circle cx="3" cy="5" r="3" fill="#a0d0f0"/>
    <circle cx="9" cy="3" r="3" fill="#a0d0f0"/>
    <circle cx="15" cy="5" r="3" fill="#a0d0f0"/>
  </g>
  <text x="70" y="590" font-size="14" fill="#f0a0c0" opacity="0.7" transform="rotate(-10,70,590)">♥</text>
  <text x="290" y="528" font-size="12" fill="#a0d0f0" opacity="0.65" transform="rotate(15,290,528)">♥</text>
  <text x="14" y="512" font-size="12" fill="#f0a0c0" opacity="0.6" transform="rotate(-8,14,512)">♥</text>
`;

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function getStickerOverlay(cardType, stickerStyle) {
  const placements = PLACEMENTS[cardType];
  const stickers = stickerStyle === 'doodle' ? DOODLE : stickerStyle === 'halftone' ? HALFTONE : KAWAII_PETS;
  const extras = stickerStyle === 'kawaii-pets' ? KAWAII_EXTRAS : '';
  const groups = placements.map(({ x, y, r }, i) => {
    const s = stickers[i % stickers.length];
    const cx = x + 35;
    const cy = y + 38;
    return `<g transform="translate(${x},${y}) rotate(${r},${cx - x},${cy - y})" filter="url(#stk-shd)">${s}</g>`;
  }).join('\n');
  return `<svg class="qc-sticker-overlay" viewBox="0 0 360 600" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="stk-shd" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="2" dy="3" stdDeviation="3" flood-color="rgba(0,0,0,0.18)"/>
      </filter>
    </defs>
    ${groups}
    ${extras}
  </svg>`;
}

function renderKawaii(quote, stickerStyle) {
  return `
    <div class="qc-card qc-kawaii">
      <div class="qc-lined-bg"></div>
      <div class="qc-blue-blob qc-blue-blob-tr"></div>
      <div class="qc-blue-blob qc-blue-blob-bl"></div>
      <div class="qc-doodles">
        <svg viewBox="0 0 360 600" xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:100%;height:100%;overflow:visible;">
          <g transform="translate(18,12) rotate(-20,40,40)">
            <rect x="18" y="28" width="38" height="28" rx="6" fill="#d4eef8" stroke="#a8d4ee" stroke-width="1.5"/>
            <rect x="22" y="22" width="30" height="10" rx="4" fill="#b8d4e8" stroke="#a8d4ee" stroke-width="1"/>
            <text x="25" y="42" font-size="10" fill="#ffd700">✦</text>
          </g>
          <g transform="translate(250,15)">
            <circle cx="25" cy="35" r="12" fill="#ffb3c6" opacity="0.8"/>
            <circle cx="25" cy="35" r="5" fill="#ff8fab"/>
            <circle cx="18" cy="70" r="8" fill="#ffcce0" opacity="0.7"/>
            <circle cx="18" cy="70" r="3.5" fill="#ff8fab"/>
            <line x1="25" y1="47" x2="18" y2="62" stroke="#8ac46a" stroke-width="1.5"/>
            <ellipse cx="10" cy="56" rx="8" ry="4" fill="#8ac46a" transform="rotate(-40 10 56)" opacity="0.8"/>
            <ellipse cx="27" cy="57" rx="7" ry="4" fill="#8ac46a" transform="rotate(20 27 57)" opacity="0.8"/>
            <text x="90" y="60" font-size="12" fill="#ff8fab" opacity="0.7">♥</text>
          </g>
          <g transform="translate(0,350)">
            <line x1="25" y1="0" x2="30" y2="-120" stroke="#8ac46a" stroke-width="1.5"/>
            <circle cx="15" cy="-20" r="14" fill="#ff8fab" opacity="0.8"/>
            <circle cx="15" cy="-20" r="6" fill="#ff6b8a"/>
            <circle cx="28" cy="-70" r="10" fill="#ffb3c6" opacity="0.7"/>
            <circle cx="28" cy="-70" r="4" fill="#ff8fab"/>
            <ellipse cx="40" cy="-45" rx="10" ry="5" fill="#8ac46a" transform="rotate(20 40 -45)" opacity="0.8"/>
          </g>
          <g transform="translate(268,490) rotate(15,35,35)">
            <rect x="10" y="20" width="44" height="36" rx="8" fill="#d4eef8" stroke="#a8d4ee" stroke-width="1.5"/>
            <rect x="16" y="12" width="32" height="12" rx="5" fill="#8ac8e0" stroke="#a8d4ee" stroke-width="1"/>
            <text x="14" y="38" font-size="10" fill="#ff6b8a">♥</text>
            <text x="26" y="48" font-size="12" fill="#ff8fab">♥</text>
            <text x="38" y="38" font-size="10" fill="#ff6b8a">♥</text>
          </g>
        </svg>
      </div>
      <div class="qc-content">
        <div class="qc-quote-mark">"</div>
        <p class="qc-quote-text">${quote.text}</p>
        <p class="qc-quote-author">${quote.author}</p>
      </div>
      ${getStickerOverlay('kawaii', stickerStyle)}
    </div>
  `;
}

function renderCharacter(quote, stickerStyle, theme) {
  return `
    <div class="qc-card qc-character">
      <div class="qc-top-art" style="background:${theme.bg}">
        <svg viewBox="0 0 240 200" width="240" height="200" xmlns="http://www.w3.org/2000/svg">
          ${theme.svg}
        </svg>
      </div>
      <div class="qc-bottom-lines">
        <p class="qc-quote-text">${quote.text}</p>
        <p class="qc-quote-author">${quote.author}</p>
      </div>
      ${getStickerOverlay('character', stickerStyle)}
    </div>
  `;
}

function renderVintage(quote, stickerStyle) {
  return `
    <div class="qc-card qc-vintage">
      <div class="qc-handwriting-bg"></div>
      <svg style="position:absolute;inset:0;z-index:4;pointer-events:none;width:100%;height:100%;" viewBox="0 0 360 600" xmlns="http://www.w3.org/2000/svg">
        <g transform="translate(230,-5) rotate(25,50,80)">
          <line x1="50" y1="140" x2="55" y2="30" stroke="#7a6a50" stroke-width="2"/>
          <line x1="50" y1="90" x2="35" y2="70" stroke="#7a6a50" stroke-width="1.2"/>
          <ellipse cx="35" cy="65" rx="12" ry="7" fill="#8aaa60" transform="rotate(-20 35 65)" opacity="0.8"/>
          <ellipse cx="55" cy="35" rx="18" ry="14" fill="#c03040" opacity="0.9"/>
          <ellipse cx="58" cy="28" rx="14" ry="11" fill="#d04050"/>
          <ellipse cx="52" cy="30" rx="11" ry="9" fill="#e05060"/>
          <ellipse cx="55" cy="22" rx="9" ry="7" fill="#c03040" opacity="0.8"/>
        </g>
        <g transform="translate(-10,430)">
          <line x1="40" y1="120" x2="55" y2="30" stroke="#8a7a60" stroke-width="1.5"/>
          <ellipse cx="40" cy="30" rx="16" ry="12" fill="#f0a0a8" opacity="0.9"/>
          <ellipse cx="43" cy="23" rx="12" ry="10" fill="#f8b8c0"/>
          <ellipse cx="37" cy="25" rx="10" ry="8" fill="#ffc8d0"/>
          <ellipse cx="40" cy="18" rx="8" ry="6" fill="#f0a0a8" opacity="0.8"/>
          <line x1="70" y1="100" x2="75" y2="50" stroke="#8a7a60" stroke-width="1.5"/>
          <ellipse cx="75" cy="50" rx="14" ry="11" fill="#f0a0a8" opacity="0.85"/>
        </g>
        <g transform="translate(60,490) rotate(-15,30,20)">
          <ellipse cx="15" cy="20" rx="18" ry="12" fill="#3a3a4a" opacity="0.85" transform="rotate(-20 15 20)"/>
          <ellipse cx="45" cy="20" rx="18" ry="12" fill="#3a3a4a" opacity="0.85" transform="rotate(20 45 20)"/>
          <ellipse cx="30" cy="24" rx="3" ry="12" fill="#2a2a2a"/>
        </g>
        <g transform="translate(18,240)">
          <path d="M25 20 C25 10,10 5,10 18 C10 28,25 38,25 38 C25 38,40 28,40 18 C40 5,25 10,25 20Z" fill="none" stroke="#c8a870" stroke-width="2.5" opacity="0.7"/>
        </g>
        <g transform="translate(265,490)">
          <path d="M30 22 C30 10,12 5,12 20 C12 32,30 44,30 44 C30 44,48 32,48 20 C48 5,30 10,30 22Z" fill="#d02030" opacity="0.85"/>
        </g>
        <path d="M0 0 Q15 5 30 2 Q45 -1 60 3 Q75 7 90 1 Q105 -3 120 2 Q135 6 150 1 Q165 -2 180 3 Q195 7 210 1 Q225 -2 240 4 Q255 8 270 2 Q285 -1 300 3 Q315 7 330 1 Q345 -3 360 2 L360 0 Z" fill="#b8a888" opacity="0.9"/>
        <path d="M0 600 Q18 594 36 598 Q54 602 72 596 Q90 590 108 596 Q126 602 144 596 Q162 590 180 595 Q198 600 216 594 Q234 588 252 595 Q270 602 288 595 Q306 588 324 595 Q342 602 360 596 L360 600 Z" fill="#b8a888" opacity="0.9"/>
      </svg>
      <div class="qc-torn-paper">
        <p class="qc-quote-text">"${quote.text}"</p>
        <p class="qc-quote-author">${quote.author}</p>
      </div>
      ${getStickerOverlay('vintage', stickerStyle)}
    </div>
  `;
}

function getCardHTML(slide) {
  if (slide.style === 'kawaii') return renderKawaii(slide.quote, slide.stickerStyle);
  if (slide.style === 'character') return renderCharacter(slide.quote, slide.stickerStyle, slide.theme);
  return renderVintage(slide.quote, slide.stickerStyle);
}

export default function QuoteModal() {
  const [open, setOpen] = useState(false);
  const [slide, setSlide] = useState(null);
  const [saving, setSaving] = useState(false);
  const cardRef = useRef();

  function roll() {
    setSlide({
      quote: pick(QUOTES),
      style: pick(['kawaii', 'character', 'vintage']),
      stickerStyle: pick(['doodle', 'halftone', 'kawaii-pets']),
      theme: pick(CHARACTER_THEMES),
    });
  }

  function handleOpen() { roll(); setOpen(true); }

  async function handleSave() {
    if (!cardRef.current) return;
    setSaving(true);
    try {
      await document.fonts.ready;
      const canvas = await html2canvas(cardRef.current.firstElementChild, {
        scale: 3,
        useCORS: true,
        logging: false,
        width: 360,
      });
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
            <div
              ref={cardRef}
              className="quote-scene"
              dangerouslySetInnerHTML={{ __html: getCardHTML(slide) }}
            />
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
