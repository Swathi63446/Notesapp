import Note from './Note.jsx';

const NoteList = ({ notes, user }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
    {notes.map(note => <Note key={note.id} note={note} user={user} />)}
  </div>
);

export default NoteList;