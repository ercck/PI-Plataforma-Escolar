import React from "react";
import { useNavigate } from "react-router-dom";

export default function DashboardProfessor() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));
  const nome = user?.name || "Professor";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const goToTurmasCalendario = () => {
    navigate("/turmas-calendario");
  };

  const goToLancarPresenca = () => {
    navigate("/lancar-presenca");
  };

  const goToLancarNotas = () => {
    navigate("/lancar-notas");
  };

  const goToAcompanharAlunos = () => {
    navigate("/acompanhar-alunos");
  };

  const goToMensagens = () => {
    navigate("/mensagens");
  };

  return (
    <div className="card">
      <h2>Bem-vindo, {nome}!</h2>
      <p>O que você gostaria de fazer hoje?</p>

      <button onClick={goToTurmasCalendario}>Turmas e Calendário</button>
      <button onClick={goToLancarPresenca}>Lançar Presença</button>
      <button onClick={goToLancarNotas}>Lançar Notas</button>
      <button onClick={goToAcompanharAlunos}>Acompanhar Alunos</button>
      <button onClick={goToMensagens}>Mensagens</button>
      <button onClick={handleLogout}>Sair</button>
    </div>
  );
}