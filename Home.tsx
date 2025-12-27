
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Room, User } from '../types';

interface HomeProps {
  rooms: Room[];
  onCreateRoom: (name: string, description: string, category: string) => void;
  user: User | null;
}

const Home: React.FC<HomeProps> = ({ rooms, onCreateRoom, user }) => {
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState('General');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && desc.trim()) {
      onCreateRoom(name, desc, category);
      setName('');
      setDesc('');
      setShowCreate(false);
    }
  };

  return (
    <div className="pb-20 space-y-16">
      {/* Hero Section */}
      <section className="relative pt-10 pb-6 text-center lg:text-left flex flex-col lg:flex-row items-center justify-between gap-12">
        <div className="max-w-2xl space-y-6 animate-in slide-in-from-left duration-1000">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            Next-Gen Collaboration
          </div>
          <h1 className="text-5xl lg:text-7xl font-black text-white leading-[1.1] tracking-tight">
            Where Big Ideas <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent italic">Sync.</span>
          </h1>
          <p className="text-xl text-slate-400 font-medium leading-relaxed">
            Architect your own space, host global summits, and evolve your ideas with Lumina's resident AI co-hosts.
          </p>
          
          <div className="flex flex-wrap gap-4 pt-4">
            {user ? (
              <button
                onClick={() => setShowCreate(!showCreate)}
                className="group relative px-8 py-4 bg-indigo-600 rounded-2xl text-white font-black uppercase tracking-widest text-xs hover:bg-indigo-500 transition-all shadow-2xl shadow-indigo-600/30 overflow-hidden active:scale-95"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                Launch Room
              </button>
            ) : (
              <button className="px-8 py-4 bg-white text-slate-900 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-100 transition-all shadow-xl active:scale-95">
                Start Exploring
              </button>
            )}
            <div className="flex items-center gap-2 px-6 py-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
              <div className="flex -space-x-3">
                {[1, 2, 3].map(i => (
                  <img key={i} src={`https://picsum.photos/seed/user${i}/40/40`} className="w-8 h-8 rounded-full border-2 border-slate-900 object-cover" alt="user" />
                ))}
              </div>
              <span className="text-xs font-bold text-slate-400 ml-2">1.2k Active Now</span>
            </div>
          </div>
        </div>
        
        <div className="hidden lg:block relative w-full max-w-md animate-float">
          <div className="absolute inset-0 bg-indigo-500/30 blur-[100px] rounded-full"></div>
          <div className="relative glass p-4 rounded-[2.5rem] border-white/10 shadow-2xl">
            <img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80" className="rounded-[2rem] grayscale opacity-80" alt="abstract" />
            <div className="absolute -bottom-6 -right-6 p-6 glass rounded-3xl border-white/10 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center">
                   <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
                <div>
                  <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Active System</div>
                  <div className="text-sm font-bold text-white">Lumina Core v2.1</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Create Form Modal Style */}
      {showCreate && (
        <div className="p-8 rounded-[2.5rem] glass border-white/10 animate-in zoom-in-95 duration-500 shadow-3xl">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-6">
              <h3 className="text-2xl font-black text-white">Project Configuration</h3>
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Room Identifier</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-700 font-medium" 
                  placeholder="The Innovation Lab"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Category Tag</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-indigo-500 outline-none transition-all appearance-none font-bold"
                >
                  <option>General</option>
                  <option>Technology</option>
                  <option>Gaming</option>
                  <option>Art</option>
                  <option>Lifestyle</option>
                </select>
              </div>
            </div>
            <div className="space-y-6">
               <h3 className="text-2xl font-black text-white">Mission Statement</h3>
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Briefing</label>
                <textarea 
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-indigo-500 outline-none h-32 resize-none transition-all font-medium" 
                  placeholder="Define the scope and goals of this space..."
                  required
                />
              </div>
              <div className="flex justify-end gap-4">
                <button 
                  type="button" 
                  onClick={() => setShowCreate(false)}
                  className="px-6 py-2 text-slate-500 hover:text-white transition-colors font-bold uppercase text-[10px] tracking-widest"
                >
                  Discard
                </button>
                <button 
                  type="submit"
                  className="px-8 py-4 bg-indigo-600 rounded-2xl hover:bg-indigo-500 transition-all font-black uppercase text-[10px] tracking-[0.2em] text-white shadow-2xl shadow-indigo-600/30 active:scale-95"
                >
                  Initialize System
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Rooms Grid */}
      <div className="space-y-8">
        <div className="flex items-center justify-between">
           <h2 className="text-3xl font-black text-white">Active Nodes</h2>
           <div className="flex gap-2">
             <button className="p-3 rounded-xl glass border-white/10 hover:bg-white/5 transition-colors">
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7"/></svg>
             </button>
           </div>
        </div>

        {rooms.length === 0 ? (
          <div className="p-20 text-center rounded-[3rem] border-2 border-dashed border-white/5 glass">
             <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">No Active Systems Detected</p>
             <button onClick={() => setShowCreate(true)} className="mt-4 text-indigo-400 hover:text-indigo-300 font-black text-xs uppercase tracking-widest">Deploy First Room</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {rooms.map((room) => (
              <Link 
                key={room.id} 
                to={`/room/${room.id}`}
                className="group relative flex flex-col p-8 rounded-[2.5rem] glass border-white/10 hover:border-indigo-500/40 transition-all duration-500 hover:-translate-y-2"
              >
                <div className="absolute top-0 right-10 -translate-y-1/2 px-4 py-1.5 rounded-full bg-indigo-600 text-white text-[9px] font-black uppercase tracking-widest shadow-xl opacity-0 group-hover:opacity-100 transition-opacity">
                  System Active
                </div>
                
                <div className="flex justify-between items-start mb-6">
                  <span className="px-3 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 text-[9px] font-black uppercase tracking-widest border border-indigo-500/20">
                    {room.category}
                  </span>
                  <div className="flex -space-x-3">
                    {[1,2,3].map(i => (
                      <img key={i} src={`https://picsum.photos/seed/${room.id + i}/100/100`} className="w-9 h-9 rounded-xl border-2 border-slate-900 object-cover shadow-lg" alt="user" />
                    ))}
                  </div>
                </div>

                <h3 className="text-2xl font-black mb-3 group-hover:text-indigo-400 transition-colors leading-tight">{room.name}</h3>
                <p className="text-slate-400 text-sm font-medium line-clamp-2 mb-8 leading-relaxed">
                  {room.description}
                </p>

                <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img src={`https://picsum.photos/seed/${room.hostId}/100/100`} className="w-8 h-8 rounded-lg border border-white/10 object-cover" alt="host" />
                    <span className="text-xs font-bold text-slate-300">{room.hostName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-green-400 text-[10px] font-black uppercase tracking-widest">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,1)]"></div>
                    Online
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
