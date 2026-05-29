import { supabase } from './supabase';

async function authHeader() {
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token;
  if (!token) throw new Error('Not signed in');
  return `Bearer ${token}`;
}

export async function callClaude(messages, system) {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: await authHeader(),
    },
    body: JSON.stringify({ messages, system }),
  });
  if (!res.ok) throw new Error(`AI request failed: ${res.status}`);
  const data = await res.json();
  return (data.content || [])
    .filter((c) => c.type === 'text')
    .map((c) => c.text)
    .join('\n');
}

export async function suggestCategory(text) {
  const out = await callClaude([{
    role: 'user',
    content: `Classify into exactly one of: hobby, work-ideas, work-tasks, lifestyle, misc. Reply ONLY the id.\n\nNote: ${text}`,
  }]);
  const id = out.trim().toLowerCase();
  return ['hobby', 'work-ideas', 'work-tasks', 'lifestyle', 'misc'].includes(id) ? id : 'misc';
}

export async function transcribeImage(base64, mediaType) {
  return callClaude([{
    role: 'user',
    content: [
      { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
      { type: 'text', text: 'Transcribe all text from this image exactly as written. If it is a photo of handwritten notes, reproduce them faithfully. Return only the transcribed text.' },
    ],
  }]);
}

export async function imageToDocument(base64, mediaType) {
  const raw = await callClaude([{
    role: 'user',
    content: [
      { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
      { type: 'text', text: 'Analyze this image and return JSON only (no markdown fences). Choose one shape:\n- Table: {"type":"table","title":"...","headers":["col1"],"rows":[["val1"]]}\n- Chart: {"type":"chart","title":"...","data":[{"label":"...","value":0}]}\n- Report: {"type":"text","title":"...","body":"..."}\nReturn only valid JSON.' },
    ],
  }]);
  const cleaned = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
}

export async function textToChecklist(prompt) {
  const raw = await callClaude([{
    role: 'user',
    content: `Create a checklist from: "${prompt}"\nReturn JSON only: {"title":"...","items":[{"text":"...","done":false}]}`,
  }]);
  const cleaned = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
}
