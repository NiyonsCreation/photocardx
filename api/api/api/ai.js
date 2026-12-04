// ফ্রি Google Gemini API দিয়ে চ্যাট + সোশ্যাল পোস্ট। কী থাকে Vercel Environment Variable-এ।
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const k = process.env.GEMINI_API_KEY;
  if (!k) return res.status(500).json({ error: 'GEMINI_API_KEY সেট করা নেই' });
  const { messages = [], system = '' } = req.body || {};
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${k}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system || 'তুমি PhotocardX-এর বাংলা AI সহকারী। ফটোকার্ড, ক্যাপশন, হ্যাশট্যাগ ও সোশ্যাল মিডিয়া নিয়ে সংক্ষেপে বাংলায় উত্তর দাও।' }] },
        contents: messages.slice(-12).map(x => ({ role: x.role === 'user' ? 'user' : 'model', parts: [{ text: String(x.text).slice(0, 4000) }] }))
      })
    });
    const d = await r.json();
    const text = (d.candidates?.[0]?.content?.parts || []).map(p => p.text).join('');
    res.status(r.ok ? 200 : 502).json({ text, error: r.ok ? undefined : d.error?.message });
  } catch (e) { res.status(502).json({ error: 'ai failed' }); }
};
