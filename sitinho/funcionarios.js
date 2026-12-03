document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('lista-funcionarios') || document.querySelector('main');

    try {
        const resposta = await fetch('/api/funcionarios');
        const funcionarios = await resposta.json();

        if (!resposta.ok) throw new Error(funcionarios.erro || 'Erro ao carregar funcionários');

        if (funcionarios.length === 0) {
            container.innerHTML = '<p>Nenhum funcionário registrado no sistema.</p>';
            return;
        }

        container.innerHTML = funcionarios.map(f => `
            <div class="card-funcionario">
                ${f.foto ? `<img src="${f.foto}" alt="${f.Nome}" class="foto-cracha">` : `<div class="foto-cracha sem-foto">SEM FOTO</div>`}
                <h3>${f.Nome}</h3>
                <p><strong>Setor:</strong> ${f.nomeDepartamento || 'Não definido'}</p>
                <p><strong>Cargo:</strong> ${f.profissao} (Reg: ${f.registroProf})</p>
                <p><strong>Formação:</strong> ${f.formacao}</p>
                <p><strong>Contato:</strong> ${f.Email} | ${f.Telefone}</p>
            </div>
        `).join('');
    } catch (erro) {
        console.error(erro);
        container.innerHTML = `<p>Erro ao carregar catálogo: ${erro.message}</p>`;
    }
});