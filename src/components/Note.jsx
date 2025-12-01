import { useState } from 'react';
import { db, deleteDoc, doc, updateDoc, getUserByEmail } from '../firebase.js';
import { ChromePicker } from 'react-color';

const Note = ({ note, user }) => {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [color, setColor] = useState(note.color);
  const [tags, setTags] = useState(note.tags.join(', '));
  const [shareEmail, setShareEmail] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [error, setError] = useState('');

  const isOwner = note.owner === user.uid;
  const canEdit = isOwner || note.sharedWith.includes(user.email);

  const save = async (field, value) => {
    const updates = {};
    if (field === 'title') { updates.title = value; setTitle(value); }
    if (field === 'content') { updates.content = value; setContent(value); }
    if (field === 'tags') { updates.tags = value.split(',').map(t => t.trim()); setTags(value); }
    if (field === 'color') { updates.color = value; setColor(value); }
    await updateDoc(doc(db, 'notes', note.id), updates);
  };

  const handleDelete = async () => isOwner && await deleteDoc(doc(db, 'notes', note.id));

  const handleShare = async () => {
    const target = await getUserByEmail(shareEmail);
    if (!target) return setError('User not found');
    if (note.sharedWith.includes(shareEmail)) return setError('Already shared');
    await updateDoc(doc(db, 'notes', note.id), { sharedWith: arrayUnion(shareEmail) });
    setShareEmail('');
    setError('');
  };

  return (
    <div style={{ width: '300px', padding: '10px', backgroundColor: color, borderRadius: '8px', boxShadow: '0 0 5px rgba(0,0,0,0.1)' }}>
      <input type="text" value={title} onChange={e => save('title', e.target.value)} disabled={!canEdit} style={{ width: '100%', border: 'none', background: 'transparent', fontSize: '18px', fontWeight: 'bold', marginBottom: '10px' }} />
      <textarea value={content} onChange={e => save('content', e.target.value)} disabled={!canEdit} style={{ width: '100%', height: '150px', border: 'none', background: 'transparent', resize: 'none' }} />
      <input type="text" placeholder="Tags (comma separated)" value={tags} onChange={e => save('tags', e.target.value)} disabled={!canEdit} style={{ width: '100%', border: '1px solid #ccc', padding: '5px', marginBottom: '10px' }} />

      {canEdit && (
        <>
          <button onClick={() => setShowPicker(!showPicker)} style={{ marginRight: '10px', padding: '5px', cursor: 'pointer' }}>Change Color</button>
          {showPicker && <ChromePicker color={color} onChangeComplete={c => { save('color', c.hex); setShowPicker(false); }} />}
        </>
      )}

      {isOwner && (
        <>
          <input type="email" placeholder="Share with email" value={shareEmail} onChange={e => setShareEmail(e.target.value)} style={{ width: '100%', margin: '10px 0', padding: '5px' }} />
          <button onClick={handleShare} style={{ padding: '5px', backgroundColor: '#2196F3', color: 'white', border: 'none', cursor: 'pointer' }}>Share</button>
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <button onClick={handleDelete} style={{ padding: '5px', backgroundColor: '#f44336', color: 'white', border: 'none', cursor: 'pointer', marginLeft: '10px' }}>Delete</button>
        </>
      )}

      <p style={{ fontSize: '12px', color: '#666' }}>Shared with: {note.sharedWith.join(', ')}</p>
    </div>
  );
};

export default Note;