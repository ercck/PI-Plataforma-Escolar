import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Login from "./components/Login";
import ProtectedRoute from "./components/ProtectedRoute";

import DashboardProfessor from "./pages/DashboardProfessor";
import TurmasCalendario from "./pages/TurmasCalendario";
import LancarPresencaPage from "./pages/LancarPresencaPage";
import LancarNotasPage from "./pages/LancarNotasPage";
import AcompanharAlunosPage from "./pages/AcompanharAlunosPage";
import Mensagens from "./pages/MensagensPage";
import RelatorioPresencaPage from "./pages/RelatorioPresencaPage";

import "./styles.css";

export default function App() {
  return (
    <Router>
      <div className="container">
        <Routes>
          {/* Pública */}
          <Route path="/" element={<Login />} />

          {/* Protegidas */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardProfessor />
              </ProtectedRoute>
            }
          />
        
          <Route 
            path="/relatorio" 
            element={
              <RelatorioPresencaPage />
              }
         />
          <Route
            path="/turmas-calendario"
            element={
              <ProtectedRoute>
                <TurmasCalendario />
              </ProtectedRoute>
            }
          />

          <Route
            path="/lancar-presenca"
            element={
              <ProtectedRoute>
                <LancarPresencaPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/lancar-notas"
            element={
              <ProtectedRoute>
                <LancarNotasPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/acompanhar-alunos"
            element={
              <ProtectedRoute>
                <AcompanharAlunosPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/mensagens"
            element={
              <ProtectedRoute>
                <Mensagens />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}