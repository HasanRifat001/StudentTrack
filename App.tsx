
import React, { useState, useEffect } from 'react';
import { UserAccount, UserRole, Student, AttendanceRecord, SchoolClass } from './types';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import StudentDashboard from './components/StudentDashboard';

const App: React.FC = () => {
  const [superAdminEmail, setSuperAdminEmail] = useState<string | null>(() => localStorage.getItem('ST_superAdmin'));
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  
  const [allAdmins, setAllAdmins] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('studentTrack_admins');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [classes, setClasses] = useState<SchoolClass[]>(() => {
    const saved = localStorage.getItem('studentTrack_classes');
    return saved ? JSON.parse(saved) : [
      { id: '10', name: 'Class 10', level: 'School' },
      { id: '12', name: 'Class 12', level: 'College' }
    ];
  });
  
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('studentTrack_students');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('studentTrack_attendance');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('studentTrack_students', JSON.stringify(students));
    localStorage.setItem('studentTrack_attendance', JSON.stringify(attendance));
    localStorage.setItem('studentTrack_classes', JSON.stringify(classes));
    localStorage.setItem('studentTrack_admins', JSON.stringify(allAdmins));
    if (superAdminEmail) localStorage.setItem('ST_superAdmin', superAdminEmail);
  }, [students, attendance, classes, allAdmins, superAdminEmail]);

  useEffect(() => {
    const savedUser = localStorage.getItem('studentTrack_user');
    if (savedUser) setCurrentUser(JSON.parse(savedUser));
  }, []);

  const handleSetupSuperAdmin = (email: string) => {
    setSuperAdminEmail(email);
    localStorage.setItem('ST_superAdmin', email);
  };

  const handleLogin = (user: UserAccount) => {
    setCurrentUser(user);
    localStorage.setItem('studentTrack_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('studentTrack_user');
  };

  const handleRegisterManager = (manager: UserAccount) => {
    setAllAdmins(prev => [...prev, { ...manager, isAdminApproved: false }]);
    alert("Manager Registration Request Sent! Please wait for Super Admin approval.");
  };

  const approveAdmin = (adminId: string) => {
    setAllAdmins(prev => prev.map(a => a.id === adminId ? { ...a, isAdminApproved: true } : a));
    alert("Admin access approved successfully.");
  };

  const deleteAdmin = (adminId: string) => {
    if (!window.confirm("Remove this admin/request?")) return;
    setAllAdmins(prev => prev.filter(a => a.id !== adminId));
  };

  const addClass = (newClass: SchoolClass) => setClasses(prev => [...prev, newClass]);
  const addStudent = (newStudent: Student) => setStudents(prev => [...prev, newStudent]);

  const updateStudent = (id: string, updatedData: Partial<Student>) => {
    const oldId = id;
    const newId = updatedData.id || oldId;
    setStudents(prev => prev.map(s => s.id === oldId ? { ...s, ...updatedData } : s));
    if (newId !== oldId) {
      setAttendance(prev => prev.map(rec => ({
        ...rec,
        presentIds: rec.presentIds.map(pid => pid === oldId ? newId : pid)
      })));
    }
  };

  const deleteStudent = (id: string) => {
    if (!window.confirm("Are you sure?")) return;
    setStudents(prev => prev.filter(s => s.id !== id));
  };
  
  const togglePayment = (id: string) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, paymentStatus: s.paymentStatus === 'Paid' ? 'Unpaid' : 'Paid', paymentDate: s.paymentStatus === 'Unpaid' ? new Date().toISOString() : undefined } : s));
  };

  const updateAttendance = (date: string, classId: string, presentIds: string[]) => {
    setAttendance(prev => {
      const idx = prev.findIndex(r => r.date === date && r.classId === classId);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], presentIds };
        return updated;
      }
      return [...prev, { date, classId, presentIds }];
    });
  };

  if (!currentUser) {
    return (
      <div className="page-transition min-h-screen">
        <Login 
          onLogin={handleLogin} 
          students={students} 
          admins={allAdmins}
          superAdminEmail={superAdminEmail} 
          onSetupSuperAdmin={handleSetupSuperAdmin}
          onRegisterStudent={addStudent}
          onRegisterManager={handleRegisterManager}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col page-transition">
      <nav className="bg-white border-b px-4 md:px-8 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg">ST</div>
          <h1 className="text-xl font-black text-slate-800 tracking-tighter">StudentTrack</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-sm font-bold text-slate-800">{currentUser.fullName || currentUser.username}</span>
            <span className="text-[10px] uppercase tracking-widest text-indigo-500 font-black">
              {currentUser.role === UserRole.SUPER_ADMIN ? 'System Master' : 'Verified Admin'}
            </span>
          </div>
          <button onClick={handleLogout} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all active:bg-rose-100">
             <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
          </button>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
        {currentUser.role !== UserRole.STUDENT ? (
          <AdminDashboard 
            currentUser={currentUser}
            students={students} 
            classes={classes}
            admins={allAdmins}
            attendance={attendance} 
            onUpdateAttendance={updateAttendance}
            onTogglePayment={togglePayment}
            onAddStudent={addStudent}
            onUpdateStudent={updateStudent}
            onDeleteStudent={deleteStudent}
            onAddClass={addClass}
            onApproveAdmin={approveAdmin}
            onDeleteAdmin={deleteAdmin}
          />
        ) : (
          <StudentDashboard student={currentUser.studentData!} attendance={attendance} />
        )}
      </main>
    </div>
  );
};

export default App;
