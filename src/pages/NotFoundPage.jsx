import { Link } from 'react-router-dom'
import { MdBloodtype } from 'react-icons/md'
import { RiArrowLeftLine } from 'react-icons/ri'
import Navbar from '../components/layout/Navbar.jsx'

const NotFoundPage = () => (
  <div className="min-h-screen bg-[#f8f9fa]">
    <Navbar />
    <div className="flex items-center justify-center px-6 min-h-[calc(100vh-4rem)]">
      <div className="text-center">
        <div className="w-20 h-20 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <MdBloodtype size={40} className="text-[#b7131a]" />
        </div>
        <h1 className="text-6xl font-black text-slate-800 mb-3">404</h1>
        <p className="text-slate-400 text-lg mb-8">Page not found</p>
        <Link to="/" className="inline-flex items-center gap-2 bg-[#b7131a] text-white font-bold px-6 py-3 rounded-xl hover:opacity-90 transition">
          <RiArrowLeftLine size={16} /> Back to Home
        </Link>
      </div>
    </div>
  </div>
)

export default NotFoundPage
