/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Users, History, Shield, UserPlus, ArrowRight, CornerDownLeft, Sparkles, 
  Trash2, Send, CheckCircle2, RefreshCw, VolumeX, Volume2, UserCheck, AlertTriangle
} from "lucide-react";
import { ContributionLog, FamilyMembership, FamilyRole } from "../types";

interface SpaceAdminProps {
  logs: ContributionLog[];
  members: FamilyMembership[];
  onInviteMember: (memberData: Omit<FamilyMembership, "id" | "joinedAt" | "familySpaceId">) => void;
  onRollbackLog: (log: ContributionLog) => void;
  onRunCollabSimulation: () => void;
  isSimulating: boolean;
  onToggleMute: () => void;
  isMuted: boolean;
}

export default function SpaceAdmin({
  logs,
  members,
  onInviteMember,
  onRollbackLog,
  onRunCollabSimulation,
  isSimulating,
  onToggleMute,
  isMuted
}: SpaceAdminProps) {
  const [activeSubTab, setActiveSubTab] = useState<"LOGS" | "COLLABORATORS">("LOGS");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState<FamilyRole>(FamilyRole.HISTORIAN);

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail || !inviteName) return;
    onInviteMember({
      userId: `user_mock_${Math.random().toString(36).substring(4)}`,
      username: inviteName,
      email: inviteEmail,
      role: inviteRole,
      avatar: `https://images.unsplash.com/photo-${[
        "1534528741775-53994a69daeb",
        "1507003211169-0a1dd7228f2d",
        "1544005313-94ddf0286df2",
        "1506794778202-cad84cf45f1d"
      ][Math.floor(Math.random() * 4)]}?auto=format&fit=crop&q=80&w=120&h=120`
    });
    setInviteEmail("");
    setInviteName("");
  };

  return (
    <div id="space-admin-container" className="h-full bg-[#0c1223] border border-blue-950/40 rounded-2xl p-5 flex flex-col justify-between font-sans select-none relative overflow-hidden shadow-2xl">
      
      {/* Background radial soft light gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(30,58,138,0.15)_0%,transparent_70%)] pointer-events-none" />

      <div className="flex-1 min-h-0 flex flex-col gap-3">
        {/* Module Header */}
        <div className="flex items-center justify-between border-b border-blue-950/40 pb-2">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-400" />
            <h4 className="text-sm font-semibold text-white tracking-tight uppercase">Lineage Operations</h4>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Live Simulation Trigger Button */}
            <button
              onClick={onRunCollabSimulation}
              className={`px-3 py-1.5 rounded-lg text-[9px] font-mono tracking-widest uppercase font-bold flex items-center gap-1.5 transition-all outline-none border cursor-pointer ${isSimulating ? 'bg-indigo-950/40 border-indigo-500/80 text-indigo-300 animate-pulse' : 'bg-blue-900/10 border-blue-800/30 text-gray-400 hover:text-white hover:bg-white/5'}`}
            >
              <RefreshCw className={`w-3 h-3 ${isSimulating ? "animate-spin" : ""}`} />
              <span>{isSimulating ? "SIMULATING COLLAB..." : "RUN COLLAB SIMULATOR"}</span>
            </button>
          </div>
        </div>

        {/* Local Tab Switcher */}
        <div className="bg-[#080d17] p-1 rounded-xl border border-blue-950/40 flex items-center justify-between text-xs font-mono font-medium">
          <button
            onClick={() => setActiveSubTab("LOGS")}
            className={`flex-1 py-1.5 rounded-lg text-center transition-all cursor-pointer flex items-center justify-center gap-1.5 ${activeSubTab === "LOGS" ? "bg-blue-950/60 text-blue-400 border border-blue-800/20 font-bold" : "text-gray-500 hover:text-gray-300"}`}
          >
            <History className="w-3.5 h-3.5" />
            <span>WORKSPACE LOGS</span>
          </button>
          <button
            onClick={() => setActiveSubTab("COLLABORATORS")}
            className={`flex-1 py-1.5 rounded-lg text-center transition-all cursor-pointer flex items-center justify-center gap-1.5 ${activeSubTab === "COLLABORATORS" ? "bg-blue-950/60 text-blue-400 border border-blue-800/20 font-bold" : "text-gray-500 hover:text-gray-300"}`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>COLLABORATORS ({members.length})</span>
          </button>
        </div>

        {/* Dynamic Inner views */}
        <div className="flex-1 overflow-y-auto min-h-0 scrollbar-thin pr-1 pb-1">
          {activeSubTab === "LOGS" ? (
            <div className="space-y-2.5">
              {logs.length === 0 ? (
                <p className="text-xs text-gray-500 italic text-center py-6">No contribution logs yet.</p>
              ) : (
                logs
                  .slice()
                  .reverse()
                  .map((log) => {
                    const isRollbackable = !!log.oldValue && log.action === "UPDATE";
                    return (
                      <div key={log.id} className="p-3 bg-[#080c14] border border-blue-950/30 rounded-xl space-y-1.5 flex flex-col justify-between text-[11px] leading-tight transition-all hover:border-blue-900/40 group">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-300 font-semibold">{log.editorName}</span>
                            <span className="text-gray-500 text-[9px] font-mono">
                              {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                          </div>
                          
                          <p className="text-gray-400 mt-1">
                            <span className={`font-mono font-bold text-[9px] uppercase px-1.5 py-0.5 rounded mr-1 px-1.5 border ${
                              log.action === "CREATE" ? "bg-emerald-950/60 text-emerald-400 border-emerald-900/20" : 
                              log.action === "VERIFY" ? "bg-blue-950/60 text-blue-400 border-blue-900/20" : 
                              log.action === "DISPUTE" ? "bg-rose-950/60 text-rose-400 border-rose-900/20 animate-pulse" : 
                              "bg-indigo-950/60 text-indigo-300 border-indigo-900/20"
                            }`}>
                              {log.action}
                            </span>
                            {log.targetType.toLowerCase() === "person" ? "Person Node " : "Relationship "}
                            <span className="text-indigo-400 font-mono text-[10px]">@{log.targetId.split("_")[0]}</span>
                          </p>

                          {log.fieldChanged && (
                            <div className="mt-1 bg-blue-950/10 p-1.5 rounded font-mono text-[9px] text-gray-500 break-all space-y-0.5 border border-blue-950/20">
                              <div>Field: <span className="text-gray-400">{log.fieldChanged}</span></div>
                              {log.oldValue && (
                                <div className="truncate">Old: <span className="text-rose-400/80 line-through">{log.oldValue}</span></div>
                              )}
                              {log.newValue && (
                                <div className="truncate">New: <span className="text-emerald-400">{log.newValue}</span></div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Cinematic Rollback capabilities */}
                        {isRollbackable && (
                          <div className="flex pt-1 mt-1 justify-end">
                            <button
                              onClick={() => onRollbackLog(log)}
                              className="px-2 py-1 bg-indigo-900/40 hover:bg-indigo-700/60 rounded text-[9px] font-mono font-semibold text-indigo-300 hover:text-white flex items-center gap-1 transition-all pointer-events-auto cursor-pointer border border-indigo-800/20"
                              title="Revert properties to historic state values"
                            >
                              <CornerDownLeft className="w-3 h-3" />
                              <span>Rollback changes</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {/* Collaborators member roster */}
              <div className="space-y-2">
                {members.map((member) => (
                  <div key={member.id} className="p-2.5 bg-[#080c14] border border-blue-950/30 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <img src={member.avatar} referrerPolicy="no-referrer" alt={member.username} className="w-7 h-7 rounded-full object-cover border border-blue-500/10" />
                      <div>
                        <span className="font-semibold text-white block leading-snug">{member.username}</span>
                        <span className="text-[10px] text-gray-500 font-mono block">{member.email}</span>
                      </div>
                    </div>
                    {/* Role descriptor badges */}
                    <span className={`text-[9px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${
                      member.role === FamilyRole.OWNER ? "bg-rose-950/50 text-rose-300 border-rose-900/20" :
                      member.role === FamilyRole.HISTORIAN ? "bg-amber-950/50 text-amber-300 border-amber-900/20" :
                      member.role === FamilyRole.EDITOR ? "bg-indigo-950/50 text-indigo-300 border-indigo-900/20" :
                      "bg-gray-800 text-gray-500"
                    }`}>
                      {member.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Invite form footer */}
      {activeSubTab === "COLLABORATORS" && (
        <form onSubmit={handleInviteSubmit} className="pt-3 border-t border-blue-950/60 space-y-2 mt-3 bg-[#0a0f1d]/40 p-2.5 rounded-2xl">
          <span className="text-[9px] font-bold font-mono text-gray-400 block uppercase tracking-wide">Invite Relative / Historian</span>
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="text"
              required
              className="w-full px-2.5 py-1.5 bg-[#04060b] border border-blue-900/20 rounded-lg text-xs text-gray-300 outline-none"
              placeholder="Full Name..."
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
            />
            <input
              type="email"
              required
              className="w-full px-2.5 py-1.5 bg-[#04060b] border border-blue-900/20 rounded-lg text-xs text-gray-300 outline-none"
              placeholder="email@relative.com..."
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <select
              className="flex-1 py-1.5 bg-[#04060b] border border-blue-900/20 rounded-lg text-xs text-gray-300 outline-none"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as FamilyRole)}
            >
              <option value={FamilyRole.HISTORIAN}>Historian (Assess Claims)</option>
              <option value={FamilyRole.EDITOR}>Editor (Adjust Nodes)</option>
              <option value={FamilyRole.VIEWER}>Viewer (Observe Roster)</option>
            </select>
            <button
              type="submit"
              className="px-4 py-1.5 bg-indigo-700 hover:bg-indigo-600 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all"
            >
              <Send className="w-3 h-3" />
              <span>Invite</span>
            </button>
          </div>
        </form>
      )}

      {/* Static Footer Status info */}
      {activeSubTab === "LOGS" && (
        <div className="mt-4 pt-3 border-t border-blue-950/60 flex items-center justify-between text-[10px] font-mono text-gray-500">
          <div className="flex items-center gap-1.5 text-indigo-400">
            <Shield className="w-3.5 h-3.5" />
            <span>ENCRYPTED REVISION CHAIN</span>
          </div>
          <span>LOG COUNT: {logs.length}</span>
        </div>
      )}
    </div>
  );
}
