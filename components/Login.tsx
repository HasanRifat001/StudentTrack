
import React, { useState } from 'react';
import { User, UserRole } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.ADMIN);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simplified Mock Login Logic
    if (role === UserRole.ADMIN) {
      onLogin({ id: 'admin-1', username: 'admin', role: UserRole.ADMIN });
    } else {
      // Mock finding a student
      onLogin({ 
        id: 'student-1', 
        username: 'abir', 
        role: UserRole.STUDENT,
        studentData: {
          id: "101",
          name: "Abir Hossain",
          institution: "Dhaka College",
          parentName: "Kamal Hossain",
          parentProfession: "Teacher",
          parentMobile: "01711223344",
          studentMobile: "01822334455",
          email: "abir@example.com",
          monthlyFee: 2500,
          paymentStatus: "Unpaid",
          classId: "10"
        }
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-indigo-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-2xl text-white text-3xl font-bold mb-4">ST</div>
          <h2 className="text-3xl font-bold text-slate-800">Welcome Back</h2>
          <p className="text-slate-500 mt-2">Sign in to manage StudentTrack</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setRole(UserRole.ADMIN)}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${role === UserRole.ADMIN ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => setRole(UserRole.STUDENT)}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${role === UserRole.STUDENT ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}
            >
              Student
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Username</label>
            <input
              type="text"
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
            <input
              type="password"
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200 transition-all transform active:scale-[0.98]"
          >
            Sign In
          </button>
        </form>
        
        <p className="mt-8 text-center text-xs text-slate-400">
          Hint: Use any credentials to log in. Role determines view.
        </p>
      </div>
    </div>
  );
};

export default Login;
