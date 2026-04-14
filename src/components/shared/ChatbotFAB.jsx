import { Link, useLocation } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import { RiRobot2Line } from "react-icons/ri";

const ChatbotFAB = () => {
  const { accessToken } = useAuthStore();
  const location = useLocation();

  // Don't show if not logged in, or if already on the chatbot page
  if (!accessToken || location.pathname === "/chatbot") return null;

  return (
    <Link
      to="/chatbot"
      className="fixed bottom-6 right-6 z-50 flex items-center justify-center p-4 bg-gradient-to-r from-[#b7131a] to-[#db322f] hover:from-[#db322f] hover:to-[#ff4542] text-white rounded-full shadow-2xl hover:shadow-red-500/50 hover:scale-110 transition-all duration-300 group"
      aria-label="Medical AI Chatbot"
    >
      <RiRobot2Line size={28} className="group-hover:animate-bounce" />
      {/* Optional tooltip */}
      <span className="absolute right-16 px-3 py-1 bg-gray-900 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
        Ask AI Assistant
      </span>
    </Link>
  );
};

export default ChatbotFAB;
