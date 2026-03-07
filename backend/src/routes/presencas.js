import express from "express";
import pool from "../config/database.js";

const router = express.Router();

// TABELA presencas
// GET /presencas?turmaId=1&data=2026-03-05
router.get("/", async (req, res) => {
  try {
    const { turmaId, data } = req.query;

    if (!turmaId || !data) {
      return res.status(400).json({ error: "turmaId e data são obrigatórios" });
    }

    const result = await pool.query(
      `
      SELECT
        a.id AS aluno_id,
        a.nome,
        a.matricula,
        COALESCE(p.presente, true) AS presente,
        COALESCE(p.observacao, '') AS observacao
      FROM alunos a
      LEFT JOIN presencas p
        ON p.aluno_id = a.id
       AND p.turma_id = $1
       AND p.data = $2
      WHERE a.turma_id = $1
      ORDER BY a.nome ASC;
      `,
      [turmaId, data]
    );

    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Erro ao buscar presenças" });
  }
});

// POST /presencas/batch
router.post("/batch", async (req, res) => {
  try {
    const { turmaId, data, itens } = req.body;

    if (!turmaId || !data || !Array.isArray(itens)) {
      return res.status(400).json({ error: "turmaId, data e itens são obrigatórios" });
    }

    for (const item of itens) {
      await pool.query(
        `
        INSERT INTO presencas (aluno_id, turma_id, data, presente, observacao)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (aluno_id, turma_id, data)
        DO UPDATE SET
          presente = EXCLUDED.presente,
          observacao = EXCLUDED.observacao,
          updated_at = CURRENT_TIMESTAMP;
        `,
        [item.alunoId, turmaId, data, !!item.presente, item.observacao ?? null]
      );
    }

    return res.json({ ok: true, total: itens.length });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Erro ao salvar presenças" });
  }
});

export default router;