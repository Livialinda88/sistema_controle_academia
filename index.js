const express = require('express');
const { Pool } = require('pg');

const app = express();
app.use(express.json());

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'academia_db',
  password: 'postgres', 
  port: 5432,
});

// Criando todas as tabelas automaticamente de forma limpa
pool.query(`
  CREATE TABLE IF NOT EXISTS alunos (
    id_aluno SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf VARCHAR(14) UNIQUE NOT NULL,
    status VARCHAR(20) NOT NULL
  );

  CREATE TABLE IF NOT EXISTS planos (
    id_planos SERIAL PRIMARY KEY,
    nome_plano VARCHAR(50) NOT NULL,
    valor NUMERIC(10,2) NOT NULL,
    vigencia_dias INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS presencas (
    id_presenca SERIAL PRIMARY KEY,
    id_aluno INTEGER NOT NULL REFERENCES alunos(id_aluno),
    data_hora_entrada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`, (err, res) => {
  if (err) {
    console.error("Erro ao criar tabelas:", err.message);
  } else {
    console.log("TODAS AS TABELAS FORAM VERIFICADAS E CRIADAS! 🏋️‍♂️🔥");
  }
});

// RF01: Gerenciamento de Alunos (Cadastro)
app.post('/api/alunos', async (req, res) => {
  const { nome, cpf, status } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO alunos (nome, cpf, status) VALUES ($1, $2, $3) RETURNING *',
      [nome, cpf, status || 'Ativo']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Rota auxiliar para listagem de alunos
app.get('/api/alunos', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM alunos');
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// RF03: Registro de Presença
app.post('/api/presencas', async (req, res) => {
  const { id_aluno } = req.body;
  try {
    // Verifica se o aluno existe
    const alunoCheck = await pool.query('SELECT * FROM alunos WHERE id_aluno = $1', [id_aluno]);
    if (alunoCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Aluno não encontrado' });
    }

    // Registra a presença
    const result = await pool.query(
      'INSERT INTO presencas (id_aluno) VALUES ($1) RETURNING *',
      [id_aluno]
    );
    res.status(201).json({ message: 'Acesso Liberado!', dados: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// RF02: Exclusão de Planos (Apenas Admin)
app.delete('/api/planos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM planos WHERE id_planos = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Plano não encontrado para exclusão.' });
    }
    res.status(200).json({ message: 'Plano excluído com sucesso.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => console.log('API da Academia Rodando na porta 3000 🚀'));