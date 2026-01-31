
import React from 'react';
import { Student, AttendanceRecord } from '../types';

interface StudentDashboardProps {
  student: Student;
  attendance: AttendanceRecord[];
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ student, attendance }) => {
  const myAttendance = attendance.filter(a => 
    a.classId === student.classId && a.presentIds.includes(student.id)
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* Profile Card */}
      <div className="md:col-span-1 space-y-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-24 h-24 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white text-3xl font-bold mb-4 border-4 border-white shadow-lg">
              {student.name.charAt(0)}
            </div>
            <h2 className="text-xl font-bold text-slate-800">{student.name}</h2>
            <p className="text-slate-500 text-sm">Class {student.classId} • {student.institution}</p>
          </div>
          
          <div className="space-y-4 pt-4 border-t border-slate-50 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Roll/ID</span>
              <span className="font-bold text-slate-800">{student.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Email</span>
              <span className="font-medium text-slate-800">{student.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Mobile</span>
              <span className="font-medium text-slate-800">{student.studentMobile}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h4 className="text-sm font-bold text-slate-800 mb-4">Guardian Info</h4>
          <div className="space-y-3 text-sm">
            <div>
              <div className="text-xs text-slate-400">Parent Name</div>
              <div className="font-medium text-slate-800">{student.parentName}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Profession</div>
              <div className="font-medium text-slate-800">{student.parentProfession}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Contact</div>
              <div className="font-medium text-slate-800">{student.parentMobile}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="md:col-span-2 space-y-8">
        {/* Payment Status Bar */}
        <div className={`p-6 rounded-2xl border flex flex-col md:flex-row justify-between items-center gap-4 ${student.paymentStatus === 'Paid' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-800'}`}>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${student.paymentStatus === 'Paid' ? 'bg-emerald-200' : 'bg-rose-200'}`}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>
            </div>
            <div>
              <h3 className="font-bold">Current Payment Status</h3>
              <p className="text-sm opacity-80">Monthly Fee: {student.monthlyFee} BDT</p>
            </div>
          </div>
          <div className="text-center md:text-right">
            <span className={`text-2xl font-black uppercase tracking-tight`}>{student.paymentStatus}</span>
          </div>
        </div>

        {/* Attendance Statistics */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>
            Attendance Logs
          </h3>
          
          {myAttendance.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-slate-300 mb-2">
                <svg className="mx-auto" xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
              </div>
              <p className="text-slate-400">No attendance records found yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myAttendance.map((record, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="font-medium text-slate-700">
                    {new Date(record.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span className="text-sm font-bold text-emerald-600">Present</span>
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
