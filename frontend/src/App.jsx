import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import CheckAuth from './components/checkAuth'
import Tickets from './pages/Tickets'
import TicketDetailsPage from './pages/ticket'
import Login from './pages/login'
import Singup from './pages/singup'
import Admin from './pages/admin'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <BrowserRouter>
      <Routes>
        <Route path='/' element={
          <CheckAuth protected={true}>
            <Tickets/>
          </CheckAuth>}
        />
        <Route path='/tickets/:id' element={
          <CheckAuth protected={true}>
            <TicketDetailsPage/>
          </CheckAuth>}
        />
        <Route path='/login' element={
          <CheckAuth protected={false}>
            <Login/>
          </CheckAuth>}
        />
        <Route path='/signup' element={
          <CheckAuth protected={false}>
            <Singup/>
          </CheckAuth>}
        />
        <Route path='/admin' element={
          <CheckAuth protected={true}>
            <Admin/>
          </CheckAuth>}
        />
      </Routes>
    </BrowserRouter>
    </>
  )
}

export default App
