
import React, { useState } from 'react';
import { UserAccount, UserRole, Student } from '../types';

interface LoginProps {
  onLogin: (user: UserAccount) => void;
  onSetupSuperAdmin: (email: string) => void;
  onRegisterStudent: (student: Student) => void;
  onRegisterManager: (manager: UserAccount) => void;
  students: Student[];
  admins: UserAccount[];
  superAdminEmail: string | null;
}

const Login: React.FC<LoginProps> = ({ onLogin, onSetupSuperAdmin, onRegisterStudent, onRegisterManager, students, admins, superAdminEmail }) => {
  const [view, setView] = useState<'LANDING' | 'LOGIN' | 'VERIFY' | 'REGISTER_STUDENT' | 'REGISTER_MANAGER' | 'SETUP'>('LANDING');
  const [role, setRole] = useState<UserRole>(UserRole.STUDENT);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [vCode, setVCode] = useState('');
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);
  
  const [regData, setRegData] = useState<any>({ 
    paymentStatus: 'Unpaid', 
    isVerifiedByAdmin: false, 
    department: 'S', 
    classId: '10' 
  });

  const goBack = () => {
    if (['VERIFY', 'REGISTER_STUDENT', 'REGISTER_MANAGER'].includes(view)) setView('LOGIN');
    else if (['LOGIN', 'SETUP'].includes(view)) setView('LANDING');
  };

  // Password Validation Function
  const validatePassword = (pass: string) => {
    const minLength = pass.length >= 6;
    const hasLetter = /[a-zA-Z]/.test(pass);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pass);
    return { minLength, hasLetter, hasSpecial, isValid: minLength && hasLetter && hasSpecial };
  };

  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validate Password Strength
    const validation = validatePassword(password);
    if (!validation.isValid) {
      return setError("Password must be 6+ chars with 1 letter and 1 special character.");
    }

    const emailLower = email.toLowerCase();
    
    if (role === UserRole.ADMIN) {
      const isSuper = emailLower === superAdminEmail?.toLowerCase();
      const adminAcc = admins.find(a => a.email.toLowerCase() === emailLower);
      
      if (!isSuper && !adminAcc) {
        return setError("Account not found. Please register as Manager.");
      }
      if (adminAcc && !adminAcc.isAdminApproved && !isSuper) {
        return setError("Your account is pending approval from the Super Admin.");
      }
    }

    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setView('VERIFY');
    }, 800);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (vCode !== '123456') return setError("Invalid OTP. Try '123456'.");
    
    const emailLower = email.toLowerCase();
    const existingStudent = students.find(s => s.email.toLowerCase() === emailLower);
    const adminAcc = admins.find(a => a.email.toLowerCase() === emailLower);
    const isSuper = emailLower === superAdminEmail?.toLowerCase();

    if (role === UserRole.STUDENT && !existingStudent) {
      setView('REGISTER_STUDENT');
    } else {
      onLogin({
        id: adminAcc?.id || Math.random().toString(36).substr(2, 9),
        email,
        fullName: adminAcc?.fullName,
        username: email.split('@')[0],
        role: isSuper ? UserRole.SUPER_ADMIN : role,
        isEmailVerified: true,
        studentData: existingStudent
      });
    }
  };

  const handleRegisterStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const studentId = `C${regData.classId}${regData.department}${Math.floor(Math.random()*89)+10}`;
    const newStudent: Student = { ...regData, id: studentId, email: email, isVerifiedByAdmin: false };
    onRegisterStudent(newStudent);
    onLogin({ id: Math.random().toString(36).substr(2, 9), email, username: email.split('@')[0], role: UserRole.STUDENT, isEmailVerified: true, studentData: newStudent });
  };

  const handleRegisterManager = (e: React.FormEvent) => {
    e.preventDefault();
    const newManager: UserAccount = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      fullName: regData.fullName,
      username: email.split('@')[0],
      role: UserRole.ADMIN,
      isEmailVerified: true,
      isAdminApproved: false
    };
    onRegisterManager(newManager);
    setView('LANDING');
  };

  if (view === 'LANDING') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 px-6">
        <div className="max-w-4xl w-full text-center space-y-12">
          <div className="space-y-4">
            <div className="w-24 h-24 bg-indigo-600 rounded-[2.5rem] flex items-center justify-center text-white text-5xl font-black mx-auto shadow-2xl">ST</div>
            <h1 className="text-6xl font-black text-white tracking-tighter">StudentTrack</h1>
            <p className="text-slate-400 text-xl font-medium">Smart Academic Ecosystem</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <button onClick={() => { setRole(UserRole.STUDENT); setView('LOGIN'); }} className="p-12 bg-white/5 border border-white/10 rounded-[3rem] text-left hover:bg-white/10 transition-all group">
              <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-emerald-500/20"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg></div>
              <h3 className="text-4xl font-black text-white mb-2 tracking-tight">Student</h3>
              <p className="text-slate-400 font-bold">Identity & Verification</p>
            </button>
            <button onClick={() => { setRole(UserRole.ADMIN); if(!superAdminEmail) setView('SETUP'); else setView('LOGIN'); }} className="p-12 bg-white/5 border border-white/10 rounded-[3rem] text-left hover:bg-white/10 transition-all group">
              <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-indigo-600/20"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>
              <h3 className="text-4xl font-black text-white mb-2 tracking-tight">Admin Portal</h3>
              <p className="text-slate-400 font-bold">Management & Control</p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
      <div className="max-w-md w-full bg-white rounded-[3rem] p-10 md:p-14 shadow-2xl relative">
        <button onClick={goBack} className="absolute left-8 top-8 p-3 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-xl transition-all"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m15 18-6-6 6-6"/></svg></button>
        
        <div className="text-center mb-10 mt-4">
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">
            {view === 'REGISTER_MANAGER' ? 'Manager Registration' : view === 'SETUP' ? 'System Master' : role === UserRole.ADMIN ? 'Admin Login' : 'Student Access'}
          </h2>
        </div>

        {view === 'LOGIN' && (
          <form onSubmit={handleInitialSubmit} className="space-y-6">
            <div className="space-y-4">
               <input type="email" required className="w-full px-6 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 font-bold outline-none focus:border-indigo-600" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
               <div className="space-y-2">
                 <input type="password" required className="w-full px-6 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 font-bold outline-none focus:border-indigo-600" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
                 <div className="flex flex-wrap gap-2 px-2">
                    <span className={`text-[9px] font-black uppercase tracking-tighter px-2 py-1 rounded ${password.length >= 6 ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>6+ Chars</span>
                    <span className={`text-[9px] font-black uppercase tracking-tighter px-2 py-1 rounded ${/[a-zA-Z]/.test(password) ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>1 Letter</span>
                    <span className={`text-[9px] font-black uppercase tracking-tighter px-2 py-1 rounded ${/[!@#$%^&*(),.?":{}|<>]/.test(password) ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>1 Special Char</span>
                 </div>
               </div>
            </div>
            {error && <p className="text-rose-500 text-xs font-bold text-center bg-rose-50 py-3 rounded-xl">{error}</p>}
            <button className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl shadow-xl hover:bg-black transition-all">Begin Authorization</button>
            {role === UserRole.ADMIN && (
              <button type="button" onClick={() => setView('REGISTER_MANAGER')} className="w-full text-indigo-600 font-black text-sm text-center pt-2">Register as Manager</button>
            )}
          </form>
        )}

        {view === 'VERIFY' && (
          <form onSubmit={handleVerify} className="space-y-8 text-center">
            <p className="text-slate-400 text-sm font-medium leading-relaxed">Security code sent to<br/><span className="text-slate-900 font-bold">{email}</span></p>
            <input type="text" maxLength={6} required className="w-full text-center text-5xl tracking-widest font-black px-5 py-6 rounded-3xl border-2 border-indigo-100 bg-indigo-50/50 outline-none" placeholder="000000" value={vCode} onChange={(e) => setVCode(e.target.value)} />
            <p className="text-[10px] font-black text-indigo-500 uppercase">Demo Hint: 123456</p>
            {error && <p className="text-rose-500 text-xs font-bold">{error}</p>}
            <button className="w-full bg-indigo-600 text-white font-black py-4 rounded-2xl shadow-xl">Complete Login</button>
          </form>
        )}

        {view === 'REGISTER_MANAGER' && (
          <form onSubmit={handleRegisterManager} className="space-y-6">
            <input required className="w-full px-6 py-4 bg-slate-50 rounded-2xl border-none font-bold shadow-inner" placeholder="Manager Full Name" onChange={e => setRegData({...regData, fullName: e.target.value})} />
            <input disabled value={email} className="w-full px-6 py-4 bg-slate-100 rounded-2xl border-none font-bold text-slate-400" />
            <p className="text-[10px] font-black text-slate-400 uppercase leading-relaxed text-center px-4 tracking-wider">Note: Manager accounts require Super Admin approval before you can access the dashboard.</p>
            <button className="w-full bg-indigo-600 text-white font-black py-4 rounded-2xl shadow-xl">Submit Request</button>
          </form>
        )}

        {view === 'REGISTER_STUDENT' && (
          <form onSubmit={handleRegisterStudent} className="space-y-5 max-h-[60vh] overflow-y-auto custom-scrollbar pr-2">
            <div className="space-y-4">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Student Info</label>
              <input required className="w-full px-5 py-4 bg-slate-50 rounded-2xl font-bold border-none" placeholder="Full Name" onChange={e => setRegData({...regData, name: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                 <select className="px-5 py-4 bg-slate-50 rounded-2xl font-bold border-none" onChange={e => setRegData({...regData, classId: e.target.value})}>
                   <option value="10">Class 10</option>
                   <option value="11">Class 11</option>
                   <option value="12">Class 12</option>
                 </select>
                 <select className="px-5 py-4 bg-slate-50 rounded-2xl font-bold border-none" onChange={e => setRegData({...regData, department: e.target.value})}><option value="S">Science</option><option value="A">Arts</option></select>
              </div>
              <input required maxLength={11} className="w-full px-5 py-4 bg-slate-50 rounded-2xl font-bold border-none" placeholder="Mobile Number" onChange={e => setRegData({...regData, studentMobile: e.target.value})} />
            </div>
            <button className="w-full bg-emerald-600 text-white font-black py-4 rounded-2xl shadow-xl mt-4">Create Student Profile</button>
          </form>
        )}

        {view === 'SETUP' && (
          <form onSubmit={(e) => { e.preventDefault(); onSetupSuperAdmin(email); setView('LOGIN'); }} className="space-y-6">
            <input required type="email" className="w-full px-6 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 font-bold outline-none" placeholder="Master Email" value={email} onChange={e => setEmail(e.target.value)} />
            <button className="w-full bg-indigo-600 text-white font-black py-4 rounded-2xl shadow-xl">Setup System</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
