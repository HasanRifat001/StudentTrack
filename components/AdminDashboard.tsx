
import React, { useState } from 'react';
import { Student, AttendanceRecord } from '../types';
import { processAttendanceCommand } from '../services/geminiService';

interface AdminDashboardProps {
  students: Student[];
  attendance: AttendanceRecord[];
  onUpdateAttendance: (date: string, classId: string, presentIds: string[]) => void;
  onTogglePayment: (id: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ students, attendance, onUpdateAttendance, onTogglePayment }) => {
  const [command, setCommand] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const handleCommand = async () => {
    if (!command.trim()) return;
    setIsProcessing(true);
    setFeedback(null);

    const result = await processAttendanceCommand(command);
    
    if (result && result.classId) {
      const today = new Date().toISOString().split('T')[0];
      onUpdateAttendance(today, result.classId, result.rollNumbers);
      setFeedback({ 
        type: 'success', 
        message: `Attendance updated for Class ${result.classId}. Students: ${result.rollNumbers.join(', ')}` 
      });
      setCommand('');
    } else {
      setFeedback({ type: 'error', message: "Could not understand command. Try: 'Class 10 roll 101, 105 are present'" });
    }
    setIsProcessing(false);
  };

  const sendMonthlyEmails = () => {
    alert("Simulating 10th of the month: Automated emails sent to all students with 'Unpaid' status.");
  };

  const sendSingleEmail = (student: Student) => {
    alert(`Email sent to ${student.email}: Please complete your monthly fee of ${student.monthlyFee} BDT.`);
  };

  return (
    <div className="space-y-8">
      {/* AI Command Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <span className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
          </span>
          AI Attendance Assistant
        </h3>
        <div className="flex flex-col md:flex-row gap-3">
          <input
            type="text"
            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="e.g., 'Class 10 er roll 101, 105 present' or 'Today 110 absent from Class 12'"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            disabled={isProcessing}
          />
          <button
            onClick={handleCommand}
            disabled={isProcessing}
            className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : "Process Command"}
          </button>
        </div>
        {feedback && (
          <div className={`mt-4 p-3 rounded-lg text-sm ${feedback.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
            {feedback.message}
          </div>
        )}
      </div>

      {/* Bulk Actions */}
      <div className="flex justify-end gap-3">
        <button 
          onClick={sendMonthlyEmails}
          className="bg-slate-800 text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-slate-900 transition-all shadow-sm flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
          Simulate 10th Date Auto-Email
        </button>
      </div>

      {/* Student Management Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-50 flex justify-between items-center">
          <h3 className="font-bold text-slate-800">Student Database</h3>
          <span className="text-xs bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full">{students.length} Total Students</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">ID/Roll</th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Details</th>
                <th className="px-6 py-4">Fee Status</th>
                <th className="px-6 py-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {students.map(student => (
                <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-indigo-600">{student.id}</td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-800">{student.name}</div>
                    <div className="text-xs text-slate-400">Class {student.classId} • {student.institution}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-xs">Parent: {student.parentName} ({student.parentProfession})</div>
                    <div className="text-xs text-slate-500">📞 {student.studentMobile}</div>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => onTogglePayment(student.id)}
                      className={`px-3 py-1 rounded-full text-xs font-bold ${student.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}
                    >
                      {student.paymentStatus}
                    </button>
                    <div className="text-[10px] mt-1 text-slate-400">{student.monthlyFee} BDT / Mo</div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button 
                      onClick={() => sendSingleEmail(student)}
                      className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      title="Send Payment Reminder Email"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
