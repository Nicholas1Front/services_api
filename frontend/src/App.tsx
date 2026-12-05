import { BrowserRouter } from "react-router-dom";
import { QueryProvider } from "@/app/providers/query-provider";
import { AuthProvider } from "@/modules/auth/context/AuthContext";
import { AppRouter } from "@/app/router";

function App() {
  return (
    <QueryProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
      </AuthProvider>
    </QueryProvider>
  );
}

export default App;
