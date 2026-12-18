import Header from './components/Header'
import LandingPage from './pages/LandingPage';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import './App.css'

function App() {

  return (
    <BrowserRouter>
    <div> 
      <Header />
      <LandingPage />
      <Routes>
      <Route />
      </Routes>
    </div>
    </BrowserRouter>
  )
}

export default App
