import express from "express";
import pool from "../config/database.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

// ✅ LISTAR alunos de uma turma - TABELA alunos
router.get("/turma/:turmaId", authMiddleware, async (req, res) => {
  try {
    const { turmaId } = req.params;

    const result = await pool.query(
      "SELECT * FROM alunos WHERE turma_id = $1 ORDER BY id DESC",
      [turmaId]
    );

    return res.json(result.rows);
  } catch (error) {
    console.error("Erro ao listar alunos:", error);
    return res.status(500).json({ message: "Erro no servidor" });
  }
});

// ✅ CRIAR aluno em uma turma
router.post("/turma/:turmaId", authMiddleware, async (req, res) => {
  try {
    const { turmaId } = req.params;
    const { nome, matricula } = req.body;

    if (!nome) {
      return res.status(400).json({ message: "Nome é obrigatório" });
    }

    const result = await pool.query(
      "INSERT INTO alunos (turma_id, nome, matricula) VALUES ($1, $2, $3) RETURNING *",
      [turmaId, nome, matricula || null]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Erro ao criar aluno:", error);
    return res.status(500).json({ message: "Erro no servidor" });
  }
});

// ✅ EXCLUIR aluno
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM alunos WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Aluno não encontrado" });
    }

    return res.json({ message: "Aluno excluído com sucesso!" });
  } catch (error) {
    console.error("Erro ao excluir aluno:", error);
    return res.status(500).json({ message: "Erro no servidor" });
  }
});

export default router;