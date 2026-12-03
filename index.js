require('dotenv').config();

const express = require('express');
const path = require('path');
const mysql = require('mysql2');

// true = usa o MySQL | false = modo teste na memória
const USAR_BANCO = true;

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'sitinho')));

const memoria = {
    relatos: [],
    usuarios: [],
    funcionarios: []
};

let db = null;

if (USAR_BANCO) {
    db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
    //db = mysql.createConnection({
        //host: '127.0.0.1',
        //user: 'root',
        //password: '@20261009MYsql', //ifsp
        //database: 'facas_db'
    });

    db.connect((erro) => {
        if (erro) {
            console.error('Erro ao conectar no MySQL:', erro.code, erro.message);
            return;
        }
        console.log('Conectado ao MySQL (facas_db)!');
    });
} else {
    console.log('MODO TESTE: rodando apenas na memória');
}
// ==========================================
// 1. ROTA DE DEPARTAMENTOS (Para preencher o <select>)
// ==========================================
app.get('/api/departamentos', (req, res) => {
    const sql = 'SELECT * FROM Departamento ORDER BY idDepartamento ASC';

    db.query(sql, (erro, resultados) => {
        if (erro) {
            return res.status(500).json({ erro: 'Erro ao buscar departamentos', detalhe: erro.sqlMessage });
        }
        res.json(resultados);
    });
});

// ==========================================
// 2. ROTAS DE RELATOS / ANOMALIAS (/api/lista)
// ==========================================
app.get('/api/lista', (req, res) => {
    if (!USAR_BANCO) return res.json(memoria.relatos);

    db.query('SELECT * FROM Relato', (erro, resultados) => {
        if (erro) return res.status(500).json({ erro: 'Erro ao buscar relatos' });
        res.json(resultados);
    });
});

app.post('/api/lista', (req, res) => {
    const { idUsuario, nometemp, descricaoDetail, fotovideo, localEncontro } = req.body;

    if (!USAR_BANCO) {
        memoria.relatos.push({
            idRelato: memoria.relatos.length + 1,
            idUsuario,
            nometemp,
            descricaoDetail,
            fotovideo,
            localEncontro
        });
        return res.json({ sucesso: true });
    }

    const sql = `INSERT INTO Relato (idUsuario, nometemp, descricaoDetail, fotovideo, localEncontro) 
                 VALUES (?, ?, ?, ?, ?)`;

    db.query(sql, [idUsuario, nometemp, descricaoDetail, fotovideo, localEncontro], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({ erro: 'Erro ao cadastrar relato', detalhe: erro.sqlMessage });
        }
        res.json({ sucesso: true, id: resultado.insertId });
    });
});
// ==========================================
// CADASTRO DE USUÁRIO (Agora com senha)
// ==========================================
app.post('/api/usuarios', (req, res) => {
    const { Nome, email, telefone, senha } = req.body;
    const sql = 'INSERT INTO Usuario (Nome, email, telefone, senha) VALUES (?, ?, ?, ?)';

    db.query(sql, [Nome, email, telefone, senha], (erro, resultado) => {
        if (erro) return res.status(500).json({ erro: 'Erro ao cadastrar usuário', detalhe: erro.sqlMessage });
        res.json({ sucesso: true, id: resultado.insertId });
    });
});

