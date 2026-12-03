// ==========================================
// 1. CLASSES (Alinhadas com as colunas do MySQL)
// ==========================================
class Relato {
    constructor(idUsuario, nome, relato, imagem, descImg) {
        this.idUsuario = idUsuario;
        this.nometemp = nome;
        this.descricaoDetail = relato;
        this.fotovideo = imagem;
        this.localEncontro = descImg;
    }
}

class Usuario {
    constructor(nome, email, telefone, senha) {
        this.Nome = nome;
        this.email = email;
        this.telefone = telefone;
        this.senha = senha;
    }
}

class Funcionario {
    constructor(idDepartamento, nome, idade, cpf, email, senha, telefone, registroProf, formacao, profissao, salario, foto) {
        this.idDepartamento = idDepartamento;
        this.Nome = nome;
        this.idade = idade;
        this.CPF = cpf;
        this.Email = email;
        this.senha = senha;
        this.Telefone = telefone;
        this.registroProf = registroProf;
        this.formacao = formacao;
        this.profissao = profissao;
        this.salario = salario;
        this.foto = foto;
    }
}

// ==========================================
// 2. MOLDES DOS FORMULÁRIOS
// ==========================================
const configCadastros = {
    relato: {
        endpoint: '/api/lista',
        paginaDestino: 'anomaliascatalog.html',
        html: `
            <h2>Cadastrar Relato</h2>
            <form id="meuFormulario" data-tipo="relato">
                <select id="idUsuario" required>
                    <option value="">Carregando usuários...</option>
                </select>
                <input type="text" id="nome" placeholder="Nome temporário da anomalia" required>
                <textarea id="relato" placeholder="Descrição detalhada" required></textarea>
                <input type="text" id="descImg" placeholder="Local do encontro" required>
                <label for="imagem">Foto ou evidência:</label>
                <input type="file" id="imagem" accept="image/*">
                <button type="submit">Enviar Relato</button>
            </form>
        `
    },
    usuario: {
        endpoint: '/api/usuarios',
        paginaDestino: 'areausuario.html',
        html: `
            <h2>Cadastrar Usuário</h2>
            <form id="meuFormulario" data-tipo="usuario">
                <input type="text" id="nome" placeholder="Nome Completo" required>
                <input type="email" id="email" placeholder="E-mail" required>
                <input type="password" id="senha" placeholder="Crie uma senha" required>
                <input type="text" id="telefone" placeholder="Telefone" required>
                <button type="submit">Cadastrar Usuário</button>
            </form>
        `
    },
    funcionario: {
        endpoint: '/api/funcionarios',
        paginaDestino: 'areafuncionario.html',
        html: `
            <h2>Cadastrar Funcionário</h2>
            <form id="meuFormulario" data-tipo="funcionario">
                <select id="idDepartamento" required>
                    <option value="">Carregando departamentos...</option>
                </select>
                <input type="text" id="nome" placeholder="Nome do Funcionário" required>
                <input type="number" id="idade" placeholder="Idade" required>
                <input type="text" id="cpf" placeholder="CPF" required>
                <input type="email" id="email" placeholder="E-mail" required>
                <input type="password" id="senha" placeholder="Crie uma senha" required>
                <input type="text" id="telefone" placeholder="Telefone" required>
                <input type="number" id="registroProf" placeholder="Registro Profissional" required>
                <input type="text" id="formacao" placeholder="Formação" required>
                <input type="text" id="profissao" placeholder="Profissão" required>
                <input type="number" id="salario" placeholder="Salário (R$)" step="0.01" required>
                <label for="fotoFuncionario">Foto do Funcionário:</label>
                <input type="file" id="fotoFuncionario" accept="image/*">
                <button type="submit">Cadastrar Funcionário</button>
            </form>
        `
    }
};

// ==========================================
// 3. FUNÇÕES AUXILIARES (Imagens e Selects)
// ==========================================
function lerImagem(input) {
    return new Promise((resolve) => {
        if (input && input.type === 'file' && input.files.length > 0) {
            const leitor = new FileReader();
            leitor.onload = () => resolve(leitor.result);
            leitor.readAsDataURL(input.files[0]);
        } else {
            resolve(input ? input.value : '');
        }
    });
}

async function carregarDepartamentos() {
    const select = document.getElementById('idDepartamento');
    if (!select) return;

    try {
        const resposta = await fetch('/api/departamentos');
        const departamentos = await resposta.json();

        select.innerHTML = '<option value="">Selecione um departamento...</option>';
        departamentos.forEach(dep => {
            const option = document.createElement('option');
            option.value = dep.idDepartamento;
            option.textContent = dep.Nome;
            select.appendChild(option);
        });
    } catch (erro) {
        select.innerHTML = '<option value="">Erro ao carregar departamentos</option>';
    }
}

