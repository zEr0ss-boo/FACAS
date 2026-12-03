const container = document.getElementById('conteudo-perfil');
const tituloJanela = document.getElementById('titulo-janela-principal');
const listaPendentes = document.getElementById('lista-pendentes');
const btnFecharJanela = document.getElementById('btn-fechar-sessao');
const modal = document.getElementById('modal-aprovacao');

function getSessaoFuncionario() {
    const sessao = JSON.parse(localStorage.getItem('contaLogada'));
    return (sessao && sessao.tipo === 'funcionario') ? sessao.conta : null;
}

function encerrarSessao() {
    localStorage.removeItem('contaLogada');
    location.reload();
}

btnFecharJanela.addEventListener('click', encerrarSessao);
document.getElementById('fechar-modal').addEventListener('click', () => modal.classList.add('oculto'));

// ==========================================
// CONTROLE DAS ABAS (Crachá vs Salas Restritas)
// ==========================================
document.querySelectorAll('.nav-item[data-aba]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const func = getSessaoFuncionario();
        if (!func) {
            alert('Acesso restrito! Autentique-se como funcionário primeiro.');
            return;
        }

        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('ativo'));
        link.classList.add('ativo');

        const aba = link.dataset.aba;
        if (aba === 'cracha') {
            tituloJanela.textContent = '🪪 Credencial_Funcionario.sys';
            renderizarCracha(func);
        } else if (aba === 'salas') {
            tituloJanela.textContent = '🚪 Salas_Restritas.db [NÍVEL FUNCIONÁRIO]';
            renderizarAbaSalas(func);
        }
    });
});

// ==========================================
// ABA 1: MEU CRACHÁ
// ==========================================
function renderizarCracha(func) {
    const foto = func.foto || 'scorpi2.jpg';

    container.innerHTML = `
        <div class="perfil">
            <div class="container-camadas">
                <img src="${foto}" alt="Foto de ${func.Nome}" class="png-base">
                <img src="render msn.png" class="png-transparente" alt="">
            </div>

            <div class="nomeEafins">
                <h2>${func.Nome}</h2>
                <span class="badge-cargo">${func.profissao} • REG #${func.registroProf}</span>

                <div class="descricao-status">
                    <table>
                        <tr><th>Departamento</th><td>${func.nomeDepartamento || 'Setor ID ' + func.idDepartamento}</td></tr>
                        <tr><th>Formação</th><td>${func.formacao}</td></tr>
                        <tr><th>E-mail</th><td>${func.Email}</td></tr>
                        <tr><th>Telefone</th><td>${func.Telefone}</td></tr>
                        <tr><th>CPF</th><td>${func.CPF}</td></tr>
                        <tr><th>Salário</th><td>R$ ${Number(func.salario).toFixed(2)}</td></tr>
                    </table>
                </div>

                <button id="btn-sair" class="btn-logout">Encerrar Sessão</button>
            </div>
        </div>
    `;

    document.getElementById('btn-sair').addEventListener('click', encerrarSessao);
}

