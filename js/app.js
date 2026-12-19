function render() {
    if (!allowed(tab))
        tab = 'Perfil';
    document.getElementById('switcher').innerHTML = window.cloudMode ? '<button onclick="cloudLogout()">Sair</button>' : `<label for="demoUser">Simular usuário (sem login real)</label><select id="demoUser" onchange="switchUser(this.value)">${users.map(u => `<option value="${u.id}" ${current === u.id ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select>`;
    document.getElementById('nav').innerHTML = [...allModules, 'Administração'].filter(allowed).map(t => `<button class="${t === tab ? 'active' : ''}" onclick="go('${t}')">${t}</button>`).join('');
    document.getElementById('view').innerHTML = modules[tab](day());
    const bar = document.getElementById('dateBar');
    bar.hidden = !['Hoje', 'Corpo', 'Telas', 'Alma'].includes(tab);
    bar.innerHTML = bar.hidden ? '' : `<label for="recordDate">Data do registro</label><div class="row"><input id="recordDate" type="date" max="${today()}" value="${date()}" onchange="selectDate(this.value)"><button onclick="selectDate(today())">Hoje</button></div>`;
    closeMenu();
}
if (!window.firebaseConfig)
    render();
function closeMenu() {
    document.getElementById("nav").classList.remove("open");
    document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
}
function toggleMenu() {
    const open = document.getElementById("nav").classList.toggle("open");
    document.getElementById("menuToggle").setAttribute("aria-expanded", String(open));
}
