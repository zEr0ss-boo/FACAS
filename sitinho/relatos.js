const containerRelatos = document.getElementById('conteudo-relatos');
let todosRelatos = [];

function getFuncionarioLogado() {
    const sessao = JSON.parse(localStorage.getItem('contaLogada'));
    return (sessao && sessao.tipo === 'funcionario') ? sessao.conta : null;
}

function renderizarCards(lista) {
    const grid = document.getElementById('grid-relatos');

    if (lista.length === 0) {
        grid.innerHTML = '<p style="font-size: 13px; color: #94a3b8;">Nenhum relato encontrado neste filtro.</p>';
        return;
    }

    grid.innerHTML = '';
    lista.forEach(r => {
        const aprovado = Boolean(r.idAnomalia);
        const foto = r.fotovideo || 'scorpi2.jpg';

        const badge = aprovado
            ? `<span class="status-aprovado">✔ APROVADO • #FACAS-${r.idAnomalia} (${r.nomeClasse || 'Catalogado'})</span>`
            : `<span class="status-pendente">⏳ NÃO APROVADO (PENDENTE)</span>`;

        grid.innerHTML += `
            <div class="card-relato" style="border-top: 3px solid ${aprovado ? '#4ade80' : '#eab308'};">
                <img src="${foto}" alt="${r.nometemp}">
                <div class="card-relato-corpo">
                    <div>
                        ${badge}
                        <h4>#REL-${r.idRelato}: ${r.nometemp}</h4>
                        ${aprovado ? `<p style="font-size: 11px; color: #86efac;"><strong>Nome Oficial:</strong> ${r.nomeOficial}</p>` : ''}
                        <p style="margin: 6px 0;">${r.descricaoDetail}</p>
                    </div>
                    <p style="font-size: 11px; color: #94a3b8; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 6px; margin-top: 8px;">
                        <strong>Local:</strong> ${r.localEncontro}<br>
                        <strong>Relator:</strong> ${r.nomeRelator || 'ID ' + r.idUsuario}
                    </p>
                </div>
            </div>
        `;
    });
}

async function inicializarRelatos() {
    const func = getFuncionarioLogado();

    // Bloqueia se não for funcionário logado
    if (!func) {
        containerRelatos.innerHTML = `
            <div style="text-align: center; padding: 30px 10px;">
                <span class="tag-restrito">⛔ ACESSO NEGADO</span>
                <h2 style="margin: 10px 0;">Arquivo Restrito a Funcionários</h2>
                <p style="font-size: 13px; color: #94a3b8; margin-bottom: 20px;">
                    A triagem completa de relatos civis e seu status de aprovação são confidenciais. Autentique-se com sua credencial corporativa.
                </p>
                <a href="areafuncionario.html" class="btn-logout" style="text-decoration: none;">Ir para Login de Funcionário</a>
            </div>
        `;
        return;
    }

    containerRelatos.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
            <div>
                <span class="tag-restrito">🔒 CREDENCIAL VERIFICADA: ${func.Nome}</span>
                <h2>Relatos Recebidos & Status</h2>
                <p style="font-size: 13px; color: #94a3b8; margin-top: 4px;">Histórico geral de ocorrências reportadas e situação de aprovação.</p>
            </div>
            <a href="areafuncionario.html" class="nav-item" style="margin: 0;">🪪 Voltar ao Crachá</a>
        </div>

        <div class="filtros-bar">
            <button class="btn-filtro ativo" data-filtro="todos">Todos</button>
            <button class="btn-filtro" data-filtro="aprovados">✔ Aprovados</button>
            <button class="btn-filtro" data-filtro="pendentes">⏳ Não Aprovados</button>
        </div>

        <div id="grid-relatos" class="grid-catalogo-interno">
            <p>Carregando relatos...</p>
        </div>
    `;

    try {
        const resp = await fetch('/api/relatos/historico');
        todosRelatos = await resp.json();
        renderizarCards(todosRelatos);

        // Eventos dos botões de filtro
        document.querySelectorAll('.btn-filtro').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.btn-filtro').forEach(b => b.classList.remove('ativo'));
                btn.classList.add('ativo');

                const filtro = btn.dataset.filtro;
                if (filtro === 'aprovados') {
                    renderizarCards(todosRelatos.filter(r => r.idAnomalia));
                } else if (filtro === 'pendentes') {
                    renderizarCards(todosRelatos.filter(r => !r.idAnomalia));
                } else {
                    renderizarCards(todosRelatos);
                }
            });
        });
    } catch (erro) {
        document.getElementById('grid-relatos').innerHTML = '<p>Erro ao carregar relatos do servidor.</p>';
    }
}

inicializarRelatos();