// ==========================================
// ABA 2: SALAS DE CONTENÇÃO (Exclusivo Funcionários)
// ==========================================
async function renderizarAbaSalas(funcLogado) {
    container.innerHTML = `
        <div class="secao-interna">
            <span class="tag-restrito">🔒 ACESSO RESTRITO A FUNCIONÁRIOS</span>
            <h2>Salas de Contenção</h2>
            <p style="font-size: 13px; color: #94a3b8;">Atribua anomalias catalogadas a câmaras de contenção e responsáveis.</p>

            <form id="form-nova-sala" class="form-corporativo">
                <h3>+ Registrar Nova Sala de Contenção</h3>
                <div class="form-grid-2">
                    <select id="sala-anomalia" required><option value="">Carregando anomalias...</option></select>
                    <select id="sala-classe" required><option value="">Carregando classes...</option></select>
                    <select id="sala-funcionario" required><option value="">Carregando funcionários...</option></select>
                    <select id="sala-departamento" required><option value="">Carregando departamentos...</option></select>
                </div>
                <textarea id="sala-desc" rows="2" placeholder="Localização física, medidas de segurança e observações da sala..." required></textarea>
                <button type="submit" class="btn-salvar-corp">Registrar Sala</button>
            </form>

            <h3>Catálogo Confidencial de Salas</h3>
            <div id="grid-salas" class="grid-catalogo-interno">
                <p>Carregando salas...</p>
            </div>
        </div>
    `;

    const [anomalias, classes, funcionarios, departamentos] = await Promise.all([
        fetch('/api/anomalias').then(r => r.json()),
        fetch('/api/classes').then(r => r.json()),
        fetch('/api/funcionarios').then(r => r.json()),
        fetch('/api/departamentos').then(r => r.json())
    ]);

    const selAnomalia = document.getElementById('sala-anomalia');
    selAnomalia.innerHTML = '<option value="">Selecione a Anomalia...</option>' +
        anomalias.map(a => `<option value="${a.idAnomalia}">#FACAS-${a.idAnomalia} - ${a.Nome}</option>`).join('');

    const selClasse = document.getElementById('sala-classe');
    selClasse.innerHTML = '<option value="">Selecione a Classe...</option>' +
        classes.map(c => `<option value="${c.idclasseContensao}">${c.Nome}</option>`).join('');

    const selFunc = document.getElementById('sala-funcionario');
    selFunc.innerHTML = '<option value="">Responsável...</option>' +
        funcionarios.map(f => `<option value="${f.idFuncionario}" ${f.idFuncionario == funcLogado.idFuncionario ? 'selected' : ''}>${f.Nome}</option>`).join('');

    const selDep = document.getElementById('sala-departamento');
    selDep.innerHTML = '<option value="">Departamento...</option>' +
        departamentos.map(d => `<option value="${d.idDepartamento}" ${d.idDepartamento == funcLogado.idDepartamento ? 'selected' : ''}>${d.Nome}</option>`).join('');

    document.getElementById('form-nova-sala').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            idAnomalia: selAnomalia.value,
            idclasseContensao: selClasse.value,
            idFuncionario: selFunc.value,
            idDepartamento: selDep.value,
            Descricao: document.getElementById('sala-desc').value
        };

        const resp = await fetch('/api/salas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const dados = await resp.json();
        if (!resp.ok) return alert(dados.detalhe || dados.erro);

        alert('Sala de contenção registrada com sucesso!');
        renderizarAbaSalas(funcLogado);
    });

    const salas = await fetch('/api/salas').then(r => r.json());
    const grid = document.getElementById('grid-salas');

    if (salas.length === 0) {
        grid.innerHTML = '<p style="font-size: 12px; color: #94a3b8;">Nenhuma sala registrada ainda.</p>';
        return;
    }

    grid.innerHTML = '';
    salas.forEach(s => {
        grid.innerHTML += `
            <div class="card-interno">
                <span class="tag-restrito">SALA #${s.idSala} • ${s.nomeClasse || 'Classe ' + s.idclasseContensao}</span>
                <h4>Anomalia: ${s.nomeAnomalia || '#' + s.idAnomalia}</h4>
                <p>${s.Descricao}</p>
                <p style="font-size: 11px; color: #94a3b8; margin-top: 8px;">
                    <strong>Resp.:</strong> ${s.nomeFuncionario || 'ID ' + s.idFuncionario}<br>
                    <strong>Setor:</strong> ${s.nomeDepartamento || 'ID ' + s.idDepartamento}
                </p>
            </div>
        `;
    });
}

// ==========================================
// ITENS PENDENTES E MODAL DE APROVAÇÃO
// ==========================================
async function carregarPendentes() {
    try {
        const resp = await fetch('/api/pendentes');
        const pendentes = await resp.json();

        if (pendentes.length === 0) {
            listaPendentes.innerHTML = '<p class="texto-vazio">✔ Nenhum relato pendente no momento.</p>';
            return;
        }

        listaPendentes.innerHTML = '';
        pendentes.forEach(item => {
            const card = document.createElement('div');
            card.className = 'card-pendente';
            card.innerHTML = `
                <h4>#REL-${item.idRelato}: ${item.nometemp}</h4>
                <p><strong>Local:</strong> ${item.localEncontro}</p>
                <p><strong>Relator:</strong> ${item.nomeRelator || 'ID ' + item.idUsuario}</p>
                <button class="btn-revisar">Revisar / Aprovar</button>
            `;
            card.querySelector('.btn-revisar').addEventListener('click', () => abrirModalAprovacao(item));
            listaPendentes.appendChild(card);
        });
    } catch (erro) {
        listaPendentes.innerHTML = '<p class="texto-vazio">Erro ao carregar pendentes.</p>';
    }
}

async function abrirModalAprovacao(relato) {
    document.getElementById('aprov-idRelato').value = relato.idRelato;
    document.getElementById('aprov-idUsuario').value = relato.idUsuario;
    document.getElementById('aprov-nome').value = relato.nometemp;
    document.getElementById('aprov-descricao').value = relato.descricaoDetail;

    const selectClasse = document.getElementById('aprov-classe');
    const classes = await fetch('/api/classes').then(r => r.json());

    selectClasse.innerHTML = '<option value="">Selecione a classe...</option>' +
        classes.map(c => `<option value="${c.idclasseContensao}">${c.Nome}</option>`).join('');

    modal.classList.remove('oculto');
}

