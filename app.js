const view = document.getElementById('view');
const tabs = document.querySelectorAll('.tabs button');
const isPlaying = () => !!current && !audio.paused;

const fileExt = t =>
    t.ext || (t.file && t.file.name ? t.file.name.split('.').pop().toUpperCase() : '') || 'AUDIO';

const statusText = () =>
    current ? `${fileExt(current)} · ${isPlaying() ? 'PLAYING' : 'PAUSED'}` : 'NO TRACK LOADED';

let rgbMode = localStorage.getItem('nyx.rgb') === 'off' ? 'off' : 'live';

const rgbLabel = () =>
    rgbMode === 'off' ? 'RGB · OFF' : (isPlaying() ? 'RGB · LIVE' : 'RGB · HOLD');

function refreshRgb() {
    const b = document.getElementById('rgb');
    if (!b) return;
    b.classList.toggle('on', rgbMode !== 'off');
    b.setAttribute('aria-pressed', String(rgbMode !== 'off'));
    document.getElementById('rgbTxt').textContent = rgbLabel();
}

function refreshMute() {
    const b = document.querySelector('[data-action=mute]');
    if (b) b.classList.toggle('muted', audio.muted || audio.volume === 0);
    const v = document.getElementById('vol');
    if (v) v.style.setProperty('--p', (audio.muted ? 0 : audio.volume * 100) + '%');
}

function upNextHTML() {
    if (!current) return '';                             
    const next = queue.slice(qi + 1, qi + 5)          
        .map(id => songs.find(t => t.id === id))          
        .filter(Boolean);                                
    const row = t => `
        <button data-jump="${t.id}">
            <i></i><span>${esc(t.title)}</span>
        </button>`;                                      
    return `
        <aside class="upnext" aria-label="Up next">
            <p>UP NEXT</p>
            <div class="now" aria-current="true">
                <i></i><span>${esc(current.title)}</span>
            </div>
            ${next.map(row).join('')}
        </aside>`;                                        
}

