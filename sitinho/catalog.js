async function carregarCatalogo() {
    const grid = document.getElementById('grid-anomalias');

    try {
        const resp = await fetch('/api/anomalias');
        const anomalias = await resp.json();

        if (anomalias.length === 0) {
            grid.innerHTML = '<p style="font-size: 13px; color: #94a3b8;">Nenhuma anomalia aprovada no catálogo ainda.</p>';
            return;
        }

        grid.innerHTML = '';
        anomalias.forEach(item => {
            const foto = item.fotovideo || 'scorpi2.jpg';
            grid.innerHTML += `
                <div class="card-anomalia">
                    <img src="${foto}" alt="${item.Nome}">
                    <div class="card-corpo">
                        <span class="tag-classe">Classe: ${item.nomeClasse || 'ID ' + item.idclasseContensao}</span>
                        <h3>#FACAS-${item.idAnomalia}: ${item.Nome}</h3>
                        <p style="font-size: 13px; color: #cbd5e1; margin: 8px 0;">${item.Descricao}</p>
                        <p style="font-size: 11px; color: #94a3b8;">
                            <strong>Local:</strong> ${item.localEncontro || 'Não informado'}<br>
                            <strong>Relatado por:</strong> ${item.nomeRelator || 'ID ' + item.idUsuario}
                        </p>
                    </div>
                </div>
            `;
        });
    } catch (erro) {
        grid.innerHTML = '<p>Erro ao carregar catálogo de anomalias.</p>';
    }
}

// Ajusta o botão de voltar de acordo com quem está logado
const btnVoltar = document.getElementById('btn-voltar-perfil');
const sessaoAtual = JSON.parse(localStorage.getItem('contaLogada'));

if (btnVoltar) {
    if (sessaoAtual && sessaoAtual.tipo === 'funcionario') {
        btnVoltar.href = 'areafuncionario.html';
        btnVoltar.textContent = '🪪 Voltar ao Crachá';
    } else if (sessaoAtual && sessaoAtual.tipo === 'usuario') {
        btnVoltar.href = 'areausuario.html';
        btnVoltar.textContent = '👤 Voltar ao Perfil';
    } else {
        // Se ninguém estiver logado, esconde o botão de perfil e deixa só o "Início"
        btnVoltar.style.display = 'none';
    }
}
carregarCatalogo();