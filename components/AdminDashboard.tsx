
import React, { useState, useMemo } from 'react';
import { Student, AttendanceRecord, SchoolClass, UserAccount, UserRole } from '../types';
import { processAttendanceCommand } from '../services/geminiService';

interface AdminDashboardProps {
  currentUser: UserAccount;
  students: Student[];
  classes: SchoolClass[];
  admins: UserAccount[];
  attendance: AttendanceRecord[];
  onUpdateAttendance: (date: string, classId: string, presentIds: string[]) => void;
  onTogglePayment: (id: string) => void;
  onAddStudent: (student: Student) => void;
  onUpdateStudent: (id: string, updated: Partial<Student>) => void;
  onDeleteStudent: (id: string) => void;
  onAddClass: (cls: SchoolClass) => void;
  onApproveAdmin: (id: string) => void;
  onDeleteAdmin: (id: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  currentUser, students, classes, admins, attendance, onUpdateAttendance, onTogglePayment, onAddStudent, onUpdateStudent, onDeleteStudent, onAddClass, onApproveAdmin, onDeleteAdmin 
}) => {
  const [activeTab, setActiveTab] = useState<'STUDENTS' | 'CLASSES' | 'ADMINS'>('STUDENTS');
  const [selectedClassId, setSelectedClassId] = useState<string>('All');
  
  const [command, setCommand] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const [newStudent, setNewStudent] = useState<Partial<Student>>({ classId: classes[0]?.id || '', department: 'S', paymentStatus: 'Unpaid', isVerifiedByAdmin: true, monthlyFee: 3000 });
  const [newClass, setNewClass] = useState<Partial<SchoolClass>>({ level: 'School', name: '', id: '' });

  const filteredStudents = useMemo(() => {
    if (selectedClassId === 'All') return students;
    return students.filter(s => s.classId === selectedClassId);
  }, [students, selectedClassId]);

  const handleCommand = async () => {
    if (!command.trim()) return;
    setIsProcessing(true);
    const result = await processAttendanceCommand(command);
    if (result && result.classId) {
      onUpdateAttendance(new Date().toISOString().split('T')[0], result.classId, result.rollNumbers);
      setFeedback({ type: 'success', message: `Attendance for ${result.classId} updated!` });
      setCommand('');
    } else {
      setFeedback({ type: 'error', message: "AI error. Try stating: 'Grade 10 roll 1, 2, 3 present'" });
    }
    setIsProcessing(false);
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (newStudent.name && newStudent.email && newStudent.classId) {
      const studentId = `C${newStudent.classId}${newStudent.department || 'S'}${Math.floor(Math.random() * 89) + 10}`;
      const studentData: Student = {
        id: studentId,
        name: newStudent.name || '',
        email: newStudent.email || '',
        classId: newStudent.classId || '',
        department: newStudent.department || 'S',
        monthlyFee: newStudent.monthlyFee || 3000,
        paymentStatus: (newStudent.paymentStatus as any) || 'Unpaid',
        isVerifiedByAdmin: true,
        institution: 'Academic Institution',
        parentName: 'Not Provided',
        parentProfession: 'Not Provided',
        parentMobile: '01000000000',
        studentMobile: '01000000000',
      };
      onAddStudent(studentData);
      setIsStudentModalOpen(false);
      setNewStudent({ classId: classes[0]?.id || '', department: 'S', paymentStatus: 'Unpaid', isVerifiedByAdmin: true, monthlyFee: 3000 });
      setFeedback({ type: 'success', message: 'Student enrolled successfully.' });
    }
  };

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (newClass.name && newClass.id) {
      onAddClass(newClass as SchoolClass);
      setIsClassModalOpen(false);
      setNewClass({ level: 'School', name: '', id: '' });
      setFeedback({ type: 'success', message: 'New academic unit added.' });
    }
  };

  const handleUpdateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStudent) {
      onUpdateStudent(editingStudent.id, editingStudent);
      setIsEditModalOpen(false);
      setEditingStudent(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Navigation Header */}
      <div className="flex bg-white p-2 rounded-2xl shadow-sm border border-slate-200 overflow-x-auto no-scrollbar">
        <button onClick={() => setActiveTab('STUDENTS')} className={`px-8 py-3.5 rounded-xl text-xs font-black tracking-widest uppercase transition-all whitespace-nowrap ${activeTab === 'STUDENTS' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}>Student Log</button>
        <button onClick={() => setActiveTab('CLASSES')} className={`px-8 py-3.5 rounded-xl text-xs font-black tracking-widest uppercase transition-all whitespace-nowrap ${activeTab === 'CLASSES' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}>Academic Units</button>
        {currentUser.role === UserRole.SUPER_ADMIN && (
          <button onClick={() => setActiveTab('ADMINS')} className={`px-8 py-3.5 rounded-xl text-xs font-black tracking-widest uppercase transition-all whitespace-nowrap ${activeTab === 'ADMINS' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}>Manager Requests</button>
        )}
      </div>

      {activeTab === 'STUDENTS' && (
        <div className="space-y-6">
          <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm">
             <div className="flex justify-between items-center mb-10">
                <h2 className="text-3xl font-black text-slate-800 tracking-tight">AI Command Center</h2>
                <button onClick={() => setIsStudentModalOpen(true)} className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-sm shadow-xl hover:bg-indigo-700 transition-all">+ Enroll Student</button>
             </div>
             <div className="relative">
                <input type="text" className="w-full pl-8 pr-40 py-6 rounded-[2rem] bg-slate-50 border-2 border-slate-50 focus:bg-white focus:border-indigo-600 outline-none font-bold text-xl transition-all" placeholder="Admin command: 'Class 10 rolls 1, 5, 12 present'" value={command} onChange={e => setCommand(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCommand()} />
                <button onClick={handleCommand} disabled={isProcessing} className="absolute right-3 top-3 bottom-3 bg-slate-900 text-white px-10 rounded-2xl font-black text-sm hover:bg-black transition-all">
                  {isProcessing ? 'Thinking...' : 'Process'}
                </button>
             </div>
             {feedback && <p className={`mt-4 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest ${feedback.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>{feedback.message}</p>}
          </div>

          <div className="bg-white rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-10 border-b flex justify-between items-center bg-slate-50/30">
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-widest">Database Table</h3>
              <select className="px-6 py-3 bg-white rounded-xl text-xs font-black outline-none border-2 border-slate-100 shadow-sm" value={selectedClassId} onChange={e => setSelectedClassId(e.target.value)}>
                <option value="All">All Classes</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] uppercase font-black tracking-[0.2em] text-slate-400 border-b">
                  <tr>
                    <th className="px-10 py-6">ID/Roll</th>
                    <th className="px-10 py-6">Student Detail</th>
                    <th className="px-10 py-6">Payment</th>
                    <th className="px-10 py-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50/50 transition-all group">
                      <td className="px-10 py-8 font-mono font-black text-indigo-600 text-sm">{s.id}</td>
                      <td className="px-10 py-8">
                        <div className="font-black text-slate-800">{s.name}</div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                          {classes.find(c => c.id === s.classId)?.name} • {s.email}
                        </div>
                      </td>
                      <td className="px-10 py-8">
                        <button onClick={() => onTogglePayment(s.id)} className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors ${s.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200' : 'bg-rose-100 text-rose-600 hover:bg-rose-200'}`}>{s.paymentStatus}</button>
                      </td>
                      <td className="px-10 py-8 text-right space-x-3">
                        <button onClick={() => { setEditingStudent(s); setIsEditModalOpen(true); }} className="p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 opacity-0 group-hover:opacity-100 transition-all"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>
                        <button onClick={() => onDeleteStudent(s.id)} className="p-3 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 opacity-0 group-hover:opacity-100 transition-all"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/></svg></button>
                      </td>
                    </tr>
                  ))}
                  {filteredStudents.length === 0 && (
                    <tr><td colSpan={4} className="py-20 text-center text-slate-300 font-black uppercase tracking-widest text-xs">No students found in this unit</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'CLASSES' && (
        <div className="space-y-6">
          <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm flex justify-between items-center">
             <div>
                <h2 className="text-3xl font-black text-slate-800 tracking-tight">Academic Units</h2>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Manage Class Levels & Departments</p>
             </div>
             <button onClick={() => setIsClassModalOpen(true)} className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-sm shadow-xl hover:bg-black transition-all">+ New Class</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {classes.map(cls => (
                <div key={cls.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all group">
                   <div className="flex justify-between items-start mb-6">
                      <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 font-black text-xl shadow-inner">{cls.id}</div>
                      <span className="px-4 py-1.5 bg-slate-100 text-slate-500 rounded-full text-[10px] font-black uppercase tracking-widest">{cls.level}</span>
                   </div>
                   <h3 className="text-2xl font-black text-slate-800 mb-2">{cls.name}</h3>
                   <div className="flex items-center gap-4 mt-6 pt-6 border-t border-slate-50">
                      <div className="flex-1">
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Enrolled</p>
                         <p className="text-xl font-black text-slate-800">{students.filter(s => s.classId === cls.id).length} Students</p>
                      </div>
                      <div className="flex-1 text-right">
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Attendance Rate</p>
                         <p className="text-xl font-black text-emerald-500">92%</p>
                      </div>
                   </div>
                </div>
             ))}
          </div>
        </div>
      )}

      {/* MODAL: ADD CLASS */}
      {isClassModalOpen && (
        <div className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden relative animate-in zoom-in-95 duration-200">
              <button onClick={() => setIsClassModalOpen(false)} className="absolute right-8 top-8 p-3 text-slate-400 hover:text-indigo-600"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
              <div className="p-10 border-b bg-slate-50"><h3 className="text-2xl font-black uppercase tracking-tight">Create Unit</h3></div>
              <form onSubmit={handleAddClass} className="p-10 space-y-6">
                 <div className="space-y-4">
                    <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Display Name (e.g. Class 10)</label><input required className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-black border-none" value={newClass.name} onChange={e => setNewClass({...newClass, name: e.target.value})} /></div>
                    <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Unique Identifier (e.g. 10)</label><input required className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-black border-none" value={newClass.id} onChange={e => setNewClass({...newClass, id: e.target.value})} /></div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Academic Level</label>
                       <select className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-black appearance-none" onChange={e => setNewClass({...newClass, level: e.target.value as any})}>
                          <option value="School">School</option><option value="College">College</option><option value="Undergraduate">Undergraduate</option><option value="Other">Other</option>
                       </select>
                    </div>
                 </div>
                 <button className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl shadow-xl mt-4 hover:bg-black transition-all">Register Unit</button>
              </form>
           </div>
        </div>
      )}

      {/* MODAL: ADD STUDENT (DYNAMIC CLASS LIST) */}
      {isStudentModalOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
           <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden relative">
              <button onClick={() => setIsStudentModalOpen(false)} className="absolute right-8 top-8 p-3 text-slate-400 hover:text-indigo-600"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
              <div className="p-10 border-b bg-slate-50"><h3 className="text-2xl font-black uppercase tracking-tight">Manual Enrollment</h3></div>
              <form onSubmit={handleAddStudent} className="p-10 space-y-6">
                 <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Student Name</label><input required className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-black border-none" onChange={e => setNewStudent({...newStudent, name: e.target.value})} /></div>
                    <div className="col-span-2 space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Email Identity</label><input required type="email" className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-black border-none" onChange={e => setNewStudent({...newStudent, email: e.target.value})} /></div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Select Class</label>
                       <select required className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-black appearance-none" value={newStudent.classId} onChange={e => setNewStudent({...newStudent, classId: e.target.value})}>
                          {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                          {classes.length === 0 && <option disabled>No classes created yet</option>}
                       </select>
                    </div>
                    <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Fee (Monthly)</label><input type="number" className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-black border-none" onChange={e => setNewStudent({...newStudent, monthlyFee: Number(e.target.value)})} /></div>
                 </div>
                 <button disabled={classes.length === 0} className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl shadow-xl mt-4 disabled:bg-slate-300">Save Student</button>
              </form>
           </div>
        </div>
      )}

      {/* REMAINDER OF MODALS (EDIT, ADMINS) ARE KEPT FROM PREVIOUS VERSION */}
      {isEditModalOpen && editingStudent && (
        <div className="fixed inset-0 z-[110] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-[3.5rem] shadow-2xl overflow-hidden relative animate-in zoom-in-95 duration-200">
            <button onClick={() => setIsEditModalOpen(false)} className="absolute right-10 top-10 p-3 text-slate-400 hover:text-indigo-600 transition-all"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
            <div className="p-12 bg-slate-50 border-b">
              <h3 className="text-3xl font-black text-slate-800 tracking-tight">Modify Core Profile</h3>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mt-2 italic">Student Database Edit Mode</p>
            </div>
            <form onSubmit={handleUpdateStudent} className="p-12 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 gap-8">
                <div className="col-span-2 space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Legal Name</label>
                  <input required className="w-full px-7 py-5 bg-slate-100 rounded-[2rem] font-black text-lg outline-none border-2 border-transparent focus:border-indigo-600" value={editingStudent.name} onChange={e => setEditingStudent({...editingStudent, name: e.target.value})} />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Unique Roll / ID</label>
                  <input required className="w-full px-7 py-5 bg-slate-100 rounded-[2rem] font-black text-lg outline-none border-2 border-transparent focus:border-indigo-600" value={editingStudent.id} onChange={e => setEditingStudent({...editingStudent, id: e.target.value})} />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Monthly Subscription</label>
                  <input required type="number" className="w-full px-7 py-5 bg-slate-100 rounded-[2rem] font-black text-lg outline-none border-2 border-transparent focus:border-indigo-600" value={editingStudent.monthlyFee} onChange={e => setEditingStudent({...editingStudent, monthlyFee: Number(e.target.value)})} />
                </div>
              </div>
              <div className="pt-8 border-t flex gap-4">
                 <button type="submit" className="flex-1 bg-slate-900 text-white font-black py-5 rounded-[2rem] shadow-2xl hover:bg-black transition-all">Synchronize Changes</button>
                 <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-10 border-2 border-slate-100 font-black text-slate-400 rounded-[2rem] hover:bg-slate-50 uppercase text-xs tracking-widest">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'ADMINS' && currentUser.role === UserRole.SUPER_ADMIN && (
        <div className="space-y-10 animate-in slide-in-from-bottom-5 duration-500">
          <div className="bg-white p-10 rounded-[3rem] border border-slate-200">
             <h3 className="text-2xl font-black mb-8 tracking-tight">Onboarding Requests</h3>
             <div className="space-y-4">
                {admins.filter(a => !a.isAdminApproved).map(admin => (
                  <div key={admin.id} className="p-6 bg-slate-50 rounded-[2rem] flex items-center justify-between border border-slate-100">
                     <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center font-black text-indigo-600 shadow-sm border border-slate-100">{admin.fullName?.charAt(0) || 'M'}</div>
                        <div><p className="font-black text-slate-800 text-lg">{admin.fullName || 'Anonymous'}</p><p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{admin.email}</p></div>
                     </div>
                     <div className="flex gap-4">
                        <button onClick={() => onApproveAdmin(admin.id)} className="px-8 py-3 bg-indigo-600 text-white font-black rounded-xl text-xs uppercase tracking-widest shadow-xl shadow-indigo-100">Approve Access</button>
                        <button onClick={() => onDeleteAdmin(admin.id)} className="px-8 py-3 bg-rose-50 text-rose-600 font-black rounded-xl text-xs uppercase tracking-widest">Reject</button>
                     </div>
                  </div>
                ))}
                {admins.filter(a => !a.isAdminApproved).length === 0 && <p className="text-center py-20 text-slate-300 font-black uppercase tracking-widest text-xs">No pending manager requests</p>}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
