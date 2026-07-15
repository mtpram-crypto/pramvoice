// Memuat variabel lingkungan dari file .env secara otomatis jika ada
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Mengambil API Key dari environment variable (.env di lokal, atau Config Vars di Render)
const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
    console.warn("PERINGATAN: Variabel lingkungan GEMINI_API_KEY tidak ditemukan!");
}

// Mengaktifkan CORS & Parser JSON
app.use(cors());
app.use(express.json());

/**
 * MENYAJIKAN FRONTEND SECARA STATIS
 * Server akan otomatis membaca file index.html yang berada di dalam folder 'public'
 */
app.use(express.static(path.join(__dirname, 'public')));

/**
 * Endpoint Proxy 1: Voice Over Synthesis (Text-to-Speech)
 */
app.post('/api/tts', async (req, res) => {
    if (!API_KEY) {
        return res.status(500).json({ error: "API Key Gemini belum dikonfigurasi di server backend." });
    }

    try {
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${API_KEY}`;
        
        const response = await fetch(geminiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(req.body)
        });

        const data = await response.json();
        
        if (!response.ok) {
            return res.status(response.status).json(data);
        }

        res.json(data);
    } catch (error) {
        console.error("Terjadi error pada proxy TTS:", error);
        res.status(500).json({ error: "Gagal menghubungkan server ke Google Gemini API." });
    }
});

/**
 * Endpoint Proxy 2: Generative Text (AI Writer, Translator, Smart Enhance)
 */
app.post('/api/generate', async (req, res) => {
    if (!API_KEY) {
        return res.status(500).json({ error: "API Key Gemini belum dikonfigurasi di server backend." });
    }

    try {
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;
        
        const response = await fetch(geminiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(req.body)
        });

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json(data);
        }

        res.json(data);
    } catch (error) {
        console.error("Terjadi error pada proxy Generate:", error);
        res.status(500).json({ error: "Gagal memproses pembuatan teks pintar." });
    }
});

// Alihkan rute yang tidak dikenal langsung ke halaman utama frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Menjalankan server Express
app.listen(PORT, () => {
    console.log(`================================================================`);
    console.log(` PramVoice Server Proxy Aman berhasil berjalan!`);
    console.log(` Port Aktif : ${PORT}`);
    console.log(`================================================================`);
});