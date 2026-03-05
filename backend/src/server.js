import turmasRoutes from "./routes/turmas.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./config/database.js";
import authRoutes from "./routes/auth.js";
import authMiddleware from "./middlewares/authMiddleware.js";
import alunosRoutes from "./routes/alunos.js";
import presencasRoutes from "./routes/presencas.js";
import relatoriosRoutes from "./routes/relatorios.js";
import aulasRoutes from "./routes/aulas.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));
app.use(express.json());
app.use("/auth", authRoutes);
app.use("/turmas", turmasRoutes);
app.use("/alunos", alunosRoutes);
app.use("/presencas", presencasRoutes);
app.use("/relatorios", relatoriosRoutes);
app.use("/aulas", aulasRoutes);


app.get("/", (req, res) => {
  res.send("🚀 API da Plataforma Escolar está rodando!");
});

app.get("/me", authMiddleware, (req, res) => {
  res.json({ message: "Você está autenticado!", user: req.user });
});

// 👇 TESTE DE CONEXÃO COM O BANCO
pool.connect()
  .then(() => {
    console.log("✅ Conectado ao PostgreSQL!");
  })
  .catch((err) => {
    console.error("❌ Erro ao conectar no banco:", err);
  });

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});