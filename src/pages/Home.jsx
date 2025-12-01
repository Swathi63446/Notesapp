import { useEffect, useState } from 'react';
import { auth, db, signOut } from '../firebase.js';
import { collection, addDoc, query, where, onSnapshot } from 'firebase/firestore';
import NoteList from '../components/NoteList.jsx';
import SearchBar from '../components/SearchBar.jsx';

const Home = () => {
  const [notes, setNotes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    const ownQ = query(collection(db, 'notes'), where('owner', '==', user.uid));
    const sharedQ = query(collection(db, 'notes'), where('sharedWith', 'array-contains', user.email));

    let own = [], shared = [];

    const unsubOwn = onSnapshot(ownQ, (snap) => {
      own = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      mergeNotes();
    });

    const unsubShared = onSnapshot(sharedQ, (snap) => {
      shared = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      mergeNotes();
    });

    const mergeNotes = () => {
      const merged = [...own];
      shared.forEach(s => {
        if (!merged.some(m => m.id === s.id)) merged.push(s);
      });
      setNotes(merged);
    };

    return () => {
      unsubOwn();
      unsubShared();
    };
  }, [user]);

  const createNote = async () => {
    await addDoc(collection(db, 'notes'), {
      title: 'New Note',
      content: '',
      color: '#ffffff',
      tags: [],
      owner: user.uid,
      sharedWith: []
    });
  };

  const filtered = notes.filter(n =>
    n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    n.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleLogout = async () => {
    await signOut(auth); // Correct: pass `auth`
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ margin: 0, color: '#333' }}>My Notes</h1>
        <button
          onClick={handleLogout}
          style={{
            padding: '10px 16px',
            backgroundColor: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          Logout
        </button>
      </div>

      <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />

      <button
        onClick={createNote}
        style={{
          margin: '10px 0',
          padding: '10px 16px',
          backgroundColor: '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '14px'
        }}
      >
        + Create New Note
      </button>

      <NoteList notes={filtered} user={user} />
    </div>
  );
};

export default Home;