async function carregarUsuarios() {
    const select = document.getElementById('idUsuario');
    if (!select) return;

    try {
        const resposta = await fetch('/api/usuarios');
        const usuarios = await resposta.json();

        select.innerHTML = '<option value="">Quem está relatando? (Selecione o usuário)...</option>';
        usuarios.forEach(user => {
            const option = document.createElement('option');
            option.value = user.idUsuario;
            option.textContent = user.Nome;
            select.appendChild(option);
        });
    } catch (erro) {
        select.innerHTML = '<option value="">Erro ao carregar usuários</option>';
    }
}

// ==========================================
// 4. TROCA DINÂMICA DOS FORMULÁRIOS
// ==========================================
const areaFormulario = document.getElementById('area-formulario');
const botoesMenu = document.querySelectorAll('.btn-menu');

botoesMenu.forEach(botao => {
    botao.addEventListener('click', () => {
        const tipo = botao.dataset.tipo;
        areaFormulario.innerHTML = configCadastros[tipo].html;

        if (tipo === 'funcionario') {
            carregarDepartamentos();
        } else if (tipo === 'relato') {
            carregarUsuarios();
        }
    });
});

// ==========================================
// 5. ENVIO DOS DADOS PARA O SERVIDOR
// ==========================================
areaFormulario.addEventListener('submit', async function (evento) {
    evento.preventDefault();
    const formulario = evento.target;
    const tipo = formulario.dataset.tipo;
    const config = configCadastros[tipo];
    const botaoSubmit = formulario.querySelector('button[type="submit"]');
    const textoOriginalBotao = botaoSubmit ? botaoSubmit.textContent : 'Enviar';

    if (botaoSubmit) {
        botaoSubmit.disabled = true;
        botaoSubmit.textContent = 'Enviando...';
    }

    try {
        let dadosParaEnviar;

        if (tipo === 'relato') {
            const imagem = await lerImagem(document.getElementById('imagem'));
            dadosParaEnviar = new Relato(
                document.getElementById('idUsuario').value,
                document.getElementById('nome').value,
                document.getElementById('relato').value,
                imagem,
                document.getElementById('descImg').value
            );
        } else if (tipo === 'usuario') {
            dadosParaEnviar = new Usuario(
                document.getElementById('nome').value,
                document.getElementById('email').value,
                document.getElementById('telefone').value,
                document.getElementById('senha').value
            );
        } else if (tipo === 'funcionario') {
            const foto = await lerImagem(document.getElementById('fotoFuncionario'));
            dadosParaEnviar = new Funcionario(
                document.getElementById('idDepartamento').value,
                document.getElementById('nome').value,
                document.getElementById('idade').value,
                document.getElementById('cpf').value,
                document.getElementById('email').value,
                document.getElementById('senha').value,
                document.getElementById('telefone').value,
                document.getElementById('registroProf').value,
                document.getElementById('formacao').value,
                document.getElementById('profissao').value,
                document.getElementById('salario').value,
                foto
            );
        }

        const resposta = await fetch(config.endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosParaEnviar)
        });

        const dados = await resposta.json().catch(() => ({}));
        if (!resposta.ok) {
            throw new Error(dados.detalhe || dados.erro || 'Erro no servidor');
        }

        const sessao = JSON.parse(localStorage.getItem('contaLogada') || '{}');
        const idFuncionarioAprovador = sessao.conta?.idFuncionario;

        const contaParaSalvar = { ...dadosParaEnviar };
        delete contaParaSalvar.senha;

        if (tipo === 'usuario') {
            localStorage.setItem('contaLogada', JSON.stringify({
                tipo: 'usuario',
                conta: { idUsuario: dados.id, ...contaParaSalvar }
            }));
        } else if (tipo === 'funcionario') {
            localStorage.setItem('contaLogada', JSON.stringify({
                tipo: 'funcionario',
                conta: { idFuncionario: dados.id, ...contaParaSalvar }
            }));
        }

        alert('Cadastrado com sucesso!');
        formulario.reset();
        window.location.href = config.paginaDestino;

    } catch (erro) {
        console.error(erro);
        alert('Erro: ' + erro.message);
    } finally {
        if (botaoSubmit) {
            botaoSubmit.disabled = false;
            botaoSubmit.textContent = textoOriginalBotao;
        }
    }
});