import { BrowserRouter as Router, Route, Routes } from "react-router-dom"
import DashboardPage from "./pages/DashboardPage"
import FeedbackPage from "./pages/FeedbackPage"

function App() {

  return (
    <Router>
      <Routes>
        <Route path='/' element={<DashboardPage />} />
        <Route path='/viewer/uploads/:imageId' element={<FeedbackPage />} />
      </Routes>
    </Router>
  )
}

export default App