const screens = {
    listen: () => `
        <section class="listen">
            <div class="turntable${isPlaying() ? ' is-playing' : ''}">
                    <i class="halo h1"></i>
                    <i class="halo h2"></i>
                    <i class="halo h3"></i>
                <div class="vinyl" data-action="toggle" aria-hidden="true">
                    <div class="vinyl-sheen"></div>
                    <div class="vinyl-label">
                        <span>33⅓ RPM</span>
                        <span class="spindle"></span>
                        <span>NYX · A1</span>
                    </div>
                </div>
                <button class="tonearm" data-action="toggle" aria-label="${isPlaying() ? 'Pause' : 'Play'}">
                    <span class="pivot"></span><span class="arm"></span><span class="stylus"></span>
                </button>
            </div>
            <div class="meta">
                <h1>${current ? esc(current.title) : 'Nothing Playing'}</h1>
                <p class="by">${current ? esc(current.artist) + ' · ' + esc(current.album) : 'Add music to begin'}</p>
                <p class="status${isPlaying() ? ' on' : ''}" id="status"><i></i><span id="statusTxt">${statusText()}</span></p>
            </div>
            <div class="deck">
                <div class="seekrow">
                    <span class="time" id="tc">00:00</span>
                    <input id="seek" type="range" min="0" max="0" step="any" value="0" aria-label="Seek">
                    <span class="time" id="td">00:00</span>
                </div>
                <div class="ctl">
                    <div class="ctl-l">
                        <button class="ibtn${audio.muted || audio.volume === 0 ? ' muted' : ''}" data-action="mute" aria-label="Mute">${icon('vol', 20)}</button>
                        <input id="vol" type="range" min="0" max="1" step="0.01" value="${audio.volume}" aria-label="Volume" style="--p:${audio.muted ? 0 : audio.volume * 100}%">
                    </div>
                    <div class="ctl-c">
                        <button class="ibtn${shuffleOn ? ' act' : ''}" data-action="shuffle" aria-pressed="${shuffleOn}" aria-label="Shuffle">${icon('shuffle', 20)}</button>
                        <button class="ibtn" data-action="prev" aria-label="Previous">${icon('prev')}</button>
                        <button class="pp" data-action="toggle" aria-label="${audio.paused ? 'Play' : 'Pause'}">${icon(audio.paused ? 'play' : 'pause', 26)}</button>
                        <button class="ibtn" data-action="next" aria-label="Next">${icon('next')}</button>
                        <button class="ibtn${repeatMode ? ' act' : ''}" data-action="repeat" data-mode="${repeatMode === 2 ? 'one' : ''}" aria-label="${['Repeat off', 'Repeat all', 'Repeat one'][repeatMode]}">${icon('repeat', 20)}</button>
                    </div>
                    <div class="ctl-r">
                        <button class="rgb${rgbMode === 'off' ? '' : ' on'}" id="rgb" data-action="rgb" aria-pressed="${rgbMode !== 'off'}"><i></i><span id="rgbTxt">${rgbLabel()}</span></button>
                    </div>
                </div>
            </div>
            ${upNextHTML()}
        </section>`,
    library: () => songs.length ? `
        <div class="head">
            <h1>Your Library</h1>
            <p class="sub">${songs.length} song${songs.length === 1 ? '' : 's'}</p>
        </div>
        <div class="list">
            ${songs.map(t => `
                <div class="row2">
                    <button class="row${current && current.id === t.id ? ' on' : ''}" data-play="${t.id}">
                        ${thumb(t)}
                        <span class="info"><b>${esc(t.title)}</b><small>${esc(t.artist)} · ${esc(t.album)}</small></span>
                        <span class="time">${fmt(t.duration)}</span>
                    </button>
                    <button class="ibtn" data-more="${t.id}" aria-label="More options for ${esc(t.title)}">${icon('more')}</button>
                </div>`).join('')}
        </div>` : `
        <div class="empty">
            <h1>Your library is empty</h1>
            <p>Import songs to see them here.</p>
            <button class="btn" data-action="import">Add music</button>
        </div>`,
    queue: () => {
        const up = queue.slice(qi + 1)
            .map(id => songs.find(t => t.id === id))
            .filter(Boolean);
        return `
        <div class="head">
            <h1>Up Next</h1>
            <p class="sub">${up.length} song${up.length === 1 ? '' : 's'} after this</p>
        </div>
        ${current ? `
            <p class="lbl">Now playing</p>
            <div class="list">
                <div class="row on">
                    ${thumb(current)}
                    <span class="info"><b>${esc(current.title)}</b><small>${esc(current.artist)} · ${esc(current.album)}</small></span>
                    <span class="time">${fmt(current.duration)}</span>
                </div>
            </div>` : ''}
        ${up.length ? `
            <p class="lbl">Upcoming</p>
            <div class="list">
                ${up.map(t => `
                    <button class="row" data-jump="${t.id}">
                        ${thumb(t)}
                        <span class="info"><b>${esc(t.title)}</b><small>${esc(t.artist)} · ${esc(t.album)}</small></span>
                        <span class="time">${fmt(t.duration)}</span>
                    </button>`).join('')}
            </div>` : `<p class="note">Nothing queued. Play a song from your Library.</p>`}`;

    },
    search: () => `
        <div class="srow">
            <button class="ibtn bd" data-action="back" aria-label="Back">${icon('back')}</button>
            <div class="sbox">
                ${icon('search', 22)}
                <input id="q" type="search" placeholder="Search songs, albums, artists" value="${esc(query)}" autocomplete="off" aria-label="Search library">
                <button class="ibtn" id="clearQ" data-action="clearq" aria-label="Clear search" ${query ? '' : 'hidden'}>${icon('close')}</button>
            </div>
        </div>
        <div class="recent" id="recent">${recentHTML()}</div>
        <div id="results">${resultsHTML()}</div>`,
    playlists: () => {
        const p = allPl.find(x => x.id === openPl);
        if (!p) return allPl.length ? `
            <div class="head split">
                <div><h1>Playlists</h1><p class="sub">${allPl.length} playlist${allPl.length === 1 ? '' : 's'}</p></div>
                <button class="btn" data-action="newpl">+ New playlist</button>
            </div>
            <div class="list">
                ${allPl.map(x => {
            const l = plSongs(x);
            return `
                    <button class="row" data-action="openpl" data-id="${x.id}">
                        ${thumb(l.find(t => t.cover) || {})}
                        <span class="info"><b>${esc(x.name)}</b><small>${l.length} song${l.length === 1 ? '' : 's'}</small></span>
                        <span class="time"></span>
                    </button>`;
        }).join('')}
            </div>` : `
            <div class="empty">
                <h1>No playlists yet</h1>
                <p>Group your songs into playlists.</p>
                <button class="btn" data-action="newpl">+ New playlist</button>
            </div>`;
        const l = plSongs(p);
        const withCover = l.find(t => t.cover);
        const mins = Math.round(l.reduce((a, t) => a + (t.duration || 0), 0) / 60);
        return `
            <div class="head"><button class="ibtn bd" data-action="plback" aria-label="Back to playlists">${icon('back')}</button></div>
            <div class="phead">
                <div class="pcv">${withCover ? `<img src="${withCover.cover}" alt="">` : icon('note', 40)}</div>
                <div>
                    <h1>${esc(p.name)}</h1>
                    ${p.desc ? `<p class="by">${esc(p.desc)}</p>` : ''}
                    <p class="time">${l.length} song${l.length === 1 ? '' : 's'} · ${mins} min</p>
                    <div class="acts">
                        <button class="pri" data-action="plplay">Play</button>
                        <button class="btn" data-action="plshuffle">Shuffle</button>
                        <button class="btn" data-action="pladd">+ Add songs</button>
                        <button class="btn" data-action="plrename">Rename</button>
                        <button class="btn" data-action="pldelete">Delete</button>
                    </div>
                </div>
            </div>
            ${l.length ? `<div class="list">${l.map(t => `
                <div class="row2">
                    <button class="row${current && current.id === t.id ? ' on' : ''}" data-plplay="${t.id}">
                        ${thumb(t)}
                        <span class="info"><b>${esc(t.title)}</b><small>${esc(t.artist)} · ${esc(t.album)}</small></span>
                        <span class="time">${fmt(t.duration)}</span>
                    </button>
                    <button class="ibtn" data-action="plremove" data-id="${t.id}" aria-label="Remove ${esc(t.title)} from playlist">${icon('close', 18)}</button>
                </div>`).join('')}</div>`
                : `<p class="note">This playlist is empty. Choose “Add songs”.</p>`}`;

    },
    settings: () => `
        <div class="head">
            <div class="srow">
                <button class="ibtn bd" data-action="back" aria-label="Back">${icon('back')}</button>
                <div><h1>Settings</h1><p class="sub">Make Nyx yours.</p></div>
            </div>
        </div>
        <section class="panel">
            <h2>Playback</h2>
            ${setRow('Autoplay next song', 'Keep playing through the queue', switchHTML('autoplay', 'Autoplay next song'))}
            ${setRow('Resume last session', 'Reopen the last song and position', switchHTML('resume', 'Resume last session'))}
        </section>
        <section class="panel">
            <h2>Library</h2>
            ${setRow('Songs', `${songs.length} song${songs.length === 1 ? '' : 's'} · ${groupBy('album').length} album${groupBy('album').length === 1 ? '' : 's'}`, '')}
            ${setRow('Storage used', mb(songs.reduce((a, t) => a + (t.file ? t.file.size : 0), 0)), '')}
            ${setRow('Clear library', 'Remove every song from this device', '<button class="btn" data-action="clearlib">Clear library</button>')}
        </section>
        <section class="panel">
            <h2>Cloud &amp; Sync</h2>
            ${cloudHTML()}
        </section>
        <section class="panel">
            <h2>Appearance</h2>
            ${setRow('Accent colour', '', `<div class="sw">${Object.entries(ACCENTS).map(([k, c]) =>
        `<button style="background:${c}" aria-label="${k}" aria-pressed="${opts.accent === k}" data-action="accent" data-key="${k}"></button>`).join('')}</div>`)}
        </section>
        <section class="panel">
            <h2>About</h2>
            ${isInstalled() ? '' : setRow('Install Nyx', 'Add it to your home screen', '<button class="btn" data-action="install">Install app</button>')}
            ${setRow('Version', '', '<span class="time">1.0.0</span>')}
            ${setRow('Privacy', 'Your music stays on this device.', '')}
        </section>`

};

