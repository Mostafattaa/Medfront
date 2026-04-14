import { Link } from 'react-router-dom'
import { MdBloodtype } from 'react-icons/md'

const PublicNav = () => (
  <header className="bg-white/90 backdrop-blur-md shadow-sm border-b border-slate-100 sticky top-0 z-50 w-full">
    <div className="flex justify-between items-center h-16 px-6 w-full max-w-7xl mx-auto">
      <Link to="/" className="flex items-center gap-2">
        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center border border-slate-200 shadow-sm">
          <MdBloodtype size={20} className="text-[#b7131a]" />
        </div>
        <span className="text-xl font-black tracking-tight">
          <span className="text-[#b7131a]">Med</span>
          <span className="text-[#191c1d]">Bridge</span>
        </span>
      </Link>
      <nav className="hidden md:flex items-center space-x-1">
        {[['Home','/'],['About','/about'],['How It Works','/#how'],['Blockchain','/blockchain']].map(([label,href]) => (
          <Link key={label} to={href}
            className="text-slate-500 font-medium text-sm hover:bg-slate-50 hover:text-slate-800 transition-colors px-3 py-2 rounded-lg">
            {label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-3">
        <Link to="/login" className="text-slate-600 font-semibold text-sm px-4 py-2 rounded-lg hover:bg-slate-50 transition">
          Login
        </Link>
        <Link to="/register" className="bg-[#b7131a] text-white font-bold text-sm px-4 py-2 rounded-xl hover:opacity-90 transition shadow-sm">
          Register
        </Link>
      </div>
    </div>
  </header>
)

export default PublicNav
