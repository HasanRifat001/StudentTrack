
import React from 'react';
import { Student, AttendanceRecord } from '../types';

interface StudentDashboardProps {
  student: Student;
  attendance: AttendanceRecord[];
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ student, attendance }) => {
  const myAttendance = attendance.filter(a => a.classId === student.classId && a.presentIds.includes(student.id));

  // Sort by date descending
  const sortedAttendance = [...myAttendance].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Group by Month
  const groupedAttendance = sortedAttendance.reduce((acc: any, curr) => {
    const month = new Date(curr.date).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    if (!acc[month]) acc[month] = [];
    acc[month].push(curr);
    return acc;
  }, {});

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-20 animate-in fade-in slide-in-from-bottom-5 duration-700">
      {/* Sidebar: Profile Info */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white rounded-[3.5rem] p-10 shadow-sm border border-slate-100 flex flex-col items-center relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-2 bg-indigo-500"></div>
           <div className="w-32 h-32 bg-indigo-600 rounded-[2.5rem] flex items-center justify-center text-white text-5xl font-black mb-6 shadow-2xl shadow-indigo-100 border-8 border-white transform hover:rotate-6 transition-all cursor-default">
             {student.name.charAt(0)}
           </div>
           <h2 className="text-3xl font-black text-slate-800 tracking-tight text-center">{student.name}</h2>
           <div className="mt-2 flex items-center gap-2">
              <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg font-mono font-black text-xs">ID: {student.id}</span>
              <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg font-black text-[10px] uppercase">{student.department} Dept</span>
           </div>
           
           <div className="w-full mt-10 pt-10 border-t border-slate-50 space-y-6">
              <div className="flex flex-col gap-1">
                <span className="text-slate-300 font-black uppercase text-[10px] tracking-widest">Enrolled Institute</span>
                <span className="font-black text-slate-800 text-sm leading-tight">{student.institution}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-1">
                   <span className="text-slate-300 font-black uppercase text-[10px] tracking-widest">Personal Mobile</span>
                   <p className="font-black text-slate-700 text-xs">{student.studentMobile}</p>
                 </div>
                 <div className="space-y-1">
                   <span className="text-slate-300 font-black uppercase text-[10px] tracking-widest">Global Reach</span>
                   <p className="font-black text-slate-700 text-xs">{student.email.split('@')[0]}</p>
                 </div>
              </div>
           </div>
        </div>

        {/* Guardian Stats */}
        <div className="bg-slate-900 rounded-[3.5rem] p-10 shadow-2xl text-white">
           <h4 className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-8 border-b border-white/5 pb-4">Guardian Profile</h4>
           <div className="space-y-6">
              <div className="group">
                 <p className="text-[9px] font-black text-slate-500 uppercase mb-1 group-hover:text-white transition-colors">Emergency Parent</p>
                 <p className="font-black text-slate-200 text-lg">{student.parentName}</p>
              </div>
              <div className="flex justify-between items-center">
                 <div><p className="text-[9px] font-black text-slate-500 uppercase">Contact</p><p className="font-black text-indigo-400">{student.parentMobile}</p></div>
                 <div className="text-right"><p className="text-[9px] font-black text-slate-500 uppercase">Profession</p><p className="font-bold text-slate-300 text-xs">{student.parentProfession}</p></div>
              </div>
           </div>
        </div>
      </div>

      {/* Main Stats: Attendance & Payments */}
      <div className="lg:col-span-2 space-y-8">
        {/* Payment Summary */}
        <div className={`p-10 rounded-[3.5rem] border-2 flex flex-col md:flex-row justify-between items-center gap-8 shadow-sm transition-all ${student.paymentStatus === 'Paid' ? 'bg-emerald-50 border-emerald-100 text-emerald-800 shadow-emerald-50' : 'bg-rose-50 border-rose-100 text-rose-800 shadow-rose-50'}`}>
           <div className="flex items-center gap-8 text-center md:text-left">
              <div className={`p-6 rounded-[2rem] shadow-xl transform hover:scale-110 transition-all ${student.paymentStatus === 'Paid' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>
              </div>
              <div className="space-y-1">
                 <h3 className="text-3xl font-black tracking-tighter">Finance Summary</h3>
                 <p className="text-[11px] font-black uppercase tracking-widest opacity-60">Subscription: {student.monthlyFee} BDT / Mo</p>
                 {student.paymentDate && (
                   <div className="inline-flex items-center gap-2 mt-2 px-3 py-1 bg-white/50 rounded-lg text-[10px] font-black">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Verified Payment: {new Date(student.paymentDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                   </div>
                 )}
              </div>
           </div>
           <div className="text-5xl font-black uppercase tracking-tighter transition-all hover:scale-110">{student.paymentStatus}</div>
        </div>

        {/* Attendance Logs Grouped */}
        <div className="bg-white rounded-[3.5rem] p-10 md:p-14 shadow-sm border border-slate-100">
           <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4">
              <div className="space-y-1">
                 <h3 className="text-2xl font-black text-slate-800 flex items-center gap-4">
                    <span className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl shadow-inner"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg></span>
                    Verification History
                 </h3>
                 <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] ml-16">Academic Presence Audit</p>
              </div>
              <span className="text-[11px] font-black bg-slate-900 text-white px-5 py-2 rounded-2xl shadow-xl">{sortedAttendance.length} Sessions Verified</span>
           </div>

           {sortedAttendance.length === 0 ? (
             <div className="py-24 text-center">
                <div className="w-20 h-20 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 text-slate-200">
                   <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                </div>
                <p className="font-black uppercase text-xs tracking-[0.3em] text-slate-300">Data Pending Sync</p>
             </div>
           ) : (
             <div className="space-y-10">
                {Object.keys(groupedAttendance).map(month => (
                  <div key={month} className="space-y-4">
                     <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-4 px-2">
                        {month}
                        <div className="flex-1 h-px bg-slate-100"></div>
                     </h4>
                     <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {groupedAttendance[month].map((rec: any, i: number) => (
                          <div key={i} className="p-6 bg-slate-50 border border-slate-100 rounded-[2rem] flex flex-col justify-center items-center gap-3 group hover:bg-white hover:shadow-2xl hover:shadow-indigo-50 hover:border-indigo-100 transition-all cursor-pointer">
                             <span className="font-black text-slate-700 text-xl">{new Date(rec.date).getDate()}</span>
                             <div className="flex items-center gap-2 px-3 py-1 bg-emerald-100 text-emerald-600 rounded-lg">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                <span className="text-[9px] font-black uppercase tracking-tighter">Verified</span>
                             </div>
                          </div>
                        ))}
                     </div>
                  </div>
                ))}
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