function show(name) {
    activeView = name;
    if (name !== 'search' && name !== 'settings') lastView = name;
    view.innerHTML = screens[name]();
    tabs.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === name);
    });
    updateProgress();
    if (name === 'search') document.getElementById('q').focus();
}

tabs.forEach(btn => {
    btn.addEventListener('click', () => {
        if (btn.dataset.view === 'playlists') openPl = null;
        show(btn.dataset.view);
    });
});

const ICONS = {
    note: 'M12 3v10.6A4 4 0 1014 17V7h4V3h-6z',
    play: 'M8 5v14l11-7z',
    pause: 'M6 5h4v14H6zm8 0h4v14h-4z',
    prev: 'M6 6h2v12H6zm3.5 6l8.5 6V6z',
    next: 'M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z',
    shuffle: 'M10.6 9.2L5.4 4 4 5.4l5.2 5.2 1.4-1.4zM14.5 4l2 2L4 18.6 5.4 20 18 7.5l2 2V4h-5.5zm.3 9.4l-1.4 1.4 3.1 3.1-2 2H20v-5.5l-2 2-3.2-3z',
    repeat: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z',
    search: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
    back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    more: 'M12 8a2 2 0 100-4 2 2 0 000 4zm0 2a2 2 0 100 4 2 2 0 000-4zm0 6a2 2 0 100 4 2 2 0 000-4z',
    gear: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.488.488 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
    vol: 'M18.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z',
};

const icon = (name, size = 22) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;

const audio = document.getElementById('audio');
const addBtn = document.getElementById('addBtn');
const picker = document.getElementById('filePicker');

let songs = [];
let queue = [];
let qi = -1;
let shuffleOn = false;
let repeatMode = 0; // 0 = off, 1 = all, 2 = one
let current = null;
let activeView = 'listen';
let lastView = 'listen';
let query = '';
let allPl = [];
try { allPl = JSON.parse(localStorage.getItem('nyx.playlists')) || []; } catch { }
let openPl = null;
let source = null;
let opts = { autoplay: true, resume: true, accent: 'periwinkle' };
try { Object.assign(opts, JSON.parse(localStorage.getItem('nyx.settings')) || {}); } catch { }
const ACCENTS = { periwinkle: '#c6bfff', rose: '#f2c4d6', sage: '#bfe3cf' };
let installEvt = null;
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
let recent = [];
let sb = null;
let user = null;
let plUpdated = Number(localStorage.getItem('nyx.plUpdated')) || 0;
let pushTimer;
let syncing = false
let syncAgain = false
let syncMsg = ''
let pendingDel = []
try { pendingDel = JSON.parse(localStorage.getItem('nyx.del')) || []; } catch { }
try { recent = JSON.parse(localStorage.getItem('nyx.recent')) || []; } catch { }

const esc = s => String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

addBtn.addEventListener('click', () => picker.click());
const searchBtn = document.getElementById('searchBtn');
searchBtn.innerHTML = '<span class="pngicon" style="--i:url(assets/music.png)"></span>';
searchBtn.addEventListener('click', () => show(activeView === 'search' ? lastView : 'search'));
picker.addEventListener('change', async () => {
    await addFiles(picker.files);
    picker.value = '';
});

const settingsBtn = document.getElementById('settingsBtn');
settingsBtn.innerHTML = icon('gear', 20);
settingsBtn.addEventListener('click', () => show(activeView === 'settings' ? lastView : 'settings'));

view.addEventListener('click', e => {
    const mo = e.target.closest('[data-more]');
    if (mo) return trackMenu(mo, songs.find(t => t.id === mo.dataset.more));
    if (activeView === 'search' && e.target.closest('[data-play],[data-group]')) addRecent(query);
    const g = e.target.closest('[data-group]');
    if (g) {
        const list = songs.filter(t => t[g.dataset.group] === g.dataset.name);
        return playTrack(list[0], list);
    }
    const rc = e.target.closest('[data-recent]');
    if (rc) {
        query = rc.dataset.recent;
        const q = document.getElementById('q');
        q.value = query;
        document.getElementById('results').innerHTML = resultsHTML();
        document.getElementById('clearQ').hidden = false;
        return q.focus();
    }
    const row = e.target.closest('[data-play]');
    if (row) return playTrack(songs.find(t => t.id === row.dataset.play));
    const q = e.target.closest('[data-jump]');
    if (q) return jump(q.dataset.jump);
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'toggle') {
        if (!audio.src) return picker.click();
        audio.paused ? audio.play() : audio.pause();
    }
    if (btn.dataset.action === 'clearq') {
        query = '';
        const q = document.getElementById('q');
        q.value = '';
        document.getElementById('results').innerHTML = '';
        document.getElementById('clearQ').hidden = true;
        q.focus();
    }
    if (btn.dataset.action === 'clearrecent') {
        recent = [];
        localStorage.removeItem('nyx.recent');
        document.getElementById('recent').innerHTML = '';
    }
    const act = btn.dataset.action;
    const pl = allPl.find(x => x.id === openPl);
    if (act === 'install') {
        if (installEvt) { installEvt.prompt(); installEvt = null; }
        else toast('iPhone: tap Share, then Add to Home Screen. Android: browser menu, then Install app.', 6000);
    }
    if (act === 'mute') { audio.muted = !audio.muted; refreshMute(); }
    if (act === 'rgb') {
        rgbMode = rgbMode === 'off' ? 'live' : 'off';
        localStorage.setItem('nyx.rgb', rgbMode);
        refreshRgb();
    }
    if (act === 'syncnow') syncAll(true);
    if (act === 'newpl') plForm(null);
    if (act === 'openpl') { openPl = btn.dataset.id; show('playlists'); }
    if (act === 'plback') { openPl = null; show('playlists'); }
    if (act === 'plplay') playPlaylist(false);
    if (act === 'plshuffle') playPlaylist(true);
    if (act === 'pladd' && pl) addSongsDialog(pl);
    if (act === 'plrename' && pl) plForm(pl);
    if (act === 'plremove' && pl) {
        pl.ids = pl.ids.filter(id => id !== btn.dataset.id);
        savePl();
        show('playlists');
    }
    if (act === 'pldelete' && pl && confirm(`Delete the playlist “${pl.name}”? Your songs stay in the library.`)) {
        allPl = allPl.filter(x => x.id !== pl.id);
        openPl = null;
        savePl();
        show('playlists');
    }
    if (act === 'setting') {
        opts[btn.dataset.key] = !opts[btn.dataset.key];
        saveOpts();
        show('settings');
    }
    if (act === 'accent') {
        opts.accent = btn.dataset.key;
        saveOpts();
        applyAccent();
        show('settings');
    }
    if (act === 'signup') {
        const form = document.getElementById('auth');
        if (form.reportValidity()) {
            const f = new FormData(form);
            signUp(f.get('email').trim(), f.get('password'));
        }
    }
    if (act === 'signout') signOut();
    if (act === 'clearlib') clearLibrary();
    if (btn.dataset.action === 'back') show(lastView);
    if (btn.dataset.action === 'import') picker.click();
    if (btn.dataset.action === 'prev') step(-1);
    if (btn.dataset.action === 'next') step(1);
    if (btn.dataset.action === 'shuffle') toggleShuffle();
    if (btn.dataset.action === 'repeat') cycleRepeat();
});