// ==========================================
// CADASTRO DE FUNCIONÁRIO (Agora com senha)
// ==========================================
app.post('/api/funcionarios', (req, res) => {
    const { idDepartamento, Nome, idade, CPF, Email, Telefone, profissao, registroProf, formacao, salario, foto, senha } = req.body;
    const cpfFormatado = String(CPF || '').trim().slice(0, 15);
    const sql = `INSERT INTO Funcionario 
                 (idDepartamento, Nome, idade, CPF, Email, Telefone, profissao, registroProf, formacao, salario, foto, senha) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    db.query(sql, [idDepartamento, Nome, idade, cpfFormatado, Email, Telefone, profissao, registroProf, formacao, salario, foto, senha], (erro, resultado) => {
        if (erro) return res.status(500).json({ erro: 'Erro ao cadastrar funcionário', detalhe: erro.sqlMessage });
        res.json({ sucesso: true, id: resultado.insertId });
    });
    console.log('CPF recebido:', req.body.CPF, '| Tamanho:', req.body.CPF?.length);
    console.log('Body completo:', req.body);
});
// ==========================================
// ROTA DE LOGIN (Verificando E-mail E Senha)
// ==========================================
app.post('/api/login', (req, res) => {
    const { tipo, email, senha } = req.body;

    if (!email || !senha) {
        return res.status(400).json({ erro: 'Informe e-mail e senha.' });
    }

    if (tipo === 'usuario') {
        db.query('SELECT * FROM Usuario WHERE email = ? AND senha = ?', [email, senha], (erro, resultados) => {
            if (erro) return res.status(500).json({ erro: 'Erro no servidor' });
            if (resultados.length === 0) return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });

            const conta = resultados[0];
            delete conta.senha; // Não manda a senha de volta pro navegador
            res.json({ tipo: 'usuario', conta });
        });

    } else if (tipo === 'funcionario') {
        const sql = `
            SELECT f.*, d.Nome AS nomeDepartamento 
            FROM Funcionario f 
            LEFT JOIN Departamento d ON f.idDepartamento = d.idDepartamento 
            WHERE f.Email = ? AND f.senha = ?
        `;
        db.query(sql, [email, senha], (erro, resultados) => {
            if (erro) return res.status(500).json({ erro: 'Erro no servidor' });
            if (resultados.length === 0) return res.status(401).json({ erro: 'Credencial ou senha inválida.' });

            const conta = resultados[0];
            delete conta.senha;
            res.json({ tipo: 'funcionario', conta });
        });
    } else {
        res.status(400).json({ erro: 'Tipo de conta inválido.' });
    }
});
// ==========================================
// 1. CLASSES DE CONTENÇÃO (Leitura do banco)
// ==========================================
app.get('/api/classes', (req, res) => {
    db.query('SELECT * FROM ClasseContensao ORDER BY idclasseContensao ASC', (erro, resultados) => {
        if (erro) return res.status(500).json({ erro: 'Erro ao buscar classes', detalhe: erro.sqlMessage });
        res.json(resultados);
    });
});

// ==========================================
// 2. RELATOS PENDENTES E CATALOGAÇÃO DE ANOMALIA
// ==========================================
// Busca apenas relatos que ainda NÃO viraram Anomalia oficial
app.get('/api/pendentes', (req, res) => {
    const sql = `
        SELECT r.*, u.Nome AS nomeRelator 
        FROM Relato r
        LEFT JOIN Usuario u ON r.idUsuario = u.idUsuario
        LEFT JOIN Anomalia a ON r.idRelato = a.idRelato
        WHERE a.idAnomalia IS NULL
        ORDER BY r.idRelato DESC
    `;

    db.query(sql, (erro, resultados) => {
        if (erro) return res.status(500).json({ erro: 'Erro ao buscar pendentes', detalhe: erro.sqlMessage });
        res.json(resultados);
    });
});

// Lista todas as Anomalias já aprovadas (Catálogo Público)
app.get('/api/anomalias', (req, res) => {
    const sql = `
        SELECT a.*, c.Nome AS nomeClasse, r.fotovideo, r.localEncontro, u.Nome AS nomeRelator
        FROM Anomalia a
        LEFT JOIN ClasseContensao c ON a.idclasseContensao = c.idclasseContensao
        LEFT JOIN Relato r ON a.idRelato = r.idRelato
        LEFT JOIN Usuario u ON a.idUsuario = u.idUsuario
        ORDER BY a.idAnomalia DESC
    `;

    db.query(sql, (erro, resultados) => {
        if (erro) return res.status(500).json({ erro: 'Erro ao buscar catálogo de anomalias', detalhe: erro.sqlMessage });
        res.json(resultados);
    });
});

// ==========================================
// APROVAR RELATO -> ANOMALIA (Apenas Pesquisa, Diretoria e Secretaria)
// ==========================================
app.post('/api/anomalias', (req, res) => {
    const { idclasseContensao, idRelato, idUsuario, Nome, Descricao, idFuncionarioAprovador } = req.body;

    if (!idFuncionarioAprovador) {
        return res.status(401).json({ erro: 'Identificação do funcionário aprovador ausente.' });
    }

    // Verifica no banco o departamento do funcionário logado
    const sqlVerifica = `
        SELECT d.Nome AS nomeDepartamento 
        FROM Funcionario f
        LEFT JOIN Departamento d ON f.idDepartamento = d.idDepartamento
        WHERE f.idFuncionario = ?
    `;

    db.query(sqlVerifica, [idFuncionarioAprovador], (erro, rows) => {
        if (erro) return res.status(500).json({ erro: 'Erro ao validar permissão', detalhe: erro.sqlMessage });
        if (rows.length === 0) return res.status(404).json({ erro: 'Funcionário não encontrado.' });

        const dep = (rows[0].nomeDepartamento || '').toLowerCase();
        const permitidos = ['pesquisa', 'diretoria', 'secretaria'];
        const temPermissao = permitidos.some(p => dep.includes(p));

        if (!temPermissao) {
            return res.status(403).json({
                erro: `Acesso negado: o setor "${rows[0].nomeDepartamento}" não tem autorização para catalogar anomalias.`
            });
        }

        const sqlInsert = `INSERT INTO Anomalia (idclasseContensao, idRelato, idUsuario, Nome, Descricao) 
                           VALUES (?, ?, ?, ?, ?)`;

        db.query(sqlInsert, [idclasseContensao, idRelato, idUsuario, Nome, Descricao], (erroIns, resultado) => {
            if (erroIns) return res.status(500).json({ erro: 'Erro ao catalogar anomalia', detalhe: erroIns.sqlMessage });
            res.json({ sucesso: true, id: resultado.insertId });
        });
    });
});
// ==========================================
// 3. SALAS DE CONTENÇÃO (Catálogo + Cadastro Restrito)
// ==========================================
app.get('/api/salas', (req, res) => {
    const sql = `
        SELECT s.*, 
               a.Nome AS nomeAnomalia, 
               c.Nome AS nomeClasse, 
               f.Nome AS nomeFuncionario, 
               d.Nome AS nomeDepartamento
        FROM Sala s
        LEFT JOIN Anomalia a ON s.idAnomalia = a.idAnomalia
        LEFT JOIN ClasseContensao c ON s.idclasseContensao = c.idclasseContensao
        LEFT JOIN Funcionario f ON s.idFuncionario = f.idFuncionario
        LEFT JOIN Departamento d ON s.idDepartamento = d.idDepartamento
        ORDER BY s.idSala DESC
    `;

    db.query(sql, (erro, resultados) => {
        if (erro) return res.status(500).json({ erro: 'Erro ao buscar salas', detalhe: erro.sqlMessage });
        res.json(resultados);
    });
});

app.post('/api/salas', (req, res) => {
    const { idAnomalia, idclasseContensao, idFuncionario, idDepartamento, Descricao } = req.body;
    const sql = `INSERT INTO Sala (idAnomalia, idclasseContensao, idFuncionario, idDepartamento, Descricao) 
                 VALUES (?, ?, ?, ?, ?)`;

    db.query(sql, [idAnomalia, idclasseContensao, idFuncionario, idDepartamento, Descricao], (erro, resultado) => {
        if (erro) return res.status(500).json({ erro: 'Erro ao registrar sala', detalhe: erro.sqlMessage });
        res.json({ sucesso: true, id: resultado.insertId });
    });
});

// ==========================================
// ROTA: RELATOS DE UM USUÁRIO ESPECÍFICO
// ==========================================
app.get('/api/usuarios/:id/relatos', (req, res) => {
    const { id } = req.params;
    const sql = `
        SELECT r.*, a.idAnomalia, a.Nome AS nomeOficial
        FROM Relato r
        LEFT JOIN Anomalia a ON r.idRelato = a.idRelato
        WHERE r.idUsuario = ?
        ORDER BY r.idRelato DESC
    `;

    db.query(sql, [id], (erro, resultados) => {
        if (erro) return res.status(500).json({ erro: 'Erro ao buscar relatos do usuário', detalhe: erro.sqlMessage });
        res.json(resultados);
    });
});

// ==========================================
// ROTA: TODOS OS RELATOS + STATUS DE APROVAÇÃO (Exclusivo Funcionários)
// ==========================================
app.get('/api/relatos/historico', (req, res) => {
    const sql = `
        SELECT r.*, 
               u.Nome AS nomeRelator, 
               u.email AS emailRelator,
               a.idAnomalia, 
               a.Nome AS nomeOficial,
               c.Nome AS nomeClasse
        FROM Relato r
        LEFT JOIN Usuario u ON r.idUsuario = u.idUsuario
        LEFT JOIN Anomalia a ON r.idRelato = a.idRelato
        LEFT JOIN ClasseContensao c ON a.idclasseContensao = c.idclasseContensao
        ORDER BY r.idRelato DESC
    `;

    db.query(sql, (erro, resultados) => {
        if (erro) return res.status(500).json({ erro: 'Erro ao buscar histórico de relatos', detalhe: erro.sqlMessage });
        res.json(resultados);
    });
});

app.get('/api/funcionarios', (req, res) => {
    const sql = `
        SELECT f.idFuncionario, f.Nome, f.Email, f.Telefone, f.profissao, 
               f.registroProf, f.formacao, f.foto, f.idDepartamento,
               d.Nome AS nomeDepartamento
        FROM Funcionario f
        LEFT JOIN Departamento d ON f.idDepartamento = d.idDepartamento
        ORDER BY f.Nome ASC
    `;

    db.query(sql, (erro, resultados) => {
        if (erro) return res.status(500).json({ erro: 'Erro ao buscar funcionários', detalhe: erro.sqlMessage });
        res.json(resultados);
    });
})

// ==========================================
// ROTA: LISTAR USUÁRIOS (Para o select de Relatos)
// ==========================================
app.get('/api/usuarios', (req, res) => {
    const sql = 'SELECT idUsuario, Nome, email FROM Usuario ORDER BY Nome ASC';

    db.query(sql, (erro, resultados) => {
        if (erro) {
            return res.status(500).json({ erro: 'Erro ao buscar usuários', detalhe: erro.sqlMessage });
        }
        res.json(resultados);
    });
});
app.listen(3000, () => console.log('Servidor rodando em http://localhost:3000'));