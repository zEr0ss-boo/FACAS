const container = document.getElementById('conteudo-usuario');
const btnFecharJanela = document.getElementById('btn-fechar-sessao');

function getSessaoUsuario() {
    const sessao = JSON.parse(localStorage.getItem('contaLogada'));
    // Garante estritamente que só entra se o tipo for 'usuario' (ignora 'funcionario')
    return (sessao && sessao.tipo === 'usuario') ? sessao.conta : null;
}

function encerrarSessao() {
    localStorage.removeItem('contaLogada');
    location.reload();
}

btnFecharJanela.addEventListener('click', encerrarSessao);

async function renderizarPerfilUsuario(user) {
    container.innerHTML = `
        <div class="perfil">
            <div class="nomeEafins">
                <h2>${user.Nome}</h2>
                <span class="badge-cargo">RELATOR CIVIL • ID #${user.idUsuario}</span>

                <div class="descricao-status">
                    <table>
                        <tr><th>E-mail</th><td>${user.email}</td></tr>
                        <tr><th>Telefone</th><td>${user.telefone}</td></tr>
                    </table>
                </div>

                <div style="margin-top: 28px; text-align: left;">
                    <h3>Meus Relatos Enviados</h3>
                    <div id="meus-relatos-grid" class="grid-catalogo-interno">
                        <p style="font-size: 12px; color: #94a3b8;">Buscando seus relatos...</p>
                    </div>
                </div>

                <button id="btn-sair" class="btn-logout">Encerrar Sessão</button>
            </div>
        </div>
    `;

    document.getElementById('btn-sair').addEventListener('click', encerrarSessao);

    // Carrega os relatos feitos por esse usuário
    const grid = document.getElementById('meus-relatos-grid');
    try {
        const resp = await fetch(`/api/usuarios/${user.idUsuario}/relatos`);
        const relatos = await resp.json();

        if (!Array.isArray(relatos) || relatos.length === 0) {
            grid.innerHTML = '<p style="font-size: 12px; color: #94a3b8;">Você ainda não enviou nenhum relato.</p>';
            return;
        }

        grid.innerHTML = '';
        relatos.forEach(r => {
            const statusTag = r.idAnomalia
                ? `<span class="tag-restrito" style="border-color: #4ade80; color: #4ade80; background: rgba(74,222,128,0.15);">✔ CATALOGADO (#FACAS-${r.idAnomalia})</span>`
                : `<span class="tag-restrito">⏳ EM ANÁLISE</span>`;

            grid.innerHTML += `
                <div class="card-interno">
                    ${statusTag}
                    <h4>${r.nomeOficial || r.nometemp}</h4>
                    <p>${r.descricaoDetail}</p>
                    <p style="font-size: 11px; color: #94a3b8; margin-top: 6px;"><strong>Local:</strong> ${r.localEncontro}</p>
                </div>
            `;
        });
    } catch (erro) {
        grid.innerHTML = '<p style="font-size: 12px; color: #94a3b8;">Não foi possível carregar o histórico de relatos.</p>';
    }
}

function renderizarLoginUsuario() {
    container.innerHTML = `
        <div class="box-login">
            <h2>Acesso do Relator</h2>
            <p style="font-size: 13px; color: #94a3b8;">Insira seu e-mail e senha cadastrados.</p>
            <input type="email" id="input-email-usuario" placeholder="seu.email@exemplo.com" required>
            <input type="password" id="input-senha-usuario" placeholder="Sua senha" required>
            <button id="btn-login-usuario" class="btn-logout" style="margin-top: 4px;">Entrar na Conta</button>
        </div>
    `;

    document.getElementById('btn-login-usuario').addEventListener('click', async () => {
        const email = document.getElementById('input-email-usuario').value;
        const senha = document.getElementById('input-senha-usuario').value;
        if (!email || !senha) return alert('Preencha e-mail e senha!');

        const resp = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tipo: 'usuario', email, senha })
        });

        const dados = await resp.json();
        if (!resp.ok) return alert(dados.erro || 'E-mail ou senha incorretos.');

        localStorage.setItem('contaLogada', JSON.stringify(dados));
        renderizarPerfilUsuario(dados.conta);
    });
}

// Inicialização
const usuarioLogado = getSessaoUsuario();
if (usuarioLogado) {
    renderizarPerfilUsuario(usuarioLogado);
} else {
    renderizarLoginUsuario();
}