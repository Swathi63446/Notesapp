import { useState } from 'react';
import { createUserWithEmailAndPassword, auth, addUserToDb } from '../firebase.js';
import { useNavigate } from 'react-router-dom';

const Signup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    try {
      // 1. Create the Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // 2. Store the email in the 'users' collection
      await addUserToDb(userCredential.user.uid, email);

      // 3. **Redirect to login** – user must log in manually
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Signup error:', err);
      setError(
        err.code === 'auth/email-already-in-use' ? 'Email already in use' :
        err.code === 'auth/weak-password' ? 'Password must be 6+ characters' :
        err.code === 'auth/invalid-email' ? 'Invalid email' :
        'Signup failed'
      );
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f0f0' }}>
      <form onSubmit={handleSignup} style={{ padding: '20px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 0 10px rgba(0,0,0,0.1)' }}>
        <h2 style={{ textAlign: 'center' }}>Signup</h2>
        {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ display: 'block', width: '300px', margin: '10px 0', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
          required
        />
        <input
          type="password"
          placeholder="Password (6+ characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ display: 'block', width: '300px', margin: '10px 0', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
          required
          minLength="6"
        />
        <button
          type="submit"
          style={{ width: '100%', padding: '10px', backgroundColor: '#4285F4', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Signup
        </button>
      </form>
    </div>
  );
};

export default Signup;