document.getElementById('form-aprovar').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        idRelato: document.getElementById('aprov-idRelato').value,
        idUsuario: document.getElementById('aprov-idUsuario').value,
        Nome: document.getElementById('aprov-nome').value,
        idclasseContensao: document.getElementById('aprov-classe').value,
        Descricao: document.getElementById('aprov-descricao').value
    };

    const resp = await fetch('/api/anomalias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    const dados = await resp.json();
    if (!resp.ok) return alert(dados.detalhe || dados.erro);

    alert('Anomalia aprovada e enviada para o catálogo oficial!');
    modal.classList.add('oculto');
    carregarPendentes();
});

// ==========================================
// LOGIN E INICIALIZAÇÃO
// ==========================================
function renderizarLogin() {
    container.innerHTML = `
        <div class="box-login">
            <h2>Autenticação FACAS</h2>
            <p style="font-size: 13px; color: #94a3b8;">Insira sua credencial corporativa e senha.</p>
            <input type="email" id="input-email" placeholder="funcionario@facas.com" required>
            <input type="password" id="input-senha" placeholder="Senha de acesso" required>
            <button id="btn-login" class="btn-logout" style="margin-top: 4px;">Acessar Sistema</button>
        </div>
    `;

    document.getElementById('btn-login').addEventListener('click', async () => {
        const email = document.getElementById('input-email').value;
        const senha = document.getElementById('input-senha').value;
        if (!email || !senha) return alert('Preencha e-mail e senha!');

        const resp = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tipo: 'funcionario', email, senha })
        });

        const dados = await resp.json();
        if (!resp.ok) return alert(dados.erro);

        localStorage.setItem('contaLogada', JSON.stringify(dados));
        renderizarCracha(dados.conta);
        carregarPendentes();
    });
}

const funcLogado = getSessaoFuncionario();
if (funcLogado) {
    renderizarCracha(funcLogado);
    carregarPendentes();
} else {
    listaPendentes.innerHTML = '<p class="texto-vazio">Faça login para revisar pendências.</p>';
    renderizarLogin();
}

// Função auxiliar para checar permissão de aprovação
function podeAprovarAnomalias(func) {
    if (!func) return false;
    const dep = (func.nomeDepartamento || '').toLowerCase();
    return ['pesquisa', 'diretoria', 'secretaria'].some(setor => dep.includes(setor));
}
async function carregarPendentes() {
    const func = getSessaoFuncionario();
    const autorizado = podeAprovarAnomalias(func);

    try {
        const resp = await fetch('/api/pendentes');
        const pendentes = await resp.json();

        if (pendentes.length === 0) {
            listaPendentes.innerHTML = '<p class="texto-vazio">✔ Nenhum relato pendente no momento.</p>';
            return;
        }

        listaPendentes.innerHTML = '';
        pendentes.forEach(item => {
            const card = document.createElement('div');
            card.className = 'card-pendente';

            const acaoHTML = autorizado
                ? `<button class="btn-revisar">Revisar / Aprovar</button>`
                : `<p style="font-size: 10px; color: #f87171; margin-top: 6px;">🔒 Aprovação restrita: Pesquisa, Diretoria ou Secretaria.</p>`;

            card.innerHTML = `
                <h4>#REL-${item.idRelato}: ${item.nometemp}</h4>
                <p><strong>Local:</strong> ${item.localEncontro}</p>
                <p><strong>Relator:</strong> ${item.nomeRelator || 'ID ' + item.idUsuario}</p>
                ${acaoHTML}
            `;

            if (autorizado) {
                card.querySelector('.btn-revisar').addEventListener('click', () => abrirModalAprovacao(item));
            }
            listaPendentes.appendChild(card);
        });
    } catch (erro) {
        listaPendentes.innerHTML = '<p class="texto-vazio">Erro ao carregar pendentes.</p>';
    }
}

document.getElementById('form-aprovar').addEventListener('submit', async (e) => {
    e.preventDefault();
    const func = getSessaoFuncionario();

    const payload = {
        idRelato: document.getElementById('aprov-idRelato').value,
        idUsuario: document.getElementById('aprov-idUsuario').value,
        Nome: document.getElementById('aprov-nome').value,
        idclasseContensao: document.getElementById('aprov-classe').value,
        Descricao: document.getElementById('aprov-descricao').value,
        idFuncionarioAprovador: func ? func.idFuncionario : null
    };

    const resp = await fetch('/api/anomalias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    const dados = await resp.json();
    if (!resp.ok) return alert(dados.detalhe || dados.erro);

    alert('Anomalia aprovada e enviada para o catálogo oficial!');
    modal.classList.add('oculto');
    carregarPendentes();
});