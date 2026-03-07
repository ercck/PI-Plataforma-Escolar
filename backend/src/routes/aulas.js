import express from "express";
import pool from "../config/database.js";

const router = express.Router();

/**
 * GET /aulas?turmaId=2&inicio=2026-03-01&fim=2026-03-31
 * Lista aulas da turma no período - TABELA aulas
 */
router.get("/", async (req, res) => {
  try {
    const { turmaId, inicio, fim } = req.query;

    if (!turmaId || !inicio || !fim) {
      return res.status(400).json({ error: "turmaId, inicio e fim são obrigatórios" });
    }

    const result = await pool.query(
      `
      SELECT id, turma_id, data, titulo, descricao, created_at
      FROM aulas
      WHERE turma_id = $1
        AND data BETWEEN $2 AND $3
      ORDER BY data ASC, id ASC;
      `,
      [turmaId, inicio, fim]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar aulas" });
  }
});

/**
 * POST /aulas
 * body: { turmaId, data, titulo, descricao? }
 */
router.post("/", async (req, res) => {
  try {
    const { turmaId, data, titulo, descricao } = req.body;

    if (!turmaId || !data || !titulo) {
      return res.status(400).json({ error: "turmaId, data e titulo são obrigatórios" });
    }

    const result = await pool.query(
      `
      INSERT INTO aulas (turma_id, data, titulo, descricao)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
      `,
      [turmaId, data, titulo, descricao ?? null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    // se bater no unique index
    if (err.code === "23505") {
      return res.status(409).json({ error: "Já existe uma aula com esse título nessa turma e data." });
    }
    console.error(err);
    res.status(500).json({ error: "Erro ao cadastrar aula" });
  }
});

/**
 * DELETE /aulas/:id
 */
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(`DELETE FROM aulas WHERE id = $1`, [id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao excluir aula" });
  }
});

export default router;