function refreshPlayState() {
    const playing = isPlaying();
    const tt = document.querySelector('.turntable');
    if (tt) tt.classList.toggle('is-playing', playing);
    const st = document.getElementById('status');
    if (st) {
        st.classList.toggle('on', playing);
        document.getElementById('statusTxt').textContent = statusText();
    }
    const arm = document.querySelector('.tonearm');
    if (arm) arm.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    refreshRgb();
}

function refreshPlayButton() {
    const pp = document.querySelector('.pp');
    if (pp) {
        pp.innerHTML = icon(audio.paused ? 'play' : 'pause', 26);
        pp.setAttribute('aria-label', audio.paused ? 'Play' : 'Pause');
    }
    refreshPlayState();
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
audio.addEventListener('ended', () => {
    if (repeatMode === 2) { audio.currentTime = 0; audio.play(); }
    else if (opts.autoplay) step(1);
});

view.addEventListener('input', e => {
    if (e.target.id === 'q') {
        query = e.target.value;
        document.getElementById('results').innerHTML = resultsHTML();
        document.getElementById('clearQ').hidden = !query;
        return;
    }
    if (e.target.id === 'vol') {
        audio.volume = Number(e.target.value);
        audio.muted = false;
        localStorage.setItem('nyx.vol', String(audio.volume));
        refreshMute();
        return;
    }
    if (e.target.id !== 'seek') return;
    audio.currentTime = e.target.value;
    updateProgress();
});

view.addEventListener('keydown', e => {
    if (e.target.id === 'q' && e.key === 'Enter') addRecent(query);
});

const readTags = file => new Promise(resolve => {
    if (!window.jsmediatags) return resolve({});
    window.jsmediatags.read(file, {
        onSuccess: r => resolve(r.tags || {}),
        onError: () => resolve({})
    });
});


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
            added: Date.now(),
            ext: (file.name.split('.').pop() || '').toUpperCase(),
            synced: false
        };
        await saveSong(track);
        songs.push(track);
        if (queue.length) queue.push(track.id);
        first = first || track;
    }
    if (!first) return;
    if (!current) playTrack(first);
    else show(activeView);
    if (user) syncSongs()
}

function load(track) {
    if (audio.src) URL.revokeObjectURL(audio.src);
    audio.src = URL.createObjectURL(track.file);
    current = track;
    audio.play().catch(() => { });
    show(activeView);
    saveSession(true);
    updateMediaSession()
}


function playTrack(track, list = songs) {
    queue = list.map(t => t.id);
    source = list === songs ? null : list.map(t => t.id)
    qi = queue.indexOf(track.id);
    current = track;
    if (shuffleOn) shuffleQueue();
    load(track);
    show('listen');
}

function step(dir) {
    if (!queue.length) return;
    if (dir < 0 && audio.currentTime > 3) { audio.currentTime = 0; return; }
    let i = qi + dir;
    if (i < 0) { audio.currentTime = 0; return; }
    if (i >= queue.length) {
        if (repeatMode === 1) i = 0;
        else { audio.pause(); audio.currentTime = 0; return; }
    }
    const track = songs.find(t => t.id === queue[i]);
    if (!track) return;
    qi = i;
    load(track);
}

function jump(id) {
    const track = songs.find(t => t.id === id);
    if (!track) return;
    qi = queue.indexOf(id);
    load(track);
}

const thumb = t => t.cover
    ? `<img class="thumb" src="${t.cover}" alt="">`
    : `<span class="thumb ph">${icon('note', 18)}</span>`;

audio.addEventListener('play', refreshPlayButton);
audio.addEventListener('pause', refreshPlayButton);

function savePrefs() {
    localStorage.setItem('nyx.prefs', JSON.stringify({ shuffleOn, repeatMode }));
}

