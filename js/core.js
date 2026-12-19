const base = 'conectamente-v03-';
const allModules = ['Hoje', 'Ideias', 'Projetos', 'Corpo', 'Telas', 'Alma', 'Jardim', 'Descobertas', 'Perfil'];
const read = (k, f) => {
    try {
        return JSON.parse(localStorage.getItem(k)) ?? f;
    }
    catch {
        return f;
    }
};
let users = read(base + 'users', [{ id: 'admin', name: 'Administradora (demo)', modules: allModules }, { id: 'student', name: 'Estudante (demo)', modules: ['Hoje', 'Ideias', 'Projetos', 'Perfil'] }]);
let current = 'admin', key, db;
function load() {
    key = base + current;
    db = read(key, { days: {}, ideas: [], projects: [], connections: [], achievements: [], prefs: { name: '', role: 'Pessoal', waterGoal: 0 } });
}
load();
const allowed = t => t === 'Administração' ? isAdmin() : t === 'Perfil' || (activeUser() && (isAdmin() || effectiveModules().includes(t)));
const modules = {};
function switchUser(id) {
    if (!users.some(u => u.id === id))
        return;
    current = id;
    selectedDate = today();
    load();
    tab = 'Perfil';
    render();
}
function persistUsers() {
    localStorage.setItem(base + 'users', JSON.stringify(users));
}
let tab = 'Hoje';
const tabs = ['Hoje', 'Ideias', 'Projetos', 'Corpo', 'Telas', 'Alma', 'Jardim', 'Descobertas', 'Perfil'];
const today = () => {
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
};
let selectedDate = today();
const date = () => selectedDate;
function selectDate(v) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(v) && v <= today()) {
        selectedDate = v;
        render();
    }
}
;
const day = () => db.days[date()] ??= ({ water: 0, tasks: [], soul: [] });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function save() {
    if (window.cloudMode) {
        window.cloudSave?.();
        return;
    }
    try {
        localStorage.setItem(key, JSON.stringify(db));
    }
    catch {
    }
}
function set(k, v) {
    day()[k] = v;
    save();
}
function choose(k, v) {
    set(k, v);
    render();
}
function go(t) {
    if (allowed(t)) {
        tab = t;
        render();
    }
}
function resetData() {
    if (window.cloudMode) {
        alert('Exclusão em nuvem não disponível nesta prévia.');
        return;
    }
    if (confirm('Apagar todos os registros desta demonstração?')) {
        localStorage.removeItem(key);
        location.reload();
    }
}
const chips = (k, values) => `<div class="chips">${values.map(v => `<button class="${day()[k] === v ? 'active' : ''}" onclick="choose('${k}','${v}')">${v}</button>`).join('')}</div>`;
const field = (k, label, type = 'text', extra = '') => `<label for="${k}">${label}</label><input id="${k}" type="${type}" ${extra} value="${esc(day()[k])}" oninput="set('${k}',this.value)">`;
const area = (k, label) => `<label for="${k}">${label}</label><textarea id="${k}" oninput="set('${k}',this.value)">${esc(day()[k])}</textarea>`;
function addIdea() {
    let t = document.getElementById('newIdea').value.trim();
    if (!t)
        return;
    db.ideas.push({ id: Date.now(), text: t, status: 'Guardada', kind: document.getElementById('kind').value });
    save();
    render();
}
function addProject() {
    let n = document.getElementById('pn').value.trim();
    if (!n)
        return;
    db.projects.push({ id: Date.now(), name: n, goal: document.getElementById('pg').value, criteria: document.getElementById('pc').value, next: document.getElementById('pa').value, status: 'Em andamento', version: '0.1', future: '' });
    save();
    render();
}
function updateProject(i, k, v) {
    db.projects[i][k] = v;
    save();
}
function addTask() {
    let v = document.getElementById('task').value.trim();
    if (v) {
        day().tasks.push({ text: v, done: false });
        save();
        render();
    }
}
function addAchievement() {
    let v = document.getElementById('ach').value.trim();
    if (v) {
        db.achievements.push({ text: v, date: date() });
        save();
        render();
    }
}
function linkIdeas() {
    let a = +document.getElementById('from').value, b = +document.getElementById('to').value;
    if (a !== b && !db.connections.some(x => x.a === a && x.b === b)) {
        db.connections.push({ a, b });
        save();
        render();
    }
}
let groups = read(base + 'groups', []), audit = read(base + 'audit', []), globalModules = read(base + 'global', allModules);
function isAdmin() {
    return window.cloudMode ? window.cloudAdmin === true : current === 'admin';
}
function activeUser() {
    return isAdmin() || ['active', undefined].includes(users.find(u => u.id === current)?.status);
}
function effectiveModules() {
    let u = users.find(u => u.id === current);
    return [...new Set([...(u?.modules || []), ...groups.filter(g => (u?.groups || []).includes(g.id)).flatMap(g => moduleList(g.modules))])].filter(t => moduleList(globalModules).includes(t));
}
function record(action) {
    audit.unshift({ action, date: new Date().toISOString() });
    if (!window.cloudMode)
        localStorage.setItem(base + 'audit', JSON.stringify(audit));
}
function adminSave() {
    if (window.cloudMode) {
        window.cloudAdminSave?.();
        return;
    }
    persistUsers();
    localStorage.setItem(base + 'groups', JSON.stringify(groups));
    localStorage.setItem(base + 'global', JSON.stringify(globalModules));
}
// Normalize legacy or incomplete permission records; invalid values grant nothing.
function moduleList(value) {
    return Array.isArray(value) ? [...new Set(value.filter(v => allModules.includes(v)))] : [];
}
function groupList(value) {
    return Array.isArray(value) ? value.filter(v => typeof v === 'string') : [];
}
function normalizeAccess() {
    users = (Array.isArray(users) ? users : []).filter(u => u && typeof u.id === 'string').map(u => ({ ...u, modules: moduleList(u.modules), groups: groupList(u.groups), status: ['active', 'pending', 'suspended'].includes(u.status) ? u.status : 'pending' }));
    groups = (Array.isArray(groups) ? groups : []).filter(g => g && typeof g.id === 'string').map(g => ({ ...g, modules: moduleList(g.modules) }));
    globalModules = moduleList(globalModules);
}
function waterPanel(d) {
    const n = Number(d.water) || 0;
    const count = Math.min(24, Math.max(8, Math.ceil(n / 250), Math.ceil((Number(db.prefs.waterGoal) || 0) / 250)));
    return `<div class="big">${n} ml</div><div class="cups">${Array.from({ length: count }, (_, i) => `<button class="cup ${n >= (i + 1) * 250 ? 'filled' : ''}" aria-label="Registrar ${(i + 1) * 250} ml" aria-pressed="${n >= (i + 1) * 250}" onclick="choose('water',${(i + 1) * 250})"><svg viewBox="0 0 32 42" aria-hidden="true"><path d="M4 4 L8 37 Q16 40 24 37 L28 4 Z"/></svg><small>${(i + 1) * 250}</small></button>`).join('')}</div><div class="row"><button onclick="choose('water',Math.max(0,(Number(day().water)||0)-250))">− 250 ml</button><button onclick="choose('water',(Number(day().water)||0)+250)">+ 250 ml</button></div>`;
}
function photoPanel(k, d) {
    return `<div class="photo"><label for="${k}">Foto opcional (uma por dia)</label><input id="${k}" type="file" accept="image/jpeg,image/png,image/webp" onchange="uploadPhoto('${k}',this)"><button onclick="showPhoto('${k}')">Ver foto salva</button><button onclick="removePhoto('${k}')">Remover foto</button><p id="${k}Status" role="status"></p><img id="${k}Preview" alt="Foto do registro" hidden></div>`;
}
function photoStatus(k, msg) {
    const el = document.getElementById(k + 'Status');
    if (el)
        el.textContent = msg;
}
async function compressPhoto(file) {
    if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 15000000)
        throw Error('Escolha uma imagem JPEG, PNG ou WebP de até 15 MB.');
    const bitmap = await createImageBitmap(file);
    try {
        const canvas = document.createElement('canvas');
        for (const max of [800, 600, 400, 240]) {
            const ratio = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
            canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
            canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            const value = canvas.toDataURL('image/jpeg', 0.65);
            if (value.length <= 180000)
                return value;
        }
        throw Error('Imagem muito grande.');
    }
    finally {
        bitmap.close();
    }
}
async function uploadPhoto(k, input) {
    const owner = current, d = date(), file = input.files[0];
    if (!file)
        return;
    try {
        photoStatus(k, 'Preparando foto…');
        const value = await compressPhoto(file);
        if (owner !== current || d !== date() || !allowed('Corpo'))
            throw Error('Registro alterado. Tente novamente.');
        if (window.cloudMode)
            await cloudPhotoWrite(d, k, value);
        else
            localStorage.setItem(base + owner + '-photo-' + d + '-' + k, value);
        if (owner === current && d === date()) {
            photoStatus(k, 'Foto salva.');
            displayPhoto(k, value);
        }
    }
    catch (e) {
        photoStatus(k, e.message);
    }
}
function displayPhoto(k, value) {
    const img = document.getElementById(k + 'Preview');
    if (img) {
        img.hidden = !value;
        if (value)
            img.src = value;
        else
            img.removeAttribute('src');
    }
}
async function showPhoto(k) {
    const owner = current, d = date();
    try {
        const value = window.cloudMode ? await cloudPhotoRead(d, k) : localStorage.getItem(base + owner + '-photo-' + d + '-' + k);
        if (owner === current && d === date()) {
            displayPhoto(k, value);
            photoStatus(k, value ? 'Foto registrada.' : 'Nenhuma foto nesta data.');
        }
    }
    catch (e) {
        photoStatus(k, e.message);
    }
}
async function removePhoto(k) {
    if (!confirm('Remover a foto desta data?'))
        return;
    const owner = current, d = date();
    try {
        if (window.cloudMode)
            await cloudPhotoWrite(d, k, null);
        else
            localStorage.removeItem(base + owner + '-photo-' + d + '-' + k);
        if (owner === current && d === date()) {
            displayPhoto(k, null);
            photoStatus(k, 'Foto removida.');
        }
    }
    catch (e) {
        photoStatus(k, e.message);
    }
}
