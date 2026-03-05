import express from "express";
import pool from "../config/database.js";

const router = express.Router();

/**
 * GET /relatorios/presencas?turmaId=2&dataInicio=2026-03-01&dataFim=2026-03-31
 */
router.get("/presencas", async (req, res) => {
  try {
    const { turmaId, dataInicio, dataFim } = req.query;

    if (!turmaId || !dataInicio || !dataFim) {
      return res.status(400).json({
        error: "turmaId, dataInicio e dataFim são obrigatórios (YYYY-MM-DD)",
      });
    }

    const sql = `
      SELECT
        a.id AS aluno_id,
        a.nome,
        a.matricula,
        COUNT(p.id) AS dias_lancados,
        SUM(CASE WHEN p.presente = true THEN 1 ELSE 0 END) AS presentes,
        SUM(CASE WHEN p.presente = false THEN 1 ELSE 0 END) AS faltas
      FROM alunos a
      LEFT JOIN presencas p
        ON p.aluno_id = a.id
       AND p.turma_id = $1
       AND p.data BETWEEN $2 AND $3
      WHERE a.turma_id = $1
      GROUP BY a.id, a.nome, a.matricula
      ORDER BY a.nome ASC;
    `;

    const result = await pool.query(sql, [turmaId, dataInicio, dataFim]);

    const rows = result.rows.map((r) => {
      const dias = Number(r.dias_lancados || 0);
      const presentes = Number(r.presentes || 0);
      const faltas = Number(r.faltas || 0);
      const frequencia = dias > 0 ? Math.round((presentes / dias) * 100) : 0;

      return {
        aluno_id: r.aluno_id,
        nome: r.nome,
        matricula: r.matricula,
        dias_lancados: dias,
        presentes,
        faltas,
        frequencia,
      };
    });

    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Erro ao gerar relatório de presenças" });
  }
});

export default router;