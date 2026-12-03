const containerSalas = document.getElementById('conteudo-salas');

function getFuncionarioLogado() {
    const sessao = JSON.parse(localStorage.getItem('contaLogada'));
    return (sessao && sessao.tipo === 'funcionario') ? sessao.conta : null;
}

async function inicializarSalas() {
    const func = getFuncionarioLogado();

    // Bloqueia o acesso se não for funcionário logado
    if (!func) {
        containerSalas.innerHTML = `
            <div style="text-align: center; padding: 30px 10px;">
                <span class="tag-restrito">⛔ ACESSO NEGADO</span>
                <h2 style="margin: 10px 0;">Área Restrita a Funcionários</h2>
                <p style="font-size: 13px; color: #94a3b8; margin-bottom: 20px;">
                    O registro e a localização das salas de contenção são confidenciais. Autentique-se com sua credencial corporativa para continuar.
                </p>
                <a href="areafuncionario.html" class="btn-logout" style="text-decoration: none;">Ir para Login de Funcionário</a>
            </div>
        `;
        return;
    }

    containerSalas.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 15px;">
            <div>
                <span class="tag-restrito">🔒 CREDENCIAL VERIFICADA: ${func.Nome}</span>
                <h2>Salas de Contenção</h2>
                <p style="font-size: 13px; color: #94a3b8; margin-top: 4px;">Atribua anomalias catalogadas a câmaras de contenção e responsáveis.</p>
            </div>
            <a href="areafuncionario.html" class="nav-item" style="margin: 0;">← Voltar ao Crachá</a>
        </div>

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
    `;

    // Carrega os 4 selects simultaneamente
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
        funcionarios.map(f => `<option value="${f.idFuncionario}" ${f.idFuncionario == func.idFuncionario ? 'selected' : ''}>${f.Nome}</option>`).join('');

    const selDep = document.getElementById('sala-departamento');
    selDep.innerHTML = '<option value="">Departamento...</option>' +
        departamentos.map(d => `<option value="${d.idDepartamento}" ${d.idDepartamento == func.idDepartamento ? 'selected' : ''}>${d.Nome}</option>`).join('');

    // Envia cadastro da sala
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
        inicializarSalas();
    });

    // Renderiza o catálogo de salas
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

inicializarSalas();