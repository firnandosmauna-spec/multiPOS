import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import POSRoot from "./components/POSRoot";

function App() {
  return (
    <Suspense fallback={<div style={{ background: '#0F1117', height: '100vh' }} />}>
      <>
        <Routes>
          <Route path="/*" element={<POSRoot />} />
        </Routes>
      </>
    </Suspense>
  );
}

export default App;
