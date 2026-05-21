import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import { RiChatHeartFill } from "react-icons/ri";

const ChatbotFAB = () => {
  const { accessToken } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);

  // Don't show if already on the chatbot page
  if (location.pathname === "/chatbot") return null;

  return (
    <>
      <button
        onClick={() => {
          if (!accessToken) {
            setShowModal(true);
          } else {
            navigate("/chatbot");
          }
        }}
        className="fixed bottom-6 right-6 z-50 flex items-center justify-center p-4 bg-gradient-to-r from-[#b7131a] to-[#db322f] hover:from-[#db322f] hover:to-[#ff4542] text-white rounded-full shadow-2xl hover:shadow-red-500/50 hover:scale-110 transition-all duration-300 group"
        aria-label="Medical AI Chatbot"
      >
        <RiChatHeartFill size={28} className="group-hover:scale-110 transition-transform duration-300" />
        {/* Optional tooltip */}
        <span className="absolute right-16 px-3 py-1 bg-gray-900 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Ask AI Assistant
        </span>
      </button>

      {/* Login Required Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full mx-auto shadow-2xl border border-slate-100 transform transition-all scale-100 duration-300">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-red-50 text-[#db322f] rounded-full flex items-center justify-center mb-4">
                <RiChatHeartFill size={36} className="animate-pulse" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Login Required</h3>
              <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                To chat with our medical AI assistant and check blood eligibility or compatibility, please log in to your account.
              </p>
              <div className="flex flex-col w-full gap-2.5">
                <button
                  onClick={() => {
                    setShowModal(false);
                    navigate("/login");
                  }}
                  className="w-full py-3 bg-gradient-to-r from-[#b7131a] to-[#db322f] text-white font-extrabold text-sm rounded-xl hover:opacity-90 transition shadow-lg shadow-red-500/20"
                >
                  Log In
                </button>
                <button
                  onClick={() => {
                    setShowModal(false);
                    navigate("/register");
                  }}
                  className="w-full py-3 bg-slate-100 text-slate-700 font-bold text-sm rounded-xl hover:bg-slate-200 transition"
                >
                  Create an Account
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="mt-2 text-sm text-slate-400 hover:text-slate-600 font-bold transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatbotFAB;

