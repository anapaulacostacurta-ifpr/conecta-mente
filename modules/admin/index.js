modules['Administração'] = () => {
    normalizeAccess();
    return `<section><h2>Portal administrativo</h2><p>${window.cloudMode ? 'Gerenciamento de acesso em nuvem' : 'Simulação local — use dados fictícios'}</p>${window.cloudMode ? '' : '<input id="newUser" placeholder="Nome de teste"><button onclick="addUser()">Criar usuário</button>'}<h3>Usuários cadastrados (${users.length})</h3><p>Os usuários aparecem após o primeiro login com Google. Sua própria conta administrativa possui acesso integral.</p><div class="item"><strong>${esc(users.find(u => u.id === current)?.name || "Administradora")}</strong> · Administradora atual</div>${users.filter(u => u.id !== current).length ? '<p>Gerencie os demais usuários na seção abaixo.</p>' : '<p>Nenhum outro usuário cadastrado. Peça que uma segunda conta faça login.</p>'}<h3>Turmas</h3><input id="groupName" placeholder="Nome da turma"><button onclick="addGroup()">Criar turma</button>${groups.map((g, i) => `<div class="item"><strong>${esc(g.name)}</strong>${allModules.filter(t => t !== 'Perfil').map(t => `<label><input type="checkbox" ${g.modules.includes(t) ? 'checked' : ''} onchange="groupGrant(${i},'${t}',this.checked)"> ${t}</label>`).join('')}</div>`).join('')}<h3>Disponibilidade global</h3>${allModules.filter(t => t !== 'Perfil').map(t => `<label><input type="checkbox" ${globalModules.includes(t) ? 'checked' : ''} onchange="globalGrant('${t}',this.checked)"> ${t}</label>`).join('')}</section><section><h3>Gerenciar usuários e permissões</h3><p>Permissões individuais e por turma são cumulativas.</p></section>${users.filter(u => u.id !== current).map((u, i) => `<section><h3>${esc(u.name)}</h3><p>${esc(u.email || '')}</p><label>Situação<select onchange="userStatus('${esc(u.id)}',this.value)">${['pending', 'active', 'suspended'].map(s => `<option value="${s}" ${(u.status || 'active') === s ? 'selected' : ''}>${({ pending: 'Pendente', active: 'Ativo', suspended: 'Suspenso' })[s]}</option>`).join('')}</select></label>${allModules.filter(t => t !== 'Perfil').map(t => `<label><input type="checkbox" ${u.modules.includes(t) ? 'checked' : ''} onchange="grant('${esc(u.id)}','${t}',this.checked)"> ${t}</label>`).join('')}<h4>Turmas</h4>${groups.map(g => `<label><input type="checkbox" ${(u.groups || []).includes(g.id) ? 'checked' : ''} onchange="membership('${esc(u.id)}','${g.id}',this.checked)"> ${esc(g.name)}</label>`).join('')}</section>`).join('')}<section><h3>Histórico administrativo</h3>${audit.slice(0, 30).map(a => `<p>${esc(a.date)} — ${esc(a.action)}</p>`).join('')}</section>`;
};
function change(a) {
    record(a);
    adminSave();
    render();
}
function toggle(a, t, on) {
    a = Array.isArray(a) ? a : [];
    return on ? [...new Set([...a, t])] : a.filter(x => x !== t);
}
function addUser() {
    if (!isAdmin() || window.cloudMode)
        return;
    let name = document.getElementById('newUser').value.trim();
    if (name) {
        users.push({ id: 'u' + Date.now(), name, modules: [], status: 'pending', groups: [] });
        change('Cadastro de teste');
    }
}
function grant(id, t, on) {
    if (!isAdmin())
        return;
    let u = users.find(x => x.id === id);
    u.modules = toggle(u.modules, t, on);
    change('Permissão ' + t + ' — ' + u.name);
}
function userStatus(id, s) {
    if (!isAdmin())
        return;
    let u = users.find(x => x.id === id);
    u.status = s;
    change('Situação ' + s + ' — ' + u.name);
}
function addGroup() {
    if (!isAdmin())
        return;
    let name = document.getElementById('groupName').value.trim();
    if (name) {
        groups.push({ id: 'g' + Date.now(), name, modules: [] });
        change('Turma criada: ' + name);
    }
}
function groupGrant(i, t, on) {
    if (!isAdmin())
        return;
    groups[i].modules = toggle(groups[i].modules, t, on);
    change('Permissão de turma: ' + t);
}
function membership(id, g, on) {
    if (!isAdmin())
        return;
    let u = users.find(x => x.id === id);
    u.groups = toggle(u.groups || [], g, on);
    change('Turma de ' + u.name);
}
function globalGrant(t, on) {
    if (!isAdmin())
        return;
    globalModules = toggle(globalModules, t, on);
    change('Disponibilidade global: ' + t);
}