function shuffleQueue() {
    const rest = queue.filter((_, i) => i !== qi);
    for (let i = rest.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    queue = current ? [current.id, ...rest] : rest;
    qi = current ? 0 : -1;
}

function unshuffleQueue() {
    queue = source
        ? source.filter(id => songs.some(t => t.id === id))
        : songs.map(t => t.id);
    qi = current ? queue.indexOf(current.id) : -1;
}

function toggleShuffle() {
    shuffleOn = !shuffleOn;
    shuffleOn ? shuffleQueue() : unshuffleQueue();
    savePrefs();
    show(activeView);
}

function cycleRepeat() {
    repeatMode = (repeatMode + 1) % 3;
    savePrefs();
    show(activeView);
}

let lastSave = 0;
function saveSession(force) {
    if (!current || audio.readyState === 0) return;
    const now = Date.now();
    if (!force && now - lastSave < 3000) return;
    lastSave = now;
    localStorage.setItem('nyx.session', JSON.stringify({
        id: current.id,
        pos: audio.currentTime || 0,
        queue
    }));
}

audio.addEventListener('timeupdate', () => saveSession());
window.addEventListener('pagehide', () => saveSession(true));

function restore() {
    if (!opts.resume) return;
    let s = null;
    try { s = JSON.parse(localStorage.getItem('nyx.session')); } catch { }
    if (!s) return;
    const track = songs.find(t => t.id === s.id);
    if (!track) return;
    queue = (s.queue || []).filter(id => songs.some(t => t.id === id));
    if (!queue.includes(track.id)) queue = songs.map(t => t.id);
    qi = queue.indexOf(track.id);
    current = track;
    audio.src = URL.createObjectURL(track.file);
    audio.addEventListener('loadedmetadata', () => {
        audio.currentTime = s.pos || 0;
    }, { once: true });
    updateMediaSession()
}


const hl = (text, q) => {
    if (!q) return esc(text);
    const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
    return String(text).split(re)
        .map((p, i) => i % 2 ? `<mark>${esc(p)}</mark>` : esc(p)).join('');
};

function groupBy(key) {
    const m = new Map();
    songs.forEach(t => {
        if (!m.has(t[key])) m.set(t[key], { name: t[key], tracks: [] });
        m.get(t[key]).tracks.push(t);
    });
    return [...m.values()];
}

function addRecent(q) {
    q = q.trim();
    if (!q) return;
    recent = [q, ...recent.filter(x => x !== q)].slice(0, 6);
    localStorage.setItem('nyx.recent', JSON.stringify(recent));
    const el = document.getElementById('recent');
    if (el) el.innerHTML = recentHTML();
}

const recentHTML = () => recent.length
    ? `<span class="time">Recent</span>`
    + recent.map(r => `<button class="chip" data-recent="${esc(r)}">${esc(r)}</button>`).join('')
    + `<button class="lnk" data-action="clearrecent">Clear</button>`
    : '';

function resultsHTML() {
    const q = query.trim(), l = q.toLowerCase();
    if (!songs.length) return `<p class="note">Add music to search your library.</p>`;
    if (!q) return '';
    const ts = songs.filter(t => [t.title, t.artist, t.album].some(x => x.toLowerCase().includes(l)));
    const al = groupBy('album').filter(g => g.name.toLowerCase().includes(l));
    const ar = groupBy('artist').filter(g => g.name.toLowerCase().includes(l));
    if (!ts.length && !al.length && !ar.length) {
        return `<p class="note">No results for “${esc(q)}”. Check the spelling, or try an artist or album name.</p>`;
    }
    const groupRow = (kind, g) => `
        <button class="row" data-group="${kind}" data-name="${esc(g.name)}">
            ${thumb(g.tracks.find(t => t.cover) || g.tracks[0])}
            <span class="info"><b>${hl(g.name, q)}</b><small>${g.tracks.length} song${g.tracks.length === 1 ? '' : 's'}</small></span>
            <span class="time">${kind}</span>
        </button>`;
    return (ts.length ? `
        <p class="lbl">Songs</p>
        <div class="list">${ts.slice(0, 30).map(t => `
            <button class="row" data-play="${t.id}">
                ${thumb(t)}
                <span class="info"><b>${hl(t.title, q)}</b><small>${hl(t.artist, q)} · ${hl(t.album, q)}</small></span>
                <span class="time">${fmt(t.duration)}</span>
            </button>`).join('')}</div>` : '')
        + (al.length ? `<p class="lbl">Albums</p><div class="list">${al.map(g => groupRow('album', g)).join('')}</div>` : '')
        + (ar.length ? `<p class="lbl">Artists</p><div class="list">${ar.map(g => groupRow('artist', g)).join('')}</div>` : '');
}

function savePl(touch = true) {
    localStorage.setItem('nyx.playlists', JSON.stringify(allPl));
    if (!touch) return;
    plUpdated = Date.now();
    localStorage.setItem('nyx.plUpdated', String(plUpdated));
    pushSoon();
}

const plSongs = p => p.ids.map(id => songs.find(t => t.id === id)).filter(Boolean);
const dlg = document.getElementById('dlg');

dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('[data-action=closedlg]')) dlg.close();
});

function openDialog(html, onSubmit) {
    dlg.innerHTML = `<form>${html}</form>`;
    dlg.onsubmit = e => {
        e.preventDefault();
        onSubmit(new FormData(e.target));
        dlg.close();
    };
    dlg.showModal();
}

function plForm(p) {
    openDialog(`
        <h2>${p ? 'Rename playlist' : 'New playlist'}</h2>
        <label>Name<input type="text" name="name" required maxlength="60" value="${esc(p ? p.name : '')}"></label>
        <label>Description (optional)<textarea name="desc" rows="2" maxlength="160">${esc(p ? p.desc : '')}</textarea></label>
        <div class="dact">
            <button type="button" class="btn" data-action="closedlg">Cancel</button>
            <button class="pri">${p ? 'Save' : 'Create'}</button>
        </div>`, f => {
        const name = f.get('name').trim();
        if (!name) return;
        if (p) { p.name = name; p.desc = f.get('desc').trim(); }
        else {
            const n = { id: crypto.randomUUID(), name, desc: f.get('desc').trim(), ids: [], created: Date.now() };
            allPl.push(n);
            openPl = n.id;
        }
        savePl();
        show('playlists');
    });
}

function addSongsDialog(p) {
    const rest = songs.filter(t => !p.ids.includes(t.id));
    if (!rest.length) {
        return openDialog(`<h2>Add songs</h2><p class="note">Every song is already in this playlist.</p>
            <div class="dact"><button type="button" class="btn" data-action="closedlg">Close</button></div>`, () => { });
    }
    openDialog(`
        <h2>Add songs</h2>
        <div class="pick">${rest.map(t => `
            <label class="chk"><input type="checkbox" name="s" value="${t.id}">
                <span class="info"><b>${esc(t.title)}</b><small>${esc(t.artist)}</small></span></label>`).join('')}</div>
        <div class="dact">
            <button type="button" class="btn" data-action="closedlg">Cancel</button>
            <button class="pri">Add</button>
        </div>`, f => {
        f.getAll('s').forEach(id => p.ids.push(id));
        savePl();
        show('playlists');
    });
}

