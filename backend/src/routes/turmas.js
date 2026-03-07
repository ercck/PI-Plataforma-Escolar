import express from "express";
import pool from "../config/database.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

// LISTAR TURMAS - TABELA turmas
router.get("/", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM turmas ORDER BY id DESC"
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro no servidor" });
  }
});

// CRIAR TURMA
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { nome, serie, ano_letivo, calendario } = req.body;

    const result = await pool.query(
        "INSERT INTO turmas (nome, serie, ano_letivo, calendario) VALUES ($1, $2, $3, $4::jsonb) RETURNING *",
        [nome, serie, ano_letivo, JSON.stringify(calendario || [])]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro no servidor" });
  }
});

// EXCLUIR TURMA
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM turmas WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Turma não encontrada" });
    }

    return res.json({ message: "Turma excluída com sucesso!" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erro no servidor" });
  }
});

export default router;