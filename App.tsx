
import React, { useState, useEffect } from 'react';
import { User, UserRole, Student, AttendanceRecord } from './types';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import StudentDashboard from './components/StudentDashboard';

// Mock Initial Data
const INITIAL_STUDENTS: Student[] = [
  {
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
  },
  {
    id: "105",
    name: "Sumi Akter",
    institution: "Viqarunnisa Noon School",
    parentName: "M. Rahman",
    parentProfession: "Engineer",
    parentMobile: "01911223344",
    studentMobile: "01722334455",
    email: "sumi@example.com",
    monthlyFee: 3000,
    paymentStatus: "Paid",
    classId: "10"
  },
  {
    id: "110",
    name: "Tanvir Ahmed",
    institution: "Adamjee Cantt Public",
    parentName: "S. Ahmed",
    parentProfession: "Businessman",
    parentMobile: "01611223344",
    studentMobile: "01522334455",
    email: "tanvir@example.com",
    monthlyFee: 2800,
    paymentStatus: "Unpaid",
    classId: "12"
  }
];

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

  // Simulate persistent login (Optional: logic to load from localStorage)
  useEffect(() => {
    const savedUser = localStorage.getItem('studentTrack_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('studentTrack_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('studentTrack_user');
  };

  const updateAttendance = (date: string, classId: string, presentIds: string[]) => {
    setAttendance(prev => {
      const existingIdx = prev.findIndex(r => r.date === date && r.classId === classId);
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx] = { ...updated[existingIdx], presentIds };
        return updated;
      }
      return [...prev, { date, classId, presentIds }];
    });
  };

  const togglePayment = (id: string) => {
    setStudents(prev => prev.map(s => 
      s.id === id ? { ...s, paymentStatus: s.paymentStatus === 'Paid' ? 'Unpaid' : 'Paid' } : s
    ));
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b px-6 py-3 flex justify-between items-center sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">ST</div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">StudentTrack</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-500 font-medium">Logged in as {currentUser.username}</span>
          <button 
            onClick={handleLogout}
            className="text-sm px-4 py-2 text-rose-600 hover:bg-rose-50 rounded-lg font-medium transition-colors"
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4 md:p-8">
        {currentUser.role === UserRole.ADMIN ? (
          <AdminDashboard 
            students={students} 
            attendance={attendance} 
            onUpdateAttendance={updateAttendance}
            onTogglePayment={togglePayment}
          />
        ) : (
          <StudentDashboard 
            student={currentUser.studentData!} 
            attendance={attendance} 
          />
        )}
      </main>
    </div>
  );
};

export default App;