function playPlaylist(doShuffle) {
    const p = allPl.find(x => x.id === openPl);
    const list = p ? plSongs(p) : [];
    if (!list.length) return;
    if (doShuffle && !shuffleOn) { shuffleOn = true; savePrefs(); }
    const start = doShuffle ? list[Math.floor(Math.random() * list.length)] : list[0];
    playTrack(start, list);
}

let toastT;
function toast(msg, ms = 2600) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => el.classList.remove('show'), ms);
}

function closeMenu() {
    document.removeEventListener('click', closeMenu);
    document.querySelectorAll('.menu').forEach(m => m.remove());
}

function openMenu(btn, items) {
    closeMenu();
    const m = document.createElement('div');
    m.className = 'menu';
    m.setAttribute('role', 'menu');
    m.innerHTML = items.map((x, i) => `<button role="menuitem" data-mi="${i}">${esc(x[0])}</button>`).join('');
    document.body.append(m);
    const r = btn.getBoundingClientRect();
    m.style.top = Math.max(8, Math.min(r.bottom + 4, innerHeight - m.offsetHeight - 8)) + 'px';
    m.style.left = Math.max(8, Math.min(r.right - m.offsetWidth, innerWidth - m.offsetWidth - 8)) + 'px';
    m.onclick = e => {
        const b = e.target.closest('[data-mi]');
        if (!b) return;
        closeMenu();
        items[b.dataset.mi][1]();
    };
    m.querySelector('button').focus();
    setTimeout(() => document.addEventListener('click', closeMenu), 0);
}

function queueNext(t) {
    if (!queue.length) return playTrack(t, [t]);
    if (current && current.id === t.id) return;
    queue = queue.filter(id => id !== t.id);
    qi = current ? queue.indexOf(current.id) : -1;
    queue.splice(qi + 1, 0, t.id);
    toast('Playing next');
    if (activeView === 'queue') show('queue');
}

function queueAdd(t) {
    if (!queue.length) return playTrack(t, [t]);
    if (current && current.id === t.id) return;
    queue = queue.filter(id => id !== t.id);
    qi = current ? queue.indexOf(current.id) : -1;
    queue.push(t.id);
    toast('Added to queue');
    if (activeView === 'queue') show('queue');
}

function addToPlaylist(p, t) {
    if (p.ids.includes(t.id)) return toast(`Already in ${p.name}`);
    p.ids.push(t.id);
    savePl();
    toast(`Added to ${p.name}`);
}

function playlistMenu(btn, t) {
    openMenu(btn, allPl.length
        ? allPl.map(p => [p.name, () => addToPlaylist(p, t)])
        : [['Create a playlist first', () => { openPl = null; show('playlists'); }]]);
}

function trackMenu(btn, t) {
    openMenu(btn, [
        ['Play next', () => queueNext(t)],
        ['Add to queue', () => queueAdd(t)],
        ['Add to playlist…', () => playlistMenu(btn, t)],
        ['Delete from library', () => removeSong(t)]
    ]);
}

document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (document.querySelector('.menu')) return closeMenu();
    if (activeView === 'search' || activeView === 'settings') show(lastView);
});

const saveOpts = () => localStorage.setItem('nyx.settings', JSON.stringify(opts));

const applyAccent = () =>
    document.documentElement.style.setProperty('--accent', ACCENTS[opts.accent] || ACCENTS.periwinkle);

const mb = b => b >= 1e9 ? (b / 1e9).toFixed(2) + ' GB' : (b / 1e6).toFixed(1) + ' MB';

const setRow = (label, desc, control) => `
    <div class="set">
        <div><b>${label}</b>${desc ? `<small>${desc}</small>` : ''}</div>
        ${control}
    </div>`;

const switchHTML = (key, label) =>
    `<button class="tg" role="switch" aria-checked="${opts[key]}" aria-label="${label}" data-action="setting" data-key="${key}"></button>`;

async function clearLibrary() {
    if (!songs.length) return toast('Your library is already empty.');
    if (!confirm(`Remove all ${songs.length} songs from Nyx${user ? ' and from the cloud' : ''}? This can't be undone.`)) return;
    for (const t of songs) {
        if (t.synced) markDeleted(t.id);
        await deleteSong(t.id);
    }
    songs.forEach(t => t.cover && URL.revokeObjectURL(t.cover));
    if (audio.src) URL.revokeObjectURL(audio.src);
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    songs = [];
    queue = [];
    qi = -1;
    current = null;
    source = null;
    allPl.forEach(p => { p.ids = []; });
    savePl();
    localStorage.removeItem('nyx.session');
    toast('Library cleared');
    show('settings');
    if (user) syncSongs();
}

window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    installEvt = e;
    if (activeView === 'settings') show('settings');
});

window.addEventListener('appinstalled', () => {
    installEvt = null;
    toast('Nyx installed');
});

function updateMediaSession() {
    if (!('mediaSession' in navigator) || !current) return;
    navigator.mediaSession.metadata = new MediaMetadata({
        title: current.title,
        artist: current.artist,
        album: current.album,
        artwork: current.cover
            ? [{ src: current.cover, sizes: '512x512', type: (current.coverBlob && current.coverBlob.type) || 'image/jpeg' }]
            : []
    });
}

if ('mediaSession' in navigator) {
    const ms = navigator.mediaSession;
    const handle = (action, fn) => { try { ms.setActionHandler(action, fn); } catch { } };
    handle('play', () => audio.play());
    handle('pause', () => audio.pause());
    handle('nexttrack', () => step(1));
    handle('previoustrack', () => step(-1));
    handle('seekto', d => { audio.currentTime = d.seekTime; });
}

