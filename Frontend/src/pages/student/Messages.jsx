import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Send, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import Avatar from '../../components/common/Avatar';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatTimeAgo } from '../../utils/formatters';

const Messages = () => {
  const { user, setUnreadMessages } = useAuth();
  const { socket } = useSocket() || {};
  const [searchParams, setSearchParams] = useSearchParams();

  const [connections, setConnections] = useState([]);
  const [activePeer, setActivePeer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);

  const fetchConnections = useCallback(async () => {
    try {
      const { data } = await api.get('/requests/connections');
      const list = data.connections || [];
      setConnections(list);

      const paramUserId = searchParams.get('user');
      if (paramUserId) {
        const found = list.find((c) => String(c.student._id) === paramUserId);
        if (found) {
          setActivePeer(found.student);
          return;
        }
      }
      if (!activePeer && list.length > 0) {
        setActivePeer(list[0].student);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoadingList(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  const fetchMessages = useCallback(
    async (peerId) => {
      if (!peerId) return;
      setLoadingChat(true);
      try {
        const { data } = await api.get(`/messages/${peerId}`);
        setMessages(data.messages || []);
        setConnections((prev) =>
          prev.map((c) =>
            String(c.student._id) === String(peerId) ? { ...c, unreadCount: 0 } : c
          )
        );
        const totalUnreadRes = await api.get('/auth/me');
        setUnreadMessages(totalUnreadRes.data.unreadMessages || 0);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoadingChat(false);
      }
    },
    [setUnreadMessages]
  );

  useEffect(() => {
    if (activePeer?._id) {
      fetchMessages(activePeer._id);
    }
  }, [activePeer?._id, fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!socket) return undefined;

    const handleIncoming = (msg) => {
      const senderId = String(msg.sender?._id || msg.sender);
      const receiverId = String(msg.receiver?._id || msg.receiver);
      const peerId = String(activePeer?._id || '');

      if (peerId && (senderId === peerId || receiverId === peerId)) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
      }
    };

    socket.on('message:new', handleIncoming);
    return () => socket.off('message:new', handleIncoming);
  }, [socket, activePeer?._id]);

  const handleSelectPeer = (student) => {
    setActivePeer(student);
    setSearchParams({ user: student._id });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activePeer) return;
    setSending(true);
    try {
      const { data } = await api.post('/messages', {
        receiverId: activePeer._id,
        content: text.trim(),
      });
      setMessages((prev) => {
        if (prev.some((m) => m._id === data.message._id)) return prev;
        return [...prev, data.message];
      });
      setText('');
      setConnections((prev) =>
        prev.map((c) =>
          String(c.student._id) === String(activePeer._id)
            ? { ...c, lastMessage: data.message }
            : c
        )
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  if (loadingList) return <LoadingSpinner label="Loading conversations..." />;

  if (connections.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-extrabold text-slate-900">Messages</h1>
        <EmptyState
          icon={MessageSquare}
          title="No active chat connections"
          description="Send a learning request or accept an incoming request to unlock 1-on-1 messaging with fellow students."
          action={
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Explore Skills
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">Messages</h1>
        <p className="text-sm text-slate-500">
          Coordinate session links, study materials, and campus meetups in real time.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[70vh] min-h-[500px]">
        {/* Left Conversation List */}
        <div className="md:col-span-4 border-r border-slate-200/80 flex flex-col overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-100 bg-slate-50/70">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Connected Students ({connections.length})
            </p>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {connections.map(({ student, lastMessage, unreadCount }) => {
              const isSelected = String(activePeer?._id) === String(student._id);
              return (
                <button
                  key={student._id}
                  type="button"
                  onClick={() => handleSelectPeer(student)}
                  className={`w-full text-left px-4 py-3.5 flex items-center gap-3 transition ${
                    isSelected ? 'bg-indigo-50/80' : 'hover:bg-slate-50'
                  }`}
                >
                  <Avatar src={student.profileImage} name={student.fullName} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900 truncate">{student.fullName}</p>
                      {unreadCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white">
                          {unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {lastMessage ? lastMessage.content : student.college}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Chat Window */}
        <div className="md:col-span-8 flex flex-col overflow-hidden bg-slate-50/40">
          {activePeer ? (
            <>
              <div className="px-5 py-3.5 bg-white border-b border-slate-200/80 flex items-center justify-between">
                <Link to={`/students/${activePeer._id}`} className="flex items-center gap-3">
                  <Avatar src={activePeer.profileImage} name={activePeer.fullName} size="sm" />
                  <div>
                    <p className="text-sm font-bold text-slate-900 hover:text-indigo-600">
                      {activePeer.fullName}
                    </p>
                    <p className="text-xs text-slate-500">{activePeer.college}</p>
                  </div>
                </Link>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {loadingChat ? (
                  <LoadingSpinner label="Loading messages..." />
                ) : messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-sm text-slate-400">
                    Say hello to start coordinating your skill exchange!
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMine = String(msg.sender?._id || msg.sender) === String(user?._id);
                    return (
                      <div
                        key={msg._id}
                        className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                            isMine
                              ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-sm'
                              : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                          }`}
                        >
                          <p className="leading-relaxed break-words">{msg.content}</p>
                          <p
                            className={`text-[10px] mt-1 ${
                              isMine ? 'text-indigo-100 text-right' : 'text-slate-400'
                            }`}
                          >
                            {formatTimeAgo(msg.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              <form
                onSubmit={handleSend}
                className="p-4 bg-white border-t border-slate-200/80 flex items-center gap-3"
              >
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={`Message ${activePeer.fullName}...`}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  disabled={sending || !text.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 transition"
                >
                  <Send className="h-4 w-4" /> Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
              Select a connection to open chat.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;
