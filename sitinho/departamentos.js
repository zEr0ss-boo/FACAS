async function carregarDepartamentos() {
    const grid = document.getElementById('grid-departamentos');

    try {
        const resp = await fetch('/api/departamentos');
        const departamentos = await resp.json();

        if (departamentos.length === 0) {
            grid.innerHTML = '<p style="font-size: 13px; color: #94a3b8;">Nenhum departamento encontrado.</p>';
            return;
        }

        grid.innerHTML = '';
        departamentos.forEach(dep => {
            grid.innerHTML += `
                <div class="card-interno">
                    <span class="tag-restrito">SETOR #${dep.idDepartamento}</span>
                    <h4>${dep.Nome}</h4>
                    <p>${dep.Descricao || 'Setor operacional vinculado à fundação.'}</p>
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
carregarDepartamentos();