async function initCloud() {
    const c = window.NYX_CONFIG;
    if (!c || !c.url || !c.key || c.key.includes('PASTE') || !window.supabase) return;
    sb = window.supabase.createClient(c.url, c.key);
    const { data } = await sb.auth.getSession();
    user = data.session ? data.session.user : null;
    sb.auth.onAuthStateChange((event, session) => {
        user = session ? session.user : null;
        if (activeView === 'settings') show('settings');
        if (user && (event === 'INITIAL_SESSION' || event === 'SIGNED_IN')) setTimeout(() => syncAll(false), 0);
    });
    if (activeView === 'settings') show('settings');
}

async function signIn(email, password) {
    const { error } = await sb.auth.signInWithPassword({ email, password });
    toast(error ? error.message : 'Signed in', 4000);
}

async function signUp(email, password) {
    const { data, error } = await sb.auth.signUp({ email, password });
    if (error) return toast(error.message, 5000);
    toast(data.session ? 'Account created' : 'Check your email to confirm, then sign in.', 5000);
}

async function signOut() {
    await sb.auth.signOut();
    toast('Signed out');
}

function cloudHTML() {
    if (!sb) return setRow('Cloud sync', 'Add your Supabase keys in config.js to turn it on.', '');
    if (user) {
        return setRow('Account', esc(user.email), '<button class="btn" data-action="signout">Sign out</button>')
            + setRow('Sync library', `<span id="syncs">${esc(syncMsg || 'Songs and playlists')}</span>`, '<button class="btn" data-action="syncnow">Sync now</button>');
    }
    return `
        <form id="auth" class="auth">
            <label>Email<input type="email" name="email" required autocomplete="email"></label>
            <label>Password<input type="password" name="password" required minlength="6" autocomplete="current-password"></label>
            <div class="acts">
                <button class="pri">Sign in</button>
                <button type="button" class="btn" data-action="signup">Create account</button>
            </div>
        </form>`;
}

view.addEventListener('submit', e => {
    if (e.target.id !== 'auth') return;
    e.preventDefault();
    const f = new FormData(e.target);
    signIn(f.get('email').trim(), f.get('password'));
});

function pushSoon() {
    if (!sb || !user) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(pushState, 1200);
}

async function pushState() {
    if (!sb || !user) return;
    const { error } = await sb.from('nyx_state').upsert({
        user_id: user.id,
        data: { playlists: allPl },
        updated: plUpdated
    });
    if (error) console.error('Could not save playlists', error);
}

async function pullState() {
    if (!sb || !user) return;
    if (!plUpdated && allPl.length) {
        plUpdated = Date.now();
        localStorage.setItem('nyx.plUpdated', String(plUpdated));
    }
    const { data, error } = await sb.from('nyx_state').select('data, updated').maybeSingle();
    if (error) return console.error('Could not load playlists', error);
    const remoteAt = data ? Number(data.updated) : 0;
    if (remoteAt > plUpdated) {
        allPl = (data.data && data.data.playlists) || [];
        plUpdated = remoteAt;
        localStorage.setItem('nyx.plUpdated', String(plUpdated));
        savePl(false);
        if (openPl && !allPl.some(p => p.id === openPl)) openPl = null;
        if (activeView === 'playlists' || activeView === 'settings') show(activeView);
    } else if (plUpdated > remoteAt) {
        await pushState();
    }
}

document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncAll(false);
});

function say(msg) {
    syncMsg = msg;
    const el = document.getElementById('syncs');
    if (el) el.textContent = msg;
}

function markDeleted(id) {
    if (!pendingDel.includes(id)) pendingDel.push(id);
    localStorage.setItem('nyx.del', JSON.stringify(pendingDel));
}

async function dropLocal(t, touch = true) {
    await deleteSong(t.id);
    songs = songs.filter(x => x.id !== t.id);
    allPl.forEach(p => { p.ids = p.ids.filter(id => id !== t.id); });
    savePl(touch);
    queue = queue.filter(id => id !== t.id);
    if (source) source = source.filter(id => id !== t.id);
    if (current && current.id === t.id) {
        if (audio.src) URL.revokeObjectURL(audio.src);
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        current = null;
        queue = [];
        qi = -1;
        localStorage.removeItem('nyx.session');
    } else {
        qi = current ? queue.indexOf(current.id) : -1;
    }
    if (t.cover) URL.revokeObjectURL(t.cover);
}

async function removeSong(t) {
    const cloud = user && t.synced;
    if (!confirm(`Delete “${t.title}” from your library${cloud ? ' and from the cloud' : ''}? This can't be undone.`)) return;
    if (t.synced) markDeleted(t.id);
    await dropLocal(t);
    toast('Song deleted');
    show(activeView);
    if (user) syncSongs();
}

