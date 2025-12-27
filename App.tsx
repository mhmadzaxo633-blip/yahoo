
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import RoomView from './pages/RoomView';
import AuthModal from './components/AuthModal';
import ProfileModal from './components/ProfileModal';
import { User, Room } from './types';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [rooms, setRooms] = useState<Room[]>([]);

  useEffect(() => {
    const savedUser = localStorage.getItem('lumina_user');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));

    const savedRooms = localStorage.getItem('lumina_rooms');
    if (savedRooms) {
      setRooms(JSON.parse(savedRooms));
    } else {
      // Initial rooms have been cleared as requested. 
      // Starting with an empty list for a fresh user experience.
      const initialRooms: Room[] = [];
      setRooms(initialRooms);
      localStorage.setItem('lumina_rooms', JSON.stringify(initialRooms));
    }
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('lumina_user', JSON.stringify(user));
    setIsAuthModalOpen(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('lumina_user');
  };

  const handleUpdateProfile = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('lumina_user', JSON.stringify(updatedUser));
    
    // Also update host names in rooms owned by this user
    const updatedRooms = rooms.map(r => 
      r.hostId === updatedUser.id ? { ...r, hostName: updatedUser.name } : r
    );
    setRooms(updatedRooms);
    localStorage.setItem('lumina_rooms', JSON.stringify(updatedRooms));
  };

  const createRoom = (name: string, description: string, category: string) => {
    if (!currentUser) return;
    const newRoom: Room = {
      id: Math.random().toString(36).substring(7),
      name,
      description,
      hostId: currentUser.id,
      hostName: currentUser.name,
      participants: [currentUser],
      messages: [],
      createdAt: Date.now(),
      category
    };
    const updatedRooms = [...rooms, newRoom];
    setRooms(updatedRooms);
    localStorage.setItem('lumina_rooms', JSON.stringify(updatedRooms));
  };

  const deleteRoom = (roomId: string) => {
    const updatedRooms = rooms.filter(r => r.id !== roomId);
    setRooms(updatedRooms);
    localStorage.setItem('lumina_rooms', JSON.stringify(updatedRooms));
  };

  return (
    <Router>
      <div className="min-h-screen bg-slate-900 text-slate-100 selection:bg-indigo-500/30">
        <Navbar 
          user={currentUser} 
          onLoginClick={() => setIsAuthModalOpen(true)} 
          onProfileClick={() => setIsProfileModalOpen(true)}
          onLogout={handleLogout} 
        />
        
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home rooms={rooms} onCreateRoom={createRoom} user={currentUser} />} />
            <Route path="/room/:id" element={<RoomView user={currentUser} onLoginClick={() => setIsAuthModalOpen(true)} onDeleteRoom={deleteRoom} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        {isAuthModalOpen && (
          <AuthModal 
            onClose={() => setIsAuthModalOpen(false)} 
            onAuthSuccess={handleLogin} 
          />
        )}

        {isProfileModalOpen && currentUser && (
          <ProfileModal
            user={currentUser}
            onClose={() => setIsProfileModalOpen(false)}
            onSave={handleUpdateProfile}
          />
        )}
      </div>
    </Router>
  );
};

export default App;
