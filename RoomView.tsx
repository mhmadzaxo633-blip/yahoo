
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Room, Message } from '../types';
import { getGeminiResponse } from '../services/geminiService';

interface RoomViewProps {
  user: User | null;
  onLoginClick: () => void;
  onDeleteRoom: (id: string) => void;
}

const RoomView: React.FC<RoomViewProps> = ({ user, onLoginClick, onDeleteRoom }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [room, setRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const [isMuted, setIsMuted] = useState(true);
  const [isVideoOff, setIsVideoOff] = useState(true);
  const [isTalking, setIsTalking] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const savedRooms = JSON.parse(localStorage.getItem('lumina_rooms') || '[]');
    const foundRoom = savedRooms.find((r: Room) => r.id === id);
    if (!foundRoom) {
      navigate('/');
      return;
    }
    setRoom(foundRoom);
    setMessages(foundRoom.messages || []);

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [id, navigate]);

  useEffect(() => {
    if (localVideoRef.current && stream) {
      if (localVideoRef.current.srcObject !== stream) {
        localVideoRef.current.srcObject = stream;
      }
    }
  }, [stream, isVideoOff]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    let interval: any;
    if (!isMuted && stream && stream.getAudioTracks().some(t => t.enabled)) {
      interval = setInterval(() => {
        setIsTalking(prev => !prev);
      }, 500);
    } else {
      setIsTalking(false);
    }
    return () => clearInterval(interval);
  }, [isMuted, stream]);

  const toggleMedia = async (type: 'video' | 'audio') => {
    if (!user) {
      onLoginClick();
      return;
    }

    try {
      let currentStream = stream;
      if (!currentStream) {
        currentStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });
        setStream(currentStream);
      }

      if (type === 'video') {
        const nextVideoState = !isVideoOff;
        setIsVideoOff(nextVideoState);
        const videoTrack = currentStream.getVideoTracks()[0];
        if (videoTrack) videoTrack.enabled = !nextVideoState;
      } else {
        const nextAudioState = !isMuted;
        setIsMuted(nextAudioState);
        const audioTrack = currentStream.getAudioTracks()[0];
        if (audioTrack) audioTrack.enabled = !nextAudioState;
      }
    } catch (err) {
      console.error("Media error:", err);
      alert("Access Denied: Grant camera and microphone permissions to initialize media stream.");
    }
  };

  const handleDelete = () => {
    if (!room || !user || room.hostId !== user.id) return;
    const confirmDelete = window.confirm("SYSTEM OVERRIDE: This will destroy the room node. Proceed?");
    if (confirmDelete) {
      setIsDeleting(true);
      setTimeout(() => {
        onDeleteRoom(room.id);
        navigate('/');
      }, 800);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    if (!user) {
      onLoginClick();
      return;
    }

    const userMessage: Message = {
      id: Math.random().toString(36).substring(7),
      senderId: user.id,
      senderName: user.name,
      senderAvatar: user.avatar,
      text: inputText,
      timestamp: Date.now()
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputText('');
    
    if (room) {
      const savedRooms = JSON.parse(localStorage.getItem('lumina_rooms') || '[]');
      const updatedRooms = savedRooms.map((r: Room) => 
        r.id === room.id ? { ...r, messages: newMessages } : r
      );
      localStorage.setItem('lumina_rooms', JSON.stringify(updatedRooms));
    }

    if (inputText.toLowerCase().includes('lumina') || inputText.includes('?')) {
      setIsTyping(true);
      const aiText = await getGeminiResponse(room?.name || 'Lumina Room', messages, inputText);
      
      const aiMessage: Message = {
        id: Math.random().toString(36).substring(7),
        senderId: 'lumina-ai',
        senderName: 'Lumina Assistant',
        senderAvatar: 'https://picsum.photos/seed/lumina/100/100',
        text: aiText,
        timestamp: Date.now(),
        isAI: true
      };

      setMessages(prev => {
        const withAI = [...prev, aiMessage];
        if (room) {
          const savedRooms = JSON.parse(localStorage.getItem('lumina_rooms') || '[]');
          const updatedRooms = savedRooms.map((r: Room) => 
            r.id === room.id ? { ...r, messages: withAI } : r
          );
          localStorage.setItem('lumina_rooms', JSON.stringify(updatedRooms));
        }
        return withAI;
      });
      setIsTyping(false);
    }
  };

  if (!room) return <div className="p-20 text-center text-slate-500 font-black uppercase tracking-[0.5em]">Establishing Connection...</div>;

  const isAdmin = user?.id === room.hostId;

  return (
    <div className={`flex flex-col lg:flex-row gap-8 h-[calc(100vh-160px)] transition-all duration-700 ${isDeleting ? 'opacity-0 scale-95 blur-2xl' : 'opacity-100'}`}>
      
      {/* Participant Sidebar */}
      <div className="lg:w-80 flex flex-col gap-6 h-full">
        {/* Local Stream Card */}
        <div className={`relative aspect-square lg:aspect-video rounded-[2.5rem] bg-slate-900 border-2 overflow-hidden shadow-3xl transition-all duration-700 ${!isMuted && isTalking ? 'border-indigo-500 shadow-indigo-500/40 ring-4 ring-indigo-500/10' : 'border-white/5'}`}>
          <video 
            ref={localVideoRef} 
            autoPlay 
            muted 
            playsInline 
            className={`w-full h-full object-cover mirror transition-opacity duration-500 ${isVideoOff ? 'opacity-0' : 'opacity-100'}`}
          />

          {isVideoOff && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-2xl">
              <div className="w-20 h-20 rounded-full bg-slate-900 flex items-center justify-center mb-4 border border-white/5 shadow-2xl">
                 <svg className="w-8 h-8 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                 </svg>
              </div>
              <span className="text-[10px] text-slate-500 font-black uppercase tracking-[0.3em]">Feed Offline</span>
            </div>
          )}
          
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3">
             <button 
               onClick={() => toggleMedia('audio')}
               className={`p-4 rounded-[1.5rem] backdrop-blur-3xl transition-all transform active:scale-90 shadow-2xl ${isMuted ? 'bg-red-500/90 text-white' : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'}`}
             >
               {isMuted ? (
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /><line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="2.5" /></svg>
               ) : (
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
               )}
             </button>
             <button 
               onClick={() => toggleMedia('video')}
               className={`p-4 rounded-[1.5rem] backdrop-blur-3xl transition-all transform active:scale-90 shadow-2xl ${isVideoOff ? 'bg-red-500/90 text-white' : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'}`}
             >
               {isVideoOff ? (
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /><line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="2.5" /></svg>
               ) : (
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
               )}
             </button>
          </div>
        </div>

        {/* Info & Participants */}
        <div className="flex-1 p-8 rounded-[2.5rem] glass border-white/5 flex flex-col overflow-hidden backdrop-blur-3xl">
          <button 
            onClick={() => navigate('/')}
            className="group flex items-center gap-3 text-slate-500 hover:text-white mb-8 transition-all text-[10px] font-black uppercase tracking-widest"
          >
            <div className="w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-white/10">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            </div>
            Disconnect
          </button>
          
          <div className="mb-8">
            <h2 className="text-2xl font-black text-white leading-tight mb-2">{room.name}</h2>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
              <p className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">#{room.category}</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-6 pr-2 custom-scrollbar">
            <h4 className="text-[9px] font-black text-slate-600 uppercase tracking-[0.3em] pb-2 border-b border-white/5">Active Entities</h4>
            
            <div className="flex items-center gap-4">
              <div className="relative">
                <img src={isAdmin ? user?.avatar : `https://picsum.photos/seed/${room.hostId}/100/100`} className="w-12 h-12 rounded-2xl border-2 border-indigo-500/30 object-cover shadow-xl" alt="admin" />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-indigo-500 rounded-full border-4 border-slate-900"></div>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-black truncate text-white">{room.hostName}</span>
                <span className="text-[9px] text-indigo-400 font-black uppercase tracking-widest opacity-70">Admin</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 p-[2px]">
                <img src="https://picsum.photos/seed/lumina/100/100" className="w-full h-full rounded-[0.9rem] object-cover" alt="ai" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-black text-slate-300">Lumina AI</span>
                <span className="text-[9px] text-purple-400 font-black uppercase tracking-widest opacity-70">Co-Host</span>
              </div>
            </div>
          </div>

          {isAdmin && (
            <div className="mt-8 pt-8 border-t border-white/5 space-y-4">
              <div className="flex items-center gap-2 px-1">
                 <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                 <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Nuclear Options</span>
              </div>
              <button 
                onClick={handleDelete}
                className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all border border-red-500/20 active:scale-95 shadow-2xl"
              >
                Terminate Node
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Spatial Panel */}
      <div className="flex-1 flex flex-col glass rounded-[3rem] border-white/5 overflow-hidden shadow-3xl relative">
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-10 space-y-10 scroll-smooth bg-gradient-to-b from-transparent via-slate-950/20 to-slate-950/40 custom-scrollbar"
        >
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-8 animate-in fade-in duration-1000">
              <div className="w-24 h-24 rounded-[2.5rem] bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl rotate-12">
                <svg className="w-10 h-10 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div className="text-center space-y-2">
                <p className="text-xl font-black text-slate-700 tracking-tight">The Stage is Set</p>
                <p className="text-[10px] text-slate-800 font-black uppercase tracking-[0.3em]">Waiting for your input...</p>
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`flex items-start gap-6 animate-in slide-in-from-bottom-4 duration-500 ${m.isAI ? 'bg-indigo-500/5 -mx-10 px-10 py-8 border-y border-indigo-500/10' : ''}`}>
                <div className="relative flex-shrink-0">
                  <img src={m.senderAvatar} className="w-12 h-12 rounded-[1.2rem] border-2 border-white/10 shadow-2xl object-cover" alt={m.senderName} />
                  {m.senderId === room.hostId && (
                    <div className="absolute -top-1 -right-1 bg-indigo-600 text-white p-1 rounded-lg shadow-xl scale-75 border-2 border-slate-950">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 pt-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`text-sm font-black tracking-tight ${m.isAI ? 'text-indigo-400 italic' : 'text-white'}`}>
                      {m.senderName}
                    </span>
                    <span className="text-[10px] text-slate-700 font-bold tracking-widest">{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className={`text-[15px] leading-relaxed whitespace-pre-wrap break-words ${m.isAI ? 'text-indigo-100 font-medium font-serif italic opacity-90' : 'text-slate-300 font-medium'}`}>
                    {m.text}
                  </div>
                </div>
              </div>
            ))
          )}
          {isTyping && (
            <div className="flex items-center gap-6 px-4 animate-pulse">
              <div className="w-12 h-12 bg-white/5 rounded-[1.2rem] border border-white/5"></div>
              <div className="space-y-3 flex-1">
                <div className="w-32 h-2.5 bg-white/5 rounded-full"></div>
                <div className="w-full h-2.5 bg-white/5 rounded-full"></div>
              </div>
            </div>
          )}
        </div>

        {/* Spatial Input Dock */}
        <div className="p-8 bg-slate-950/60 border-t border-white/5 backdrop-blur-3xl">
          <form onSubmit={sendMessage} className="relative group">
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={user ? "Synthesize a thought..." : "Port connection required..."}
              disabled={!user}
              className="w-full bg-slate-900/50 border border-white/10 rounded-[2rem] pl-8 pr-32 py-6 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500/40 outline-none transition-all placeholder:text-slate-700 text-white font-bold shadow-2xl"
            />
            <button 
              type="submit"
              disabled={!user || !inputText.trim()}
              className="absolute right-3 top-3 bottom-3 px-8 bg-white text-slate-950 rounded-[1.5rem] font-black uppercase text-[10px] tracking-widest hover:scale-105 disabled:opacity-5 transition-all active:scale-95 shadow-xl flex items-center gap-3"
            >
              Transmit
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5-5 5M6 7l5 5-5 5" /></svg>
            </button>
          </form>
          
          <div className="flex items-center justify-between mt-8 px-4">
             <div className="flex gap-8">
               <button className="text-slate-700 hover:text-indigo-400 transition-colors" title="Reaction">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
               </button>
               <button className="text-slate-700 hover:text-indigo-400 transition-colors" title="File">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.414a4 4 0 00-5.656-5.656l-6.415 6.414a6 6 0 108.486 8.486L20.5 13" /></svg>
               </button>
             </div>
             
             <div className="flex items-center gap-6">
               {!isMuted && (
                 <div className="flex items-center gap-2 bg-indigo-500/10 px-4 py-2 rounded-full border border-indigo-500/20">
                   <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Mic Active</span>
                 </div>
               )}
               <div className="flex items-center gap-3">
                 <div className="w-1.5 h-1.5 rounded-full bg-slate-800"></div>
                 <span className="text-[10px] text-slate-700 font-black uppercase tracking-[0.3em]">Quantum Encrypted</span>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomView;