async function syncSongs(manual) {
    if (!sb || !user) return;
    if (syncing) { syncAgain = true; return; }
    syncing = true;
    let fail = 0, changed = false, lastErr = '';
    try {
        say('Syncing…');
        const bucket = sb.storage.from('music');
        const { data: rows, error } = await sb.from('songs').select('*');
        if (error) throw error;
        const remote = new Map(rows.map(r => [r.id, r]));
        const todo = [...pendingDel];
        const done = [];
        for (const id of todo) {
            const r = remote.get(id);
            if (r) {
                const { error: d1 } = await bucket.remove([r.path]);
                const { data: gone, error: d2 } = await sb.from('songs').delete().eq('id', id).select('id');
                if (d1 || d2 || !gone || !gone.length) {
                    fail++;
                    lastErr = (d1 || d2 || { message: 'Could not delete from the cloud' }).message;
                    console.error('Cloud delete failed', d1, d2, gone);
                    continue;
                }
                remote.delete(id);
            }
            done.push(id);
        }
        pendingDel = pendingDel.filter(id => !done.includes(id));
        localStorage.setItem('nyx.del', JSON.stringify(pendingDel));

        for (const t of songs.filter(t => t.synced && !remote.has(t.id))) {
            await dropLocal(t, false);
            changed = true;
        }

        for (const t of songs) {
            if (!t.synced && remote.has(t.id)) { t.synced = true; await saveSong(t); }
        }

        const remoteKeys = new Set([...remote.values()].map(r => r.sig));
        const up = songs.filter(t => !t.synced && !remoteKeys.has(t.key));
        let n = 0;
        for (const t of up) {
            say(`Uploading ${++n} of ${up.length}…`);
            const path = `${user.id}/${t.id}`;
            const { error: e1 } = await bucket.upload(path, t.file, {
                upsert: true,
                contentType: t.file.type || 'audio/mpeg'
            });
            if (e1) { fail++; lastErr = e1.message; console.error(e1); continue; }
            const { error: e2 } = await sb.from('songs').upsert({
                id: t.id,
                user_id: user.id,
                title: t.title,
                artist: t.artist,
                album: t.album,
                ext: t.ext || ((t.file.name || '').split('.').pop() || '').toUpperCase(),
                sig: t.key,
                duration: t.duration,
                size: t.file.size,
                added: t.added,
                path
            });
            if (e2) { fail++; lastErr = e2.message; console.error(e2); continue; }
            t.synced = true;
            await saveSong(t);
        }

        const down = [...remote.values()].filter(r =>
            !pendingDel.includes(r.id) && !songs.some(t => t.id === r.id || t.key === r.sig));
        n = 0;
        for (const r of down) {
            if (pendingDel.includes(r.id)) continue;
            say(`Downloading ${++n} of ${down.length}…`);
            const { data: blob, error: e3 } = await bucket.download(r.path);
            if (e3) { fail++; lastErr = e3.message; console.error(e3); continue; }
            const tags = await readTags(blob);
            const coverBlob = tags.picture
                ? new Blob([new Uint8Array(tags.picture.data)], { type: tags.picture.format || 'image/jpeg' })
                : null;
            const track = {
                id: r.id, key: r.sig, file: blob,
                title: r.title, artist: r.artist || 'Unknown artist', album: r.album || 'Singles',
                ext: r.ext, duration: r.duration, size: r.size, added: r.added,
                coverBlob, cover: coverBlob ? URL.createObjectURL(coverBlob) : '',
                synced: true
            };
            await saveSong(track);
            songs.push(track);
            changed = true;
        }
        songs.sort((a, b) => a.added - b.added);

        const when = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
        say(fail
            ? `Synced with ${fail} problem${fail > 1 ? 's' : ''} at ${when}. ${lastErr}`
            : `Synced at ${when}`);
        if (manual) toast(fail ? 'Sync finished with some problems' : 'Library synced');
        if (changed && activeView !== 'search') show(activeView);
    } catch (err) {
        console.error(err);
        say('Sync failed: ' + (err.message || 'check your connection'));
        if (manual) toast('Sync failed', 4000);
    } finally {
        syncing = false;
        if (syncAgain) {
            syncAgain = false
            syncSongs()
        }
    }
}

async function syncAll(manual) {
    await pullState();
    await syncSongs(manual);
}

let angle = 0;
let lastFrame = 0;
let scrubbed = false;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

function turnRecord() {
    const v = document.querySelector('.vinyl');
    if (v) v.style.transform = `rotate(${angle}deg)`;
}

function spin(now) {
    const passed = Math.min(now - lastFrame, 100);
    lastFrame = now;
    if (isPlaying() && !drag && !calm.matches) {
        angle = (angle + passed * 0.15) % 360;
    }
    turnRecord();
    paintHue(now)
    requestAnimationFrame(spin);
}
requestAnimationFrame(spin);

function pointerAngle(e, box) {
    const x = e.clientX - (box.left + box.width / 2);
    const y = e.clientY - (box.top + box.height / 2);
    return Math.atan2(y, x) * 180 / Math.PI;
}

view.addEventListener('pointerdown', e => {
    const v = e.target.closest('.vinyl');
    if (!v || e.button !== 0) return;
    scrubbed = false;
    const box = v.getBoundingClientRect();
    drag = { box, last: pointerAngle(e, box), moved: 0 };
});

window.addEventListener('pointermove', e => {
    if (!drag) return;
    const a = pointerAngle(e, drag.box);
    const delta = ((a - drag.last + 540) % 360) - 180;
    drag.last = a;
    drag.moved += Math.abs(delta);
    angle += delta;
    if (drag.moved < 6) return;
    scrubbed = true;
    if (audio.duration) {
        const t = audio.currentTime + delta / 360 * 10;
        audio.currentTime = Math.min(audio.duration, Math.max(0, t));
        updateProgress();
    }
});

const endDrag = () => { drag = null; };
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);

view.addEventListener('click', e => {
    if (scrubbed && e.target.closest('.vinyl')) e.stopPropagation();
    scrubbed = false;
}, true);

document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b && e.detail) b.blur();
});

document.addEventListener('keydown', e => {
    if (e.code !== 'Space' || e.repeat) return;
    if (e.target.closest('input, textarea, button, a, dialog')) return;
    e.preventDefault();
    if (!audio.src) return picker.click();
    audio.paused ? audio.play() : audio.pause();
});

const HUES = { periwinkle: 252, rose: 338, sage: 148 };
let hue = HUES[opts.accent] || 252;
let shownHue = null;
let lastHue = 0;
const phone = matchMedia('(max-width: 768px)');   

function paintHue(now) {
       if (now - lastHue < (phone.matches ? 200 : 50)) return; 
    const passed = Math.min(now - lastHue, 250);            
    lastHue = now;

    if (rgbMode === 'off') {
        hue = HUES[opts.accent] || 252;
    } else if (isPlaying() && !calm.matches) {
        hue = (hue + passed * 0.02) % 360;
    }

    const value = Math.round(hue);
    if (value === shownHue) return;
    shownHue = value;
    document.documentElement.style.setProperty('--hue', value);
}

async function start() {
    applyAccent();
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
    try {
        const p = JSON.parse(localStorage.getItem('nyx.prefs')) || {};
        shuffleOn = !!p.shuffleOn;
        repeatMode = p.repeatMode || 0;
    } catch { }
    restore();
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
    const v = parseFloat(localStorage.getItem('nyx.vol'));
    audio.volume = isNaN(v) ? 0.8 : Math.min(1, Math.max(0, v));
    show('listen');
    initCloud();
}

document.querySelector('.brand').addEventListener('click', e => {
    e.preventDefault();
    show('listen');
});

start();