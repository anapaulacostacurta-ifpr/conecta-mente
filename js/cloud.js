(async () => {
    if (!window.firebaseConfig)
        return;
    window.cloudMode = true;
    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js');
    const { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js');
    const { getFirestore, doc, getDoc, setDoc, collection, getDocs, writeBatch, deleteDoc } = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js');
    const app = initializeApp(firebaseConfig), auth = getAuth(app), fs = getFirestore(app);
    let ready = false, timer;
    const ref = (...p) => doc(fs, ...p);
    const get = async (...p) => (await getDoc(ref(...p))).data();
    const fields = { Hoje: ['focus', 'energy', 'mood', 'tasks'], Corpo: ['water', 'sleep', 'sleepQuality', 'food', 'foodNote', 'movement', 'minutes'], Telas: ['screenWork', 'screenLeisure', 'screenFeel', 'screenReflection'], Alma: ['soul', 'reflection'] };
    const keys = { Ideias: ['ideas', 'connections'], Projetos: ['projects'], Alma: ['achievements'], Perfil: ['prefs'] };
    function status(t) {
        document.getElementById('view').textContent = t;
    }
    window.cloudPhotoWrite = async (d, k, value) => {
        if (!ready || !allowed("Corpo") || auth.currentUser?.uid !== current)
            throw Error("Sem acesso");
        const r = ref("userData", current, "photos", d + "_" + k);
        if (value)
            await setDoc(r, { date: d, kind: k, image: value });
        else
            await deleteDoc(r);
    };
    window.cloudPhotoRead = async (d, k) => {
        if (!ready || !allowed("Corpo"))
            return null;
        return (await get("userData", current, "photos", d + "_" + k))?.image || null;
    };
    window.cloudLogout = () => {
        clearTimeout(timer);
        ready = false;
        return signOut(auth);
    };
    window.cloudSave = () => {
        if (!ready)
            return;
        clearTimeout(timer);
        const owner = current;
        timer = setTimeout(async () => {
            if (!ready || current !== owner || auth.currentUser?.uid !== owner)
                return;
            try {
                const batch = writeBatch(fs);
                for (const m of [...Object.keys(fields), ...Object.keys(keys)].filter((v, i, a) => a.indexOf(v) === i && allowed(v))) {
                    let data = {};
                    for (const k of keys[m] || [])
                        data[k] = db[k];
                    if (fields[m])
                        data.days = Object.fromEntries(Object.entries(db.days).map(([d, v]) => [d, Object.fromEntries(fields[m].filter(k => v[k] !== undefined).map(k => [k, v[k]]))]));
                    batch.set(ref('userData', current, 'modules', m), data);
                }
                await batch.commit();
            }
            catch (e) {
                alert('Falha ao salvar: ' + e.code);
            }
        }, 500);
    };
    window.cloudAdminSave = async () => {
        try {
            normalizeAccess();
            let batch = writeBatch(fs);
            batch.set(ref('settings', 'access'), { groups, globalModules });
            for (const u of users.filter(u => u.id !== current)) {
                const effective = [...new Set([...u.modules, ...groups.filter(g => (u.groups || []).includes(g.id)).flatMap(g => g.modules)])];
                batch.set(ref('permissions', u.id), { modules: u.modules, groups: u.groups || [], status: u.status || 'pending', effective });
            }
            batch.set(ref('audit', crypto.randomUUID()), { ...audit[0], actor: current });
            await batch.commit();
        }
        catch (e) {
            alert('Alteração não confirmada: ' + e.code);
        }
    };
    onAuthStateChanged(auth, async (u) => {
        ready = false;
        clearTimeout(timer);
        document.getElementById('dateBar').hidden = true;
        document.getElementById('nav').innerHTML = '';
        document.getElementById('switcher').innerHTML = '';
        if (!u) {
            window.cloudAdmin = false;
            db = { days: {}, ideas: [], projects: [], connections: [], achievements: [], prefs: {} };
            document.getElementById('view').innerHTML = '<section><h2>Bem-vindo</h2><button id="login">Entrar com Google</button></section>';
            document.getElementById('login').onclick = () => signInWithPopup(auth, new GoogleAuthProvider()).catch(e => status(e.code));
            return;
        }
        try {
            current = u.uid;
            selectedDate = today();
            window.cloudAdmin = (await get('admins', current))?.enabled === true;
            if (!(await get('users', current)))
                await setDoc(ref('users', current), { name: u.displayName || '', email: u.email || '' });
            let p = await get('permissions', current);
            if (!p) {
                await setDoc(ref('permissions', current), { status: 'pending', modules: [], groups: [], effective: [] });
                p = { status: 'pending', modules: [], groups: [] };
            }
            let settings = await get('settings', 'access');
            groups = settings?.groups || [];
            globalModules = settings?.globalModules ?? [];
            users = [{ id: current, name: u.displayName, ...p }];
            if (isAdmin()) {
                users = await Promise.all((await getDocs(collection(fs, 'users'))).docs.map(async (d) => ({ id: d.id, ...d.data(), ...(await get('permissions', d.id) || { status: 'pending', modules: [], groups: [] }) })));
                audit = (await getDocs(collection(fs, 'audit'))).docs.map(d => d.data()).sort((a, b) => b.date.localeCompare(a.date));
            }
            normalizeAccess();
            db = { days: {}, ideas: [], projects: [], connections: [], achievements: [], prefs: { name: u.displayName || '', role: 'Pessoal', waterGoal: 0 } };
            for (const m of allModules.filter(allowed)) {
                const data = await get('userData', current, 'modules', m);
                if (!data)
                    continue;
                for (const k of keys[m] || [])
                    if (data[k] !== undefined)
                        db[k] = data[k];
                for (const [d, v] of Object.entries(data.days || {}))
                    Object.assign(db.days[d] ??= { water: 0, tasks: [], soul: [] }, v);
            }
            tab = activeUser() ? 'Hoje' : 'Perfil';
            ready = true;
            render();
        }
        catch (e) {
            status('Falha de configuração: ' + e.code);
        }
    });
})().catch(e => {
    document.getElementById('view').textContent = 'Firebase indisponível: ' + e.message;
});
