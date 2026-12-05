import { Navigate, Route, Routes } from "react-router-dom";

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<main className="min-h-svh" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
