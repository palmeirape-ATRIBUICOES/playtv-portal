import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
app.use(cors());
app.use(express.json());

const DB_PATH = path.join(__dirname, 'database.json');

async function readDB() {
    try {
        const data = await fs.readFile(DB_PATH, 'utf-8');
        return JSON.parse(data);
    } catch {
        const empty = { devices: [] };
        await fs.writeFile(DB_PATH, JSON.stringify(empty, null, 2));
        return empty;
    }
}

async function writeDB(db) {
    await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
}

function generateMAC() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let mac = 'VP:';
    for (let i = 0; i < 8; i++) {
        mac += chars[Math.floor(Math.random() * chars.length)];
        if (i === 1 || i === 3 || i === 5) mac += ':';
    }
    return mac;
}

function generateKey() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// ========== DEVICE ENDPOINTS (usado pelo Player/App) ==========

// Registrar novo dispositivo (primeiro acesso do app)
app.post('/api/device/register', async (req, res) => {
    try {
        const db = await readDB();
        const mac = generateMAC();
        const key = generateKey();
        const device = {
            mac,
            key,
            playlists: [],
            status: 'active',
            createdAt: new Date().toISOString()
        };
        db.devices.push(device);
        await writeDB(db);
        res.json({ success: true, device });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Buscar dispositivo existente (reabertura do app)
app.post('/api/device/login', async (req, res) => {
    try {
        const { mac, key } = req.body;
        const db = await readDB();
        const device = db.devices.find(d => d.mac === mac && d.key === key);
        if (device) {
            res.json({ success: true, device });
        } else {
            res.status(404).json({ success: false, message: 'Dispositivo não encontrado' });
        }
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// ========== MANAGE ENDPOINTS (usado pelo portal web) ==========

// Login no portal de gestão (por MAC + KEY)
app.post('/api/manage/login', async (req, res) => {
    try {
        const { mac, key } = req.body;
        const db = await readDB();
        const device = db.devices.find(d => d.mac === mac && d.key === key);
        if (device) {
            res.json({ success: true, device });
        } else {
            res.status(401).json({ success: false, message: 'MAC ou KEY inválidos.' });
        }
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Adicionar playlist
app.post('/api/manage/playlist/add', async (req, res) => {
    try {
        const { mac, key, name, url } = req.body;
        const db = await readDB();
        const idx = db.devices.findIndex(d => d.mac === mac && d.key === key);
        if (idx === -1) return res.status(404).json({ success: false, message: 'Dispositivo não encontrado' });

        const playlist = { id: Date.now().toString(), name: name || 'Playlist', url, addedAt: new Date().toISOString() };
        db.devices[idx].playlists.push(playlist);
        await writeDB(db);
        res.json({ success: true, playlist, device: db.devices[idx] });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Remover playlist
app.post('/api/manage/playlist/remove', async (req, res) => {
    try {
        const { mac, key, playlistId } = req.body;
        const db = await readDB();
        const idx = db.devices.findIndex(d => d.mac === mac && d.key === key);
        if (idx === -1) return res.status(404).json({ success: false, message: 'Dispositivo não encontrado' });

        db.devices[idx].playlists = db.devices[idx].playlists.filter(p => p.id !== playlistId);
        await writeDB(db);
        res.json({ success: true, device: db.devices[idx] });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Editar playlist
app.post('/api/manage/playlist/edit', async (req, res) => {
    try {
        const { mac, key, playlistId, name, url } = req.body;
        const db = await readDB();
        const idx = db.devices.findIndex(d => d.mac === mac && d.key === key);
        if (idx === -1) return res.status(404).json({ success: false, message: 'Dispositivo não encontrado' });

        const pIdx = db.devices[idx].playlists.findIndex(p => p.id === playlistId);
        if (pIdx === -1) return res.status(404).json({ success: false, message: 'Playlist não encontrada' });

        if (name) db.devices[idx].playlists[pIdx].name = name;
        if (url) db.devices[idx].playlists[pIdx].url = url;
        await writeDB(db);
        res.json({ success: true, device: db.devices[idx] });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

const PORT = 3001;
app.listen(PORT, () => console.log(`🚀 VivaPlay Server running on http://localhost:${PORT}`));
