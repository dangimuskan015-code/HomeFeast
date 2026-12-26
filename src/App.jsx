
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Navbar from './Navbar'
import Home from './pages/Home'
import Explore from './pages/Explore'
import About from './pages/About'
import Contact from './pages/Contact'
import Footer from './Footer'
import MealDetails from './pages/MealDetails'
import Cart from './pages/Cart'

import { CartProvider } from './CartContext'
import Checkout from './pages/Checkout'
import Orders from './pages/Orders'
import Login from './pages/Login'
import Profile from './Profile'
import CookRegister from './pages/CookRegister'
import AdminDashboard from './pages/AdminDashboard'
import CookApplications from './pages/CookApplications'
import AdminOrders from './pages/AdminOrders'
import ExploreSubscriptions from './pages/ExploreSubscriptions'
import Subscriptions from './pages/Subscriptions'
import CookDashboard from './pages/CookDashboard'

import './App.css'

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <div className="app">

          <Navbar />

          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/explore" element={<Explore />} />
            <Route path="/cook-register" element={<CookRegister />} />
            <Route path="/meal/:id" element={<MealDetails />} />

            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<Orders />} />

            <Route path="/profile" element={<Profile />} />
            <Route path="/login" element={<Login />} />

            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />

            {/* Subscription Pages */}
            <Route
              path="/explore-subscriptions"
              element={<ExploreSubscriptions />}
            />

            <Route
              path="/subscriptions"
              element={<Subscriptions />}
            />

            {/* Admin Pages */}
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/applications" element={<CookApplications />} />
            <Route path="/admin/orders" element={<AdminOrders />} />

            {/* Cook Dashboard */}
            <Route path="/cook-dashboard" element={<CookDashboard />} />

          </Routes>

          <Footer />

        </div>
      </BrowserRouter>
    </CartProvider>
  )
}

export default App
