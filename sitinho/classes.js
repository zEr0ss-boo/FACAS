async function carregarClasses() {
    const grid = document.getElementById('grid-classes');

    try {
        const resp = await fetch('/api/classes');
        const classes = await resp.json();

        if (classes.length === 0) {
            grid.innerHTML = '<p style="font-size: 13px; color: #94a3b8;">Nenhuma classe encontrada.</p>';
            return;
        }

        grid.innerHTML = '';
        classes.forEach(c => {
            grid.innerHTML += `
                <div class="card-interno">
                    <span class="tag-restrito">NÍVEL #${c.idclasseContensao}</span>
                    <h4>${c.Nome}</h4>
                    <p>${c.Descricao}</p>
                </div>
            `;
        });
    } catch (erro) {
        grid.innerHTML = '<p>Erro ao conectar com o servidor.</p>';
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

carregarClasses();