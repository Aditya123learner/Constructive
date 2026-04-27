import React, { useState } from 'react';

const DEPT_HEADS = [
  { key: 'DH_Civil',   name: 'Priya Kulkarni', dept: 'Civil',      deptLabel: 'Civil & Structural'  },
  { key: 'DH_Elec',    name: 'Suresh Patil',   dept: 'Electrical', deptLabel: 'Electrical & MEP'    },
  { key: 'DH_Finish',  name: 'Rajesh Mehta',   dept: 'Finishing',  deptLabel: 'Finishing & Procure' },
];

const SITE_ENGINEERS = [
  { key: 'SE_Mahesh', name: 'Mahesh Jadhav',  dept: 'Civil'       },
  { key: 'SE_Sanjay', name: 'Sanjay Bhosale', dept: 'Electrical'  },
  { key: 'SE_Rekha',  name: 'Rekha Desai',    dept: 'Plumbing'    },
  { key: 'SE_Amit',   name: 'Amit Thakur',    dept: 'Finishing'   },
  { key: 'SE_Ravi',   name: 'Ravi Kumar',     dept: 'Procurement' },
];

function PersonCard({ name, dept, deptLabel, onClick }) {
  const initial = name.charAt(0);
  return (
    <button
      onClick={onClick}
      className="bg-white border-2 border-gray-200 hover:border-jcb-yellow hover:shadow-xl rounded-xl p-4 text-left transition-all duration-200 group cursor-pointer min-w-[160px]"
    >
      <div className="w-12 h-12 rounded-full bg-jcb-yellow flex items-center justify-center text-jcb-black font-black text-xl mb-3">
        {initial}
      </div>
      <p className="font-bold text-jcb-black text-sm leading-tight">{name}</p>
      <p className="text-gray-500 text-xs mt-0.5">{deptLabel || dept}</p>
    </button>
  );
}

export default function Login({ onSplash }) {
  const [step, setStep] = useState(null); // null | 'DeptHead' | 'SiteEngineer'

  const loginMD = () => {
    localStorage.setItem('role', 'MD');
    localStorage.setItem('userName', 'Rajesh Mehta');
    localStorage.setItem('userDept', '');
    localStorage.setItem('userKey', 'MD');
    onSplash('MD');
  };

  const loginPerson = (role, person) => {
    localStorage.setItem('role', role);
    localStorage.setItem('userName', person.name);
    localStorage.setItem('userDept', person.dept);
    localStorage.setItem('userKey', person.key);
    onSplash(role);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-jcb-yellow via-yellow-100 to-white flex flex-col items-center justify-center px-4 relative">
      {/* Diagonal stripe texture */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{ backgroundImage: 'repeating-linear-gradient(45deg, #000 0px, #000 2px, transparent 2px, transparent 40px)' }}
      />

      {/* Header */}
      <div className="text-center mb-10 relative z-10">
        <div className="text-6xl mb-4">🏗️</div>
        <h1 className="text-jcb-black font-black text-5xl tracking-tight">Constructive</h1>
        <p className="text-jcb-navy mt-2 text-lg">Task & Execution Management System</p>
        <p className="text-gray-500 text-sm mt-1">Pragati Group · Pune</p>
      </div>

      <div className="relative z-10 w-full max-w-3xl">
        {/* Step 1: Role selection */}
        {!step && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* MD */}
            <button
              onClick={loginMD}
              className="bg-white border-2 border-gray-200 hover:border-jcb-yellow hover:shadow-xl rounded-xl p-5 text-left transition-all duration-200 group cursor-pointer"
            >
              <div className="text-4xl mb-3">👔</div>
              <span className="badge bg-jcb-yellow text-jcb-black mb-3">Managing Director</span>
              <h3 className="font-bold text-jcb-black text-lg mt-2 group-hover:text-jcb-navy transition-colors">Login as MD</h3>
              <p className="text-gray-500 text-sm mt-1 leading-relaxed">Full visibility: reports, approvals, project health</p>
              <div className="mt-4 flex items-center text-jcb-navy text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                Enter <span className="ml-1">→</span>
              </div>
            </button>

            {/* DeptHead */}
            <button
              onClick={() => setStep('DeptHead')}
              className="bg-white border-2 border-gray-200 hover:border-jcb-yellow hover:shadow-xl rounded-xl p-5 text-left transition-all duration-200 group cursor-pointer"
            >
              <div className="text-4xl mb-3">🧱</div>
              <span className="badge bg-jcb-navy text-white mb-3">Department Head</span>
              <h3 className="font-bold text-jcb-black text-lg mt-2 group-hover:text-jcb-navy transition-colors">Login as Dept Head</h3>
              <p className="text-gray-500 text-sm mt-1 leading-relaxed">Approve tasks, raise material requests, manage team</p>
              <div className="mt-4 flex items-center text-jcb-navy text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                Select profile →
              </div>
            </button>

            {/* SiteEngineer */}
            <button
              onClick={() => setStep('SiteEngineer')}
              className="bg-white border-2 border-gray-200 hover:border-jcb-yellow hover:shadow-xl rounded-xl p-5 text-left transition-all duration-200 group cursor-pointer"
            >
              <div className="text-4xl mb-3">⛑️</div>
              <span className="badge bg-green-600 text-white mb-3">Site Engineer</span>
              <h3 className="font-bold text-jcb-black text-lg mt-2 group-hover:text-jcb-navy transition-colors">Login as Site Engineer</h3>
              <p className="text-gray-500 text-sm mt-1 leading-relaxed">Update task status, upload photos, add comments</p>
              <div className="mt-4 flex items-center text-jcb-navy text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                Select profile →
              </div>
            </button>
          </div>
        )}

        {/* Step 2: Person picker */}
        {step && (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <button
                onClick={() => setStep(null)}
                className="text-jcb-black hover:text-jcb-navy font-semibold text-sm flex items-center gap-1"
              >
                ← Back
              </button>
              <h2 className="text-xl font-bold text-jcb-black">Select your profile</h2>
              <span className="badge bg-jcb-navy text-white text-xs">
                {step === 'DeptHead' ? 'Department Head' : 'Site Engineer'}
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {(step === 'DeptHead' ? DEPT_HEADS : SITE_ENGINEERS).map(person => (
                <PersonCard
                  key={person.key}
                  name={person.name}
                  dept={person.dept}
                  deptLabel={person.deptLabel}
                  onClick={() => loginPerson(step, person)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <p className="text-gray-500 text-xs mt-8 relative z-10">Demo mode · No authentication required</p>
    </div>
  );
}
