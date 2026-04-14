import { RiBellLine } from 'react-icons/ri'

const NotificationCard = ({ notification, onRead }) => {
  const time = new Date(notification.createdAt).toLocaleDateString('en-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

  return (
    <div
      onClick={() => !notification.isRead && onRead?.(notification._id)}
      className={`flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-all hover:bg-slate-50 ${!notification.isRead ? 'bg-blue-50/50' : 'bg-white'}`}
    >
      <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${!notification.isRead ? 'bg-primary text-white' : 'bg-slate-100 text-slate-400'}`}>
        <RiBellLine size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm leading-relaxed ${!notification.isRead ? 'font-semibold text-slate-800' : 'text-slate-600'}`}>
          {notification.objective}
        </p>
        <p className="text-xs text-slate-400 mt-1">{time}</p>
      </div>
      {!notification.isRead && <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1.5" />}
    </div>
  )
}

export default NotificationCard
