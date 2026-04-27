import React, { useState } from 'react';

const STEPS = [
  {
    num: 1,
    title: 'Step 1: MD creates a task',
    roleColor: 'border-amber-400',
    roleBg: 'bg-amber-50',
    roleLabel: 'MD',
    roleBadge: 'bg-amber-400 text-jcb-black',
    body: `You are Rajesh Mehta (MD).
① Go to Tasks → New Task
② Fill: 'Terrace Waterproofing - Phase 1'
③ Dept: Civil, Priority: High, Assign to: Priya Kulkarni
④ Show the dashboard — 3 projects, live metrics`,
  },
  {
    num: 2,
    title: 'Step 2: Dept Head sub-assigns',
    roleColor: 'border-blue-400',
    roleBg: 'bg-blue-50',
    roleLabel: 'Dept Head',
    roleBadge: 'bg-blue-600 text-white',
    body: `Logout → Login as Priya Kulkarni (Civil Dept Head).
① Notice: only Civil dept tasks visible
② Find the new task in the list
③ Edit → change Assigned To: Mahesh Jadhav, set Estimated Time: 3 days
④ Show 'Pending Approval' inbox`,
  },
  {
    num: 3,
    title: 'Step 3: Site Engineer works',
    roleColor: 'border-green-400',
    roleBg: 'bg-green-50',
    roleLabel: 'Site Engr',
    roleBadge: 'bg-green-600 text-white',
    body: `Logout → Login as Mahesh Jadhav (Site Engineer).
① See only MY TASKS — 5 tasks
② Open 'Terrace Waterproofing'
③ Click 'Mark In Progress'
④ Add comment: 'North side started. Scaffolding needed for south side.'
⑤ Click 'Submit for Review' → upload a photo`,
  },
  {
    num: 4,
    title: 'Step 4: Approval',
    roleColor: 'border-blue-400',
    roleBg: 'bg-blue-50',
    roleLabel: 'Dept Head',
    roleBadge: 'bg-blue-600 text-white',
    body: `Login as Priya Kulkarni again.
① See 'Pending Approval' badge — 1 new task
② Open task → view photo
③ Click Approve → task becomes Completed
④ Show the approval workflow is role-gated`,
  },
  {
    num: 5,
    title: 'Step 5: MD reviews outcomes',
    roleColor: 'border-amber-400',
    roleBg: 'bg-amber-50',
    roleLabel: 'MD',
    roleBadge: 'bg-amber-400 text-jcb-black',
    body: `Login as MD (Rajesh Mehta).
① Dashboard now shows updated Completed count
② Go to Reports → Team Workload
③ Mahesh's row shows 1 completed
④ Show WhatsApp Alert on any Delayed task`,
  },
];

export default function DemoGuide() {
  const [open, setOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(o => !o)}
        className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-jcb-yellow text-jcb-black shadow-lg hover:shadow-xl flex items-center justify-center text-xl transition-all hover:scale-110"
        title="Demo Guide"
        aria-label="Toggle demo guide"
      >
        🎬
      </button>

      {/* Panel */}
      {open && (
        <div
          className="fixed z-50 bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden"
          style={{ bottom: 88, right: 24, width: 320, maxHeight: 420 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-jcb-black">
            <div className="flex items-center gap-2">
              <span className="text-jcb-yellow text-sm">🎬</span>
              <span className="text-jcb-yellow font-black text-sm tracking-tight">Demo Script</span>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-gray-400 hover:text-white text-lg leading-none"
            >
              ×
            </button>
          </div>

          {/* Accordion */}
          <div className="overflow-y-auto" style={{ maxHeight: 340 }}>
            {STEPS.map((step, i) => {
              const isOpen = activeStep === i;
              return (
                <div key={i} className={`border-b border-gray-100 last:border-0 border-l-4 ${step.roleColor}`}>
                  {/* Accordion header */}
                  <button
                    onClick={() => setActiveStep(isOpen ? -1 : i)}
                    className={`w-full flex items-center gap-2 px-3 py-2.5 text-left transition-colors ${isOpen ? step.roleBg : 'hover:bg-gray-50'}`}
                  >
                    <span className={`badge ${step.roleBadge} text-xs flex-shrink-0`}>
                      {step.num}
                    </span>
                    <span className="text-xs font-semibold text-jcb-black flex-1 leading-snug">
                      {step.title}
                    </span>
                    <span className="text-gray-400 text-xs flex-shrink-0">{isOpen ? '▲' : '▼'}</span>
                  </button>

                  {/* Accordion body */}
                  {isOpen && (
                    <div className={`px-3 pb-3 ${step.roleBg}`}>
                      <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">
                        {step.body}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
            <p className="text-gray-400 text-xs">Pragati Group · Demo Mode · Not visible in prod</p>
          </div>
        </div>
      )}
    </>
  );
}
