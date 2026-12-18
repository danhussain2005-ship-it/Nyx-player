const view = document.getElementById('view');
const tabs = document.querySelectorAll('.tabs button');

const screens = {
    listen: () => `
        <section class="listen">
           <div class="art">${current && current.cover ? `<img src="${current.cover}" alt="">` : icon('note', 48)}</div>
        <div class="meta">
            <h1>${current ? esc(current.title) : 'Nothing Playing'}</h1>
            <p class="by">${current ? esc(current.artist) + ' · ' + esc(current.album) : 'Add music to begin'}</p>
        </div>
            <div class="deck">
                <div class="seekrow">
                    <span class="time" id="tc">00:00</span>
                    <input id="seek" type="range" min="0" max="0" step="any" value="0" aria-label="Seek">
                    <span class="time" id="td">00:00</span>
                </div>
                <div class="ctl">
                    <button class="ibtn" aria-label="Shuffle">${icon('shuffle', 20)}</button>
                    <button class="ibtn" aria-label="Previous">${icon('prev')}</button>
                    <button class="pp" data-action="toggle" aria-label="${audio.paused ? 'Play' : 'Pause'}">${icon(audio.paused ? 'play' : 'pause', 24)}</button>
                    <button class="ibtn" aria-label="Next">${icon('next')}</button>
                    <button class="ibtn" aria-label="Repeat">${icon('repeat', 20)}</button>
                </div>
            </div>
        </section>`,
    library: () => songs.length ? `
        <div class="head">
            <h1>Your Library</h1>
            <p class="sub">${songs.length} song${songs.length === 1 ? '' : 's'}</p>
        </div>
        <div class="list">
            ${songs.map(t => `
                <button class="row${current && current.id === t.id ? ' on' : ''}" data-play="${t.id}">
                    ${thumb(t)}
                    <span class="info"><b>${esc(t.title)}</b><small>${esc(t.artist)} · ${esc(t.album)}</small></span>
                    <span class="time">${fmt(t.duration)}</span>
                </button>`).join('')}
        </div>` : `
        <div class="empty">
            <h1>Your library is empty</h1>
            <p>Import songs to see them here.</p>
            <button class="btn" data-action="import">Add music</button>
        </div>`,
    queue: () => `<h1>Up Next</h1>`
};

function show(name) {
    activeView = name;
    view.innerHTML = screens[name]();
    tabs.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === name);
    });
    updateProgress();
}

tabs.forEach(btn => {
    btn.addEventListener('click', () => show(btn.dataset.view));
});

const ICONS = {
    note: 'M12 3v10.6A4 4 0 1014 17V7h4V3h-6z',
    play: 'M8 5v14l11-7z',
    pause: 'M6 5h4v14H6zm8 0h4v14h-4z',
    prev: 'M6 6h2v12H6zm3.5 6l8.5 6V6z',
    next: 'M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z',
    shuffle: 'M10.6 9.2L5.4 4 4 5.4l5.2 5.2 1.4-1.4zM14.5 4l2 2L4 18.6 5.4 20 18 7.5l2 2V4h-5.5zm.3 9.4l-1.4 1.4 3.1 3.1-2 2H20v-5.5l-2 2-3.2-3z',
    repeat: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z'
};

const icon = (name, size = 22) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;

const audio = document.getElementById('audio');
const addBtn = document.getElementById('addBtn');
const picker = document.getElementById('filePicker');

let songs = [];
let current = null;
let activeView = 'listen';

const esc = s => String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

addBtn.addEventListener('click', () => picker.click());

picker.addEventListener('change', async () => {
    await addFiles(picker.files);
    picker.value = '';
});

view.addEventListener('click', e => {
    const row = e.target.closest('[data-play]');
    if (row) return playTrack(songs.find(t => t.id === row.dataset.play));
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'toggle') {
        if (!audio.src) return picker.click();
        audio.paused ? audio.play() : audio.pause();
    }
    if (btn.dataset.action === 'import') picker.click();
});

function refreshPlayButton() {
    const pp = document.querySelector('.pp');
    if (!pp) return;
    pp.innerHTML = icon(audio.paused ? 'play' : 'pause', 24);
    pp.setAttribute('aria-label', audio.paused ? 'Play' : 'Pause');
}

