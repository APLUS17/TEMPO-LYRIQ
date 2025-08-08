import { Routes, Route, useRoutes } from "react-router-dom";
import Home from "./components/home";
import routes from "tempo-routes";

function App() {
  return (
    <>
      {import.meta.env.VITE_TEMPO && useRoutes(routes)}
      <Routes>
        {import.meta.env.VITE_TEMPO && <Route path="/tempobook/*" />}
        <Route path="/" element={<Home />} />
      </Routes>
    </>
  );
}

export default App;
