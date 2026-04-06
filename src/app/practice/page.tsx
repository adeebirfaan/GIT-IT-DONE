"use client";

import { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Simulator from "@/components/terminal/Simulator";
import { missions } from "@/data/missions";
import { CheckCircle2, Circle, ChevronRight, Play, Trophy } from "lucide-react";

export default function PracticePage() {
  const [activeMissionIndex, setActiveMissionIndex] = useState(0);
  
  // Track step progress independently for each mission
  // Record<missionId, currentStepIndex>
  const [missionProgress, setMissionProgress] = useState<Record<string, number>>(
    missions.reduce((acc, m) => ({ ...acc, [m.id]: 0 }), {})
  );

  const currentMission = missions[activeMissionIndex];
  const currentStepIndex = missionProgress[currentMission.id];
  const isMissionCompleted = currentStepIndex >= currentMission.steps.length;
  
  const currentMissionStep = isMissionCompleted ? null : currentMission.steps[currentStepIndex];

  const handleStepComplete = () => {
    setMissionProgress(prev => ({
      ...prev,
      [currentMission.id]: prev[currentMission.id] + 1
    }));
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 flex flex-col pt-6 pb-10 h-screen md:h-auto overflow-hidden md:overflow-visible">
        <div className="container mx-auto px-4 flex-1 flex flex-col md:flex-row gap-6 max-w-7xl h-full">
          
          {/* Left panel: Missions list & instructions */}
          <div className="w-full md:w-[40%] flex flex-col gap-4 overflow-y-auto pr-2 pb-10 md:pb-0 h-full max-h-screen">
             <div className="mb-2 shrink-0">
                <h1 className="text-2xl font-extrabold font-mono text-white mb-2">Practice Missions</h1>
             </div>

             {/* Missions Horizontal / Condensed List */}
             <div className="flex gap-2 overflow-x-auto pb-2 shrink-0 hide-scrollbar">
               {missions.map((mission, index) => {
                 const isCompleted = missionProgress[mission.id] >= mission.steps.length;
                 const isActive = activeMissionIndex === index;
                 return (
                   <button
                     key={mission.id}
                     onClick={() => setActiveMissionIndex(index)}
                     className={`flex items-center gap-2 px-4 py-2 rounded-lg border whitespace-nowrap transition-colors font-mono text-sm ${
                       isActive 
                        ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-primary)]" 
                        : isCompleted 
                          ? "border-green-600/30 bg-green-900/20 text-green-500 hover:border-green-500/50" 
                          : "border-[#333] bg-[var(--color-terminal-bg)] text-gray-400 hover:text-white hover:border-gray-500"
                     }`}
                   >
                     {isCompleted ? <Trophy className="w-4 h-4" /> : <span>M-{index + 1}</span>}
                     {mission.title.split(":")[0]}
                   </button>
                 );
               })}
             </div>

             {/* Active Mission Details Status Panel */}
             <div className="bg-[var(--color-terminal-bg)] border border-[var(--color-primary)]/50 shadow-[0_0_15px_rgba(0,255,65,0.05)] rounded-xl p-6 shrink-0 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold font-mono text-white">
                    {currentMission.title}
                  </h2>
                  <div className={`px-2 py-1 rounded text-xs font-mono font-bold uppercase tracking-wider ${isMissionCompleted ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"}`}>
                    {isMissionCompleted ? "Completed" : "In Progress"}
                  </div>
                </div>

                <p className="text-sm text-gray-400 mb-6 font-sans">
                  {currentMission.description}
                </p>

                {/* Progress Bar */}
                <div className="mb-6">
                  <div className="flex justify-between text-xs font-mono text-gray-500 mb-2">
                    <span>Progress</span>
                    <span>{Math.min(currentStepIndex, currentMission.steps.length)} / {currentMission.steps.length} Steps</span>
                  </div>
                  <div className="w-full bg-[#222] rounded-full h-1.5 overflow-hidden">
                    <div 
                       className="bg-[var(--color-primary)] h-1.5 transition-all duration-500 ease-out" 
                       style={{ width: `${(Math.min(currentStepIndex, currentMission.steps.length) / currentMission.steps.length) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Checklist */}
                <div className="space-y-4 mb-6 flex-1 overflow-y-auto pr-2">
                  {currentMission.steps.map((step, i) => {
                    const isStepCompleted = i < currentStepIndex;
                    const isStepActive = i === currentStepIndex;
                    const isStepFuture = i > currentStepIndex;

                    return (
                      <div 
                        key={step.id} 
                        className={`flex gap-3 p-3 rounded-lg border transition-all ${
                          isStepActive 
                            ? "bg-[var(--color-primary)]/5 border-[var(--color-primary)]/50 shadow-inner" 
                            : isStepCompleted
                              ? "border-green-500/20 bg-green-500/5 opacity-70"
                              : "border-transparent opacity-40 grayscale"
                        }`}
                      >
                        <div className="mt-0.5">
                          {isStepCompleted ? (
                            <CheckCircle2 className="w-5 h-5 text-[var(--color-primary)]" />
                          ) : isStepActive ? (
                            <div className="w-5 h-5 rounded-full border-2 border-[var(--color-primary)] flex items-center justify-center animate-pulse">
                               <div className="w-2 h-2 rounded-full bg-[var(--color-primary)]" />
                            </div>
                          ) : (
                            <Circle className="w-5 h-5 text-gray-600" />
                          )}
                        </div>
                        <div>
                          <p className={`font-sans text-sm mb-1 ${isStepActive ? "text-white font-medium" : "text-gray-400"}`}>
                            {step.instruction}
                          </p>
                          {isStepActive && (
                            <p className="text-xs font-mono text-[var(--color-primary)]/80 mt-2 bg-black/30 p-2 rounded inline-block border border-[var(--color-primary)]/20">
                              Objective: <code className="text-white bg-[#222] px-1 py-0.5 rounded mr-1">{step.expectedCommands[0]}</code>
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {isMissionCompleted && (
                  <div className="mt-auto bg-green-900/20 p-4 rounded-lg border border-green-500/30 flex items-start gap-3 animate-in fade-in zoom-in-95">
                     <Trophy className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                     <div>
                       <p className="text-green-300 font-bold mb-1 font-mono text-sm">Mission Accomplished!</p>
                       <p className="text-green-400/80 text-sm font-sans">
                         {currentMission.successMessage} You can move on to the next mission.
                       </p>
                     </div>
                  </div>
                )}
             </div>
          </div>

          {/* Right panel: Terminal Simulator */}
          <div className="w-full md:w-[60%] h-[500px] md:h-full min-h-[500px]">
             <Simulator 
               currentMissionStep={currentMissionStep} 
               onStepComplete={handleStepComplete} 
             />
          </div>

        </div>
      </main>
      <div className="hidden md:block">
        <Footer />
      </div>
    </>
  );
}