const fmt = s => {
    s = Math.max(0, Math.round(s || 0));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
};

function updateProgress() {
    const seek = document.getElementById('seek');
    if (!seek) return;
    const d = audio.duration || 0;
    seek.max = d;
    seek.value = audio.currentTime;
    seek.style.setProperty('--p', d ? (audio.currentTime / d * 100) + '%' : '0%');
    document.getElementById('tc').textContent = fmt(audio.currentTime);
    document.getElementById('td').textContent = fmt(d);
}

audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('loadedmetadata', updateProgress);

view.addEventListener('input', e => {
    if (e.target.id !== 'seek') return;
    audio.currentTime = e.target.value;
    updateProgress();
});

const readTags = file => new Promise(resolve => {
    if (!window.jsmediatags) return resolve({});
    window.jsmediatags.read(file, {
        onSuccess: r => resolve(r.tags || {}),
        onError: () => resolve({})
    });
});

const coverUrl = pic => pic
    ? URL.createObjectURL(new Blob([new Uint8Array(pic.data)], { type: pic.format || 'image/jpeg' }))
    : '';

const getDuration = file => new Promise(resolve => {
    const a = new Audio();
    const u = URL.createObjectURL(file);
    const done = d => { URL.revokeObjectURL(u); resolve(d); };
    a.preload = 'metadata';
    a.onloadedmetadata = () => done(isFinite(a.duration) ? a.duration : 0);
    a.onerror = () => done(0);
    a.src = u;
});

const dbReady = new Promise((resolve, reject) => {
    const req = indexedDB.open('nyx', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('songs', { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
});

async function dbRun(mode, fn) {
    const db = await dbReady;
    return new Promise((resolve, reject) => {
        const t = db.transaction('songs', mode);
        const req = fn(t.objectStore('songs'));
        t.oncomplete = () => resolve(req.result);
        t.onerror = () => reject(t.error);
    });
}

const saveSong = t => {
    const { cover, ...record } = t;
    return dbRun('readwrite', s => s.put(record));
};
const loadSongs = () => dbRun('readonly', s => s.getAll());
const deleteSong = id => dbRun('readwrite', s => s.delete(id));

async function addFiles(files) {
    const list = [...files].filter(f =>
        /\.(mp3|wav|flac|m4a|aac|ogg)$/i.test(f.name) || f.type.startsWith('audio/'));
    let first = null;
    for (const file of list) {
        const key = file.name + file.size;
        if (songs.some(t => t.key === key)) continue;
        const tags = await readTags(file);
        const coverBlob = tags.picture
            ? new Blob([new Uint8Array(tags.picture.data)], { type: tags.picture.format || 'image/jpeg' })
            : null;
        const track = {
            id: crypto.randomUUID(),
            key,
            file,
            title: tags.title || file.name.replace(/\.[^.]+$/, ''),
            artist: tags.artist || 'Unknown artist',
            album: tags.album || 'Singles',
            duration: await getDuration(file),
            coverBlob,
            cover: coverBlob ? URL.createObjectURL(coverBlob) : '',
            added: Date.now()
        };
        await saveSong(track);
        songs.push(track);
        first = first || track;
    }
    if (!first) return;
    if (!current) playTrack(first);
    else show(activeView);
}
function playTrack(track) {
    if (audio.src) URL.revokeObjectURL(audio.src);
    audio.src = URL.createObjectURL(track.file);
    current = track;
    audio.play().catch(() => { });
    show('listen');
}

const thumb = t => t.cover
    ? `<img class="thumb" src="${t.cover}" alt="">`
    : `<span class="thumb ph">${icon('note', 18)}</span>`;

audio.addEventListener('play', refreshPlayButton);
audio.addEventListener('pause', refreshPlayButton);
async function start() {
    try {
        songs = await loadSongs();
        songs.forEach(t => {
            t.cover = t.coverBlob ? URL.createObjectURL(t.coverBlob) : '';
        });
        songs.sort((a, b) => a.added - b.added);
    } catch (err) {
        console.error('Could not load library', err);
    }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
    show('listen');
}

start();