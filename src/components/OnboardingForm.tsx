/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Shield, Sparkles, Sprout, Network, Users, ArrowRight, BookOpen, Key } from "lucide-react";

interface OnboardingFormProps {
  onLogin: (username: string, email: string, spaceName: string, selectTheme: string) => void;
}

export default function OnboardingForm({ onLogin }: OnboardingFormProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState("Arthur Tudor");
  const [email, setEmail] = useState("seudsahm1@gmail.com");
  const [spaceName, setSpaceName] = useState("The Tudor Dynasty");
  const [isJoiningExisting, setIsJoiningExisting] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [selectedPreset, setSelectedPreset] = useState("tudor"); // "tudor", "kennedy", "new"

  const handlePresetSelect = (preset: string) => {
    setSelectedPreset(preset);
    if (preset === "tudor") {
      setSpaceName("The Tudor Dynasty");
    } else if (preset === "kennedy") {
      setSpaceName("The Kennedy Lineage");
    } else {
      setSpaceName("My Family Heritage");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalSpace = isJoiningExisting ? `Invited Family (${inviteCode})` : spaceName;
    const finalUsername = username.trim() || "Arthur Tudor";
    const finalEmail = email.trim() || "seudsahm1@gmail.com";
    onLogin(finalUsername, finalEmail, finalSpace, selectedPreset);
  };

  // Generate glowing stars
  const starsArray = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    delay: Math.random() * 4,
    size: Math.random() * 3 + 1,
  }));

  return (
    <div id="onboarding-root" className="relative min-h-screen bg-[#080b11] text-gray-100 flex flex-col justify-center items-center p-4 overflow-hidden font-sans select-none">
      
      {/* Dynamic Cinematic Background Layer */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(29,38,113,0.18)_0%,rgba(8,11,17,1)_85%)] z-0" />
      
      {/* Animated Stars Background */}
      <div className="absolute inset-0 z-0 opacity-40">
        {starsArray.map((star) => (
          <motion.div
            key={star.id}
            initial={{ opacity: 0.2 }}
            animate={{ opacity: [0.2, 0.8, 0.2] }}
            transition={{
              duration: 3 + Math.random() * 4,
              repeat: Infinity,
              delay: star.delay,
              ease: "easeInOut",
            }}
            style={{
              position: "absolute",
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: "#e0f2fe",
              borderRadius: "50%",
              boxShadow: star.size > 2 ? "0 0 8px rgba(224,242,254,0.6)" : "none",
            }}
          />
        ))}
      </div>

      {/* Floating Constellation Lines Effect */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-10 z-0">
        <line x1="10%" y1="15%" x2="35%" y2="40%" stroke="#1e40af" strokeWidth="1" />
        <line x1="35%" y1="40%" x2="45%" y2="20%" stroke="#1e40af" strokeWidth="1" />
        <line x1="45%" y1="20%" x2="70%" y2="50%" stroke="#4f46e5" strokeWidth="1.5" />
        <line x1="70%" y1="50%" x2="90%" y2="25%" stroke="#4f46e5" strokeWidth="1" />
        <line x1="35%" y1="40%" x2="30%" y2="80%" stroke="#1e40af" strokeWidth="1" />
        <line x1="70%" y1="50%" x2="65%" y2="85%" stroke="#4f46e5" strokeWidth="1" />
      </svg>

      {/* Main Container */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-xl bg-[#0e1420]/80 backdrop-blur-xl border border-blue-900/40 rounded-3xl shadow-2xl overflow-hidden z-10 relative"
      >
        
        {/* Glowing Aura Accent */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent blur-sm" />

        <div className="p-8 md:p-10 flex flex-col items-center">
          
          {/* Futuristic App Logo */}
          <div className="flex items-center gap-2 mb-3">
            <div className="relative p-3 bg-gradient-to-br from-indigo-900/60 to-blue-950/60 rounded-2xl border border-indigo-500/30 overflow-hidden">
              <Network className="w-8 h-8 text-blue-400 rotate-12" />
              <div className="absolute inset-0 bg-blue-400/10 animate-pulse blur" />
            </div>
            <span className="font-mono text-xs tracking-[0.4em] text-blue-400 font-semibold uppercase">PLATFORM</span>
          </div>

          <h1 className="text-4xl font-light tracking-tight text-white font-sans text-center mb-2">
            L I N E A G E
          </h1>
          <p className="text-xs text-blue-300/70 uppercase tracking-widest text-center mb-8 font-mono">
            Collaborative Relationship Intelligence
          </p>

          <AnimatePresence mode="wait">
            <form onSubmit={handleSubmit} className="w-full space-y-6">
              
              {/* Login / Setup toggles */}
              <div className="bg-[#0b0e14]/90 p-1 rounded-xl border border-gray-800/60 flex items-center justify-between text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setIsSignUp(false)}
                  className={`flex-1 py-2 rounded-lg text-center transition-all ${!isSignUp ? "bg-gradient-to-r from-blue-950/60 to-indigo-950/60 text-blue-300 border border-blue-800/30 font-semibold" : "text-gray-400 hover:text-gray-200"}`}
                >
                  Enter Platform
                </button>
                <button
                  type="button"
                  onClick={() => setIsSignUp(true)}
                  className={`flex-1 py-2 rounded-lg text-center transition-all ${isSignUp ? "bg-gradient-to-r from-blue-950/60 to-indigo-950/60 text-blue-300 border border-blue-800/30 font-semibold" : "text-gray-400 hover:text-gray-200"}`}
                >
                  First-Time Architect
                </button>
              </div>

              {/* Step 1: Identity & Credentials */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-gray-400 mb-1.5">User Identity (Artifact Name)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-gray-500 text-sm font-semibold">@</span>
                    <input
                      type="text"
                      className="w-full pl-9 pr-4 py-2 bg-[#090c12]/80 border border-blue-900/30 rounded-xl focus:ring-1 focus:ring-blue-500/80 focus:border-blue-500/80 outline-none text-sm text-gray-200"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. Arthur Tudor"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-gray-400 mb-1.5">Preservation E-mail</label>
                  <input
                    type="email"
                    className="w-full px-4 py-2 bg-[#090c12]/80 border border-blue-900/30 rounded-xl focus:ring-1 focus:ring-blue-500/80 focus:border-blue-500/80 outline-none text-sm text-gray-200"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@legacy.org"
                    required
                  />
                </div>
              </div>

              {/* Step 2: Lineage Space Selector */}
              <div className="pt-2 border-t border-blue-900/20">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono uppercase tracking-wider text-gray-400">Ancestry Workspace</span>
                  
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsJoiningExisting(false)}
                      className={`text-[10px] uppercase tracking-wider font-mono ${!isJoiningExisting ? "text-indigo-400 font-bold" : "text-gray-500 hover:text-gray-400"}`}
                    >
                      Initialize / Select
                    </button>
                    <span className="text-gray-700 text-xs">|</span>
                    <button
                      type="button"
                      onClick={() => setIsJoiningExisting(true)}
                      className={`text-[10px] uppercase tracking-wider font-mono ${isJoiningExisting ? "text-indigo-400 font-bold" : "text-gray-500 hover:text-gray-400"}`}
                    >
                      Join Code
                    </button>
                  </div>
                </div>

                {!isJoiningExisting ? (
                  <div className="space-y-3">
                    {/* Preset options */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => handlePresetSelect("tudor")}
                        className={`p-2.5 rounded-xl border text-left flex flex-col transition-all ${selectedPreset === "tudor" ? "bg-blue-950/40 border-blue-500/50 text-white" : "bg-[#090c12]/60 border-blue-900/20 text-gray-400 hover:border-blue-900/40"}`}
                      >
                        <BookOpen className="w-3.5 h-3.5 text-amber-500 mb-1" />
                        <span className="text-xs font-medium block truncate">House of Tudor</span>
                        <span className="text-[9px] font-mono text-gray-500 block truncate">1485–1603 AD</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePresetSelect("kennedy")}
                        className={`p-2.5 rounded-xl border text-left flex flex-col transition-all ${selectedPreset === "kennedy" ? "bg-blue-950/40 border-blue-500/50 text-white" : "bg-[#090c12]/60 border-blue-900/20 text-gray-400 hover:border-blue-900/40"}`}
                      >
                        <Users className="w-3.5 h-3.5 text-blue-400 mb-1" />
                        <span className="text-xs font-medium block truncate">Kennedy Line</span>
                        <span className="text-[9px] font-mono text-gray-500 block truncate">Modern Dynasty</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePresetSelect("new")}
                        className={`p-2.5 rounded-xl border text-left flex flex-col transition-all ${selectedPreset === "new" ? "bg-blue-950/40 border-blue-500/50 text-white" : "bg-[#090c12]/60 border-blue-900/20 text-gray-400 hover:border-blue-900/40"}`}
                      >
                        <Sprout className="w-3.5 h-3.5 text-emerald-400 mb-1" />
                        <span className="text-xs font-medium block truncate">Create New</span>
                        <span className="text-[9px] font-mono text-gray-500 block truncate">Blank Canvas</span>
                      </button>
                    </div>

                    {selectedPreset === "new" && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-2"
                      >
                        <input
                          type="text"
                          className="w-full px-4 py-2 bg-[#090c12]/80 border border-blue-900/30 rounded-xl focus:ring-1 focus:ring-blue-500/80 outline-none text-sm text-gray-200"
                          value={spaceName}
                          onChange={(e) => setSpaceName(e.target.value)}
                          placeholder="e.g. The Medici Dynasty"
                          required
                        />
                      </motion.div>
                    )}
                  </div>
                ) : (
                  <div className="relative">
                    <Key className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      className="w-full pl-9 pr-4 py-2.5 bg-[#090c12]/80 border border-blue-900/30 rounded-xl focus:ring-1 focus:ring-blue-500/80 outline-none text-sm text-gray-200 uppercase tracking-widest font-mono"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="TUDOR-COLLAB-X9"
                      required
                    />
                  </div>
                )}
              </div>

              {/* Consent and Security Badges */}
              <div className="flex items-center gap-2 text-xs text-gray-500/80 bg-blue-950/10 p-3 rounded-xl border border-blue-950/30">
                <Shield className="w-4 h-4 text-blue-400/80 shrink-0" />
                <span>Lineage claims and relationships are fully secure and collaborative. Your profile data is privately managed.</span>
              </div>

              {/* Access App Button */}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-600 hover:to-indigo-600 text-white rounded-xl text-sm font-semibold tracking-wide shadow-lg shadow-indigo-950/50 flex items-center justify-center gap-2 cursor-pointer transition-all border border-blue-500/20"
              >
                Enter Immersive Interface
                <ArrowRight className="w-4 h-4" />
              </motion.button>

            </form>
          </AnimatePresence>
        </div>

        {/* Footer info containing Phase 1 MVP indicator */}
        <div className="px-8 py-4 bg-[#080d17]/90 border-t border-blue-900/20 flex justify-between items-center text-[10px] font-mono text-gray-500">
          <span>LINEAGE CORE MVP • PHASE 1</span>
          <span className="flex items-center gap-1.5 text-blue-400">
            <Sparkles className="w-3 h-3 text-blue-400" />
            Active Human Relationship Graph
          </span>
        </div>
      </motion.div>
    </div>
  );
}
