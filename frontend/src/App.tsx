import { BrowserRouter } from "react-router-dom";
import { QueryProvider } from "@/app/providers/query-provider";
import { AppRouter } from "@/app/router";

function App() {
  return (
    <QueryProvider>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </QueryProvider>
  );
}

export default App;
