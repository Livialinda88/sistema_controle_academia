const express = require('express');
const { Pool } = require('pg');

const app = express();
app.use(express.json());

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'academia_db',
  password: 'SUA_SENHA_AQUI', 
  port: 5432,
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