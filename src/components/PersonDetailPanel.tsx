/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  User, CheckCircle, AlertTriangle, HelpCircle, Shield, X, 
  Plus, Calendar, MapPin, Image, FileText, Anchor, Compass, Heart, Award, Edit3, Save, MessageSquare
} from "lucide-react";
import { PersonNode, VerificationState, LifeEvent, Memory, Gender } from "../types";

interface PersonDetailPanelProps {
  person: PersonNode;
  relations: {
    fathers: PersonNode[];
    mothers: PersonNode[];
    spouses: PersonNode[];
    children: PersonNode[];
    siblings: PersonNode[];
    stepFathers: PersonNode[];
    stepMothers: PersonNode[];
    stepChildren: PersonNode[];
    inLaws: { person: PersonNode; relationLabel: string }[];
  };
  lifeEvents: LifeEvent[];
  memories: Memory[];
  onAddLifeEvent: (eventData: Omit<LifeEvent, "id">) => void;
  onAddMemory: (memoryData: Omit<Memory, "id" | "createdAt" | "createdBy">) => void;
  onUpdateBiography: (personId: string, updatedBio: string) => void;
  onClaimRelationship: (personId: string) => void;
  onClose: () => void;
  activeUserId: string;
}

export default function PersonDetailPanel({
  person,
  relations,
  lifeEvents,
  memories,
  onAddLifeEvent,
  onAddMemory,
  onUpdateBiography,
  onClaimRelationship,
  onClose,
  activeUserId
}: PersonDetailPanelProps) {
  const [activeTab, setActiveTab] = useState<"LEGACY" | "TIMELINE" | "MEMORIES" | "CLAIMS">("LEGACY");
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioInput, setBioInput] = useState(person.biography || "");

  // Local Form state for new Timeline events
  const [timelineTitle, setTimelineTitle] = useState("");
  const [timelineYear, setTimelineYear] = useState(1500);
  const [timelineLocation, setTimelineLocation] = useState("");
  const [timelineDesc, setTimelineDesc] = useState("");

  // Local Form state for new Memories
  const [memoryTitle, setMemoryTitle] = useState("");
  const [memoryDesc, setMemoryDesc] = useState("");
  const [memoryUrl, setMemoryUrl] = useState("");
  const [memoryType, setMemoryType] = useState<"PHOTO" | "DOCUMENT" | "STORY">("PHOTO");

  // Drag-and-drop simulating state
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleSaveBio = () => {
    onUpdateBiography(person.id, bioInput);
    setIsEditingBio(false);
  };

  const handleAddEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!timelineTitle) return;
    onAddLifeEvent({
      personId: person.id,
      title: timelineTitle,
      year: Number(timelineYear),
      location: timelineLocation || undefined,
      description: timelineDesc
    });
    // Clear Core inputs
    setTimelineTitle("");
    setTimelineLocation("");
    setTimelineDesc("");
  };

  const handleAddMemorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memoryTitle) return;
    
    // Fallback seed photo if no URL provided
    const finalUrl = memoryUrl || `https://picsum.photos/seed/${Math.random().toString(36).substring(7)}/500/350`;

    onAddMemory({
      personId: person.id,
      title: memoryTitle,
      description: memoryDesc,
      imageUrl: finalUrl,
      type: memoryType
    });

    setMemoryTitle("");
    setMemoryDesc("");
    setMemoryUrl("");
  };

  // Drag-and-drop simulator
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    
    // Pick standard preset images
    const presetImages = [
      "https://images.unsplash.com/photo-1599420186946-7b6fb4e297f0?auto=format&fit=crop&q=80&w=400&h=300",
      "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&q=80&w=400&h=300",
      "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=400&h=300"
    ];

    setMemoryTitle("Archived Document Drop Upload");
    setMemoryDesc("Simulation: Secure, verified file metadata extracted dynamically from dropped resource files.");
    setMemoryUrl(presetImages[Math.floor(Math.random() * presetImages.length)]);
    setMemoryType("DOCUMENT");
  };

  // Get verification color scheme
  let verifiedColor = "text-gray-400";
  let verifiedLabel = "Unverified Node";
  let VerifiedIcon = HelpCircle;

  if (person.verificationState === VerificationState.COMMUNITY_CONFIRMED) {
    verifiedColor = "text-emerald-400";
    verifiedLabel = "Community Verified consensus";
    VerifiedIcon = CheckCircle;
  } else if (person.verificationState === VerificationState.FAMILY_CONFIRMED) {
    verifiedColor = "text-blue-300";
    verifiedLabel = "Family Confirmed claim";
    VerifiedIcon = Award;
  } else if (person.verificationState === VerificationState.DISPUTED) {
    verifiedColor = "text-rose-400";
    verifiedLabel = "Active Dispute challenge";
    VerifiedIcon = AlertTriangle;
  }

  return (
    <div id={`profile-panel-${person.id}`} className="w-full bg-[#0c1223] border border-blue-950/60 rounded-2xl shadow-2xl h-full flex flex-col font-sans z-30 select-none overflow-hidden">
      
      {/* Top Header Card */}
      <div className="relative p-6 border-b border-blue-950/60 flex flex-col gap-4 bg-[#090d19]/90 shrink-0">
        
        {/* Close Button absolute placed */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 px-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
        >
          <X className="w-4.5 h-4.5" />
        </button>

        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            {person.profilePhoto ? (
              <img
                src={person.profilePhoto}
                alt={person.fullName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full border border-blue-500/20 object-cover"
              />
            ) : (
              <div className={`w-16 h-16 rounded-full flex items-center justify-center border font-bold text-xl ${person.gender === Gender.FEMALE ? 'bg-pink-950/40 text-pink-300 border-pink-500/20' : 'bg-blue-950/40 text-blue-300 border-blue-500/20'}`}>
                {person.fullName.substring(0, 2).toUpperCase()}
              </div>
            )}
            
            {/* Real Gender Indicator Ring */}
            <span className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border border-[#090d19] flex items-center justify-center text-[10px] text-white ${person.gender === Gender.FEMALE ? 'bg-pink-500' : 'bg-blue-500'}`}>
              {person.gender === Gender.FEMALE ? "♀" : "♂"}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <h4 className="text-xl font-medium tracking-tight text-white leading-tight truncate">{person.fullName}</h4>
            {person.aliases && (
              <span className="text-[10px] font-mono text-gray-500 block truncate">AKA: {person.aliases}</span>
            )}
            <div className={`flex items-center gap-1.5 mt-1.5 text-[10px] font-mono font-medium ${verifiedColor}`}>
              <VerifiedIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="uppercase tracking-wider">{verifiedLabel}</span>
            </div>
          </div>
        </div>

        {/* Quick specs pill */}
        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-gray-400 pt-2 border-t border-blue-950/40">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3 text-indigo-400 shrink-0" />
            <span className="truncate">Birth: {person.birthDate || "Unknown"}</span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="truncate">Place: {person.birthPlace || "Unknown"}</span>
          </div>
          {person.deathDate && (
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-rose-500 shrink-0" />
              <span className="truncate">Death: {person.deathDate}</span>
            </div>
          )}
          {person.deathPlace && (
            <div className="flex items-center gap-1 col-span-2">
              <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
              <span className="truncate">Death site: {person.deathPlace}</span>
            </div>
          )}
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="bg-[#0b0f1d] border-b border-blue-950/40 px-3 flex items-center justify-between text-xs text-gray-400 font-mono select-none shrink-0">
        {(["LEGACY", "TIMELINE", "MEMORIES", "CLAIMS"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-2.5 px-3 flex-1 border-b-2 text-center transition-all cursor-pointer ${activeTab === tab ? "text-blue-400 border-blue-500 font-bold bg-blue-950/10" : "border-transparent text-gray-500 hover:text-gray-300"}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Sliding Content Sections */}
      <div className="flex-1 overflow-y-auto p-5 scrollbar-thin">
        {activeTab === "LEGACY" && (
          <div className="space-y-5">
            {/* Biography with editable status */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500/80">Archival Biography</span>
                <button
                  onClick={() => {
                    setIsEditingBio(!isEditingBio);
                    setBioInput(person.biography || "");
                  }}
                  className="text-xs text-indigo-400 flex items-center gap-1 hover:text-indigo-300 transition-all cursor-pointer"
                >
                  {isEditingBio ? <X className="w-3 h-3" /> : <Edit3 className="w-3.5 h-3.5" />}
                  <span>{isEditingBio ? "Cancel" : "Edit Bio"}</span>
                </button>
              </div>

              {isEditingBio ? (
                <div className="space-y-2">
                  <textarea
                    rows={6}
                    className="w-full p-3 bg-[#06080e] border border-blue-900/30 rounded-xl text-xs text-gray-200 outline-none focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={bioInput}
                    onChange={(e) => setBioInput(e.target.value)}
                  />
                  <button
                    onClick={handleSaveBio}
                    className="px-3 py-1.5 bg-blue-700 hover:bg-blue-600 rounded-lg text-[10px] font-bold text-white tracking-wider uppercase flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <Save className="w-3 h-3" />
                    Save bio records
                  </button>
                </div>
              ) : (
                <p className="text-xs text-gray-300 leading-relaxed font-sans bg-[#090d18]/40 border border-blue-950/20 p-3.5 rounded-2xl">
                  {person.biography || "No bio narrative yet in records. Click Edit above to write a digital legacy summary."}
                </p>
              )}
            </div>

            {/* Direct Lineage connections checklist */}
            <div className="space-y-3.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500/80 block border-b border-blue-950/40 pb-1">Primary Kinship Relations</span>
              
              <div className="grid grid-cols-1 gap-2.5">
                {/* Parents list */}
                {relations.fathers.map(f => (
                  <div key={f.id} className="p-2.5 bg-[#0b0e16] border border-blue-950/40 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-gray-400 font-mono">Father Link</span>
                    <span className="text-white font-medium">{f.fullName}</span>
                  </div>
                ))}

                {relations.mothers.map(m => (
                  <div key={m.id} className="p-2.5 bg-[#0b0e16] border border-blue-950/40 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-gray-400 font-mono">Mother Link</span>
                    <span className="text-white font-medium">{m.fullName}</span>
                  </div>
                ))}

                {/* Spouses list */}
                {relations.spouses.map(s => (
                  <div key={s.id} className="p-2.5 bg-[#0b0e16] border border-amber-950/20 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-amber-500 font-mono flex items-center gap-1">
                      <Heart className="w-3 h-3 fill-amber-500" /> Spouse
                    </span>
                    <span className="text-white font-medium">{s.fullName}</span>
                  </div>
                ))}

                {/* Siblings list */}
                {relations.siblings.map(sib => (
                  <div key={sib.id} className="p-2.5 bg-[#0b0e16] border border-emerald-950/20 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-emerald-400 font-mono flex items-center gap-1">
                      Sibling Link
                    </span>
                    <span className="text-white font-medium">{sib.fullName}</span>
                  </div>
                ))}

                {/* Step Fathers / Mothers */}
                {relations.stepFathers.map(sf => (
                  <div key={sf.id} className="p-2.5 bg-[#0b0e16] border border-indigo-950/20 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-indigo-400 font-mono">Step-Father</span>
                    <span className="text-white font-medium">{sf.fullName}</span>
                  </div>
                ))}

                {relations.stepMothers.map(sm => (
                  <div key={sm.id} className="p-2.5 bg-[#0b0e16] border border-indigo-950/20 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-indigo-400 font-mono">Step-Mother</span>
                    <span className="text-white font-medium">{sm.fullName}</span>
                  </div>
                ))}

                {/* Step Children */}
                {relations.stepChildren.map(sc => (
                  <div key={sc.id} className="p-2.5 bg-[#0b0e16] border border-indigo-950/20 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-indigo-300 font-mono">Step-Child</span>
                    <span className="text-white font-medium">{sc.fullName}</span>
                  </div>
                ))}

                {/* In Laws */}
                {relations.inLaws.map(il => (
                  <div key={il.person.id} className="p-2.5 bg-[#0b0e16] border border-gray-800/20 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-gray-400 font-mono">{il.relationLabel}</span>
                    <span className="text-white font-medium">{il.person.fullName}</span>
                  </div>
                ))}

                {/* Children count list */}
                {relations.children.length > 0 && (
                  <div className="p-2.5 bg-[#0b0e16] border border-blue-950/40 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-indigo-400 font-mono">Descendants ({relations.children.length})</span>
                    <div className="text-right truncate max-w-[200px]" title={relations.children.map(c => c.fullName).join(", ")}>
                      {relations.children.slice(0, 3).map(c => c.fullName.split(" ")[0]).join(", ")}
                      {relations.children.length > 3 && "..."}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "TIMELINE" && (
          <div className="space-y-6">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500/80 block">Archival Chronological Journey</span>

            {/* Glowing Vertical Timeline */}
            <div className="relative pl-4 border-l-2 border-indigo-900/40 space-y-5">
              {lifeEvents.length === 0 ? (
                <p className="text-xs text-gray-500 italic py-2">No key timeline events registered.</p>
              ) : (
                lifeEvents
                  .sort((a, b) => a.year - b.year)
                  .map((ev) => (
                    <div key={ev.id} className="relative group">
                      {/* Interactive glowing timeline node dot */}
                      <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 bg-[#0c1223] border-2 border-indigo-500 rounded-full group-hover:bg-indigo-400 transition-all z-10" />
                      
                      <div className="bg-[#0b0e16] border border-blue-950/30 p-3 rounded-2xl space-y-1 hover:border-blue-900/60 transition-all">
                        <div className="flex items-center justify-between">
                          <span className="text-indigo-400 font-mono text-[10px] font-bold">{ev.year} AD</span>
                          {ev.location && (
                            <span className="text-[9px] text-gray-500 font-mono flex items-center gap-0.5">
                              <MapPin className="w-3 h-3 text-emerald-500 shrink-0" /> {ev.location}
                            </span>
                          )}
                        </div>
                        <h5 className="text-xs font-semibold text-white leading-tight">{ev.title}</h5>
                        <p className="text-[11px] text-gray-400 leading-relaxed font-sans">{ev.description}</p>
                      </div>
                    </div>
                  ))
              )}
            </div>

            {/* Add Timeline form */}
            <form onSubmit={handleAddEventSubmit} className="p-3.5 bg-blue-950/20 rounded-2xl border border-blue-950/40 space-y-3 pt-3">
              <span className="text-[10px] font-bold font-mono text-gray-300 flex items-center gap-1">
                <Plus className="w-4.5 h-4.5 text-blue-400" /> ADD LIFE MILESTONE
              </span>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <input
                    type="text"
                    required
                    className="w-full px-2.5 py-1.5 bg-[#05080f] border border-blue-900/30 rounded-xl text-xs text-gray-200 outline-none"
                    placeholder="Milestone title..."
                    value={timelineTitle}
                    onChange={(e) => setTimelineTitle(e.target.value)}
                  />
                </div>
                <div>
                  <input
                    type="number"
                    required
                    className="w-full px-2.5 py-1.5 bg-[#05080f] border border-blue-900/30 rounded-xl text-xs text-gray-200 outline-none"
                    placeholder="Year"
                    value={timelineYear}
                    onChange={(e) => setTimelineYear(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <input
                  type="text"
                  className="w-full px-2.5 py-1.5 bg-[#05080f] border border-blue-900/30 rounded-xl text-xs text-gray-200 outline-none"
                  placeholder="Location (optional)..."
                  value={timelineLocation}
                  onChange={(e) => setTimelineLocation(e.target.value)}
                />
                <textarea
                  className="w-full px-2.5 py-1.5 bg-[#05080f] border border-blue-900/30 rounded-xl text-xs text-gray-200 outline-none"
                  placeholder="Milestone historical details..."
                  rows={2}
                  value={timelineDesc}
                  onChange={(e) => setTimelineDesc(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="w-full py-1.5 bg-blue-800 hover:bg-blue-700 text-white text-[10px] uppercase font-bold tracking-wider rounded-xl cursor-pointer"
              >
                Log Lifespan Milestone
              </button>
            </form>
          </div>
        )}

        {activeTab === "MEMORIES" && (
          <div className="space-y-5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500/80 block">Preserved Memories Vault</span>

            {/* Drag and Drop Simulator Box */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`p-4 border border-dashed rounded-2xl flex flex-col items-center justify-center text-center transition-all ${isDraggingOver ? 'bg-indigo-950/30 border-indigo-400' : 'bg-transparent border-blue-900/20 text-gray-500 hover:border-blue-900/40'}`}
            >
              <FileText className={`w-8 h-8 mb-2 ${isDraggingOver ? 'text-indigo-400 animate-bounce' : 'text-gray-600'}`} />
              <span className="text-xs font-semibold text-gray-300">Preserve digital resources</span>
              <span className="text-[9px] text-gray-500 font-mono mt-0.5">Drag-and-Drop files here, or fill the fields below</span>
            </div>

            {/* Memories listing */}
            <div className="space-y-3">
              {memories.length === 0 ? (
                <p className="text-xs text-gray-500 italic text-center py-2">No photos or transcripts uploaded in catalog.</p>
              ) : (
                memories.map((mem) => (
                  <div key={mem.id} className="bg-[#070b15] border border-blue-950/40 rounded-2xl overflow-hidden shadow">
                    {mem.imageUrl && (
                      <img
                        src={mem.imageUrl}
                        alt={mem.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-36 object-cover"
                      />
                    )}
                    <div className="p-3.5 space-y-1">
                      <div className="flex items-center justify-between text-[8px] font-mono">
                        <span className="bg-indigo-950/60 border border-indigo-900/40 px-1.5 py-0.5 rounded text-indigo-400 uppercase tracking-widest">{mem.type}</span>
                        {mem.dateEstimate && <span className="text-gray-500">Date: {mem.dateEstimate}</span>}
                      </div>
                      <h6 className="text-xs font-bold text-white leading-tight">{mem.title}</h6>
                      <p className="text-[11px] text-gray-400 leading-relaxed font-sans">{mem.description}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add memory form */}
            <form onSubmit={handleAddMemorySubmit} className="p-3.5 bg-blue-950/15 rounded-2xl border border-blue-950/35 space-y-3">
              <span className="text-[10px] font-bold font-mono text-gray-300 flex items-center gap-1.5">
                <Image className="w-4 h-4 text-emerald-400" /> CATALOG NEW MEMORY ARTIFACT
              </span>

              <div className="space-y-2">
                <input
                  type="text"
                  required
                  placeholder="Artifact/Story name..."
                  className="w-full px-2.5 py-1.5 bg-[#05080f] border border-blue-900/30 rounded-xl text-xs text-gray-200 outline-none"
                  value={memoryTitle}
                  onChange={(e) => setMemoryTitle(e.target.value)}
                />
                <textarea
                  placeholder="Archival description narrative..."
                  className="w-full px-2.5 py-1.5 bg-[#05080f] border border-blue-900/30 rounded-xl text-xs text-gray-200 outline-none"
                  rows={2}
                  value={memoryDesc}
                  onChange={(e) => setMemoryDesc(e.target.value)}
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    className="px-2.5 py-1.5 bg-[#05080f] border border-blue-900/30 rounded-xl text-xs text-gray-200 outline-none"
                    value={memoryType}
                    onChange={(e) => setMemoryType(e.target.value as "PHOTO" | "DOCUMENT" | "STORY")}
                  >
                    <option value="PHOTO">Photograph</option>
                    <option value="DOCUMENT">Archival Doc</option>
                    <option value="STORY">Oral History Text</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Image URL (optional)..."
                    className="px-2.5 py-1.5 bg-[#05080f] border border-blue-900/30 rounded-xl text-xs text-gray-200 outline-none"
                    value={memoryUrl}
                    onChange={(e) => setMemoryUrl(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-1.5 bg-blue-800 hover:bg-blue-700 text-white text-[10px] uppercase font-bold tracking-wider rounded-xl cursor-pointer"
              >
                Archive in Memory Vault
              </button>
            </form>
          </div>
        )}

        {activeTab === "CLAIMS" && (
          <div className="space-y-4">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500/80 block">Relationship Claims Coordination</span>

            <div className="p-4 bg-indigo-950/20 border border-indigo-900/30 rounded-2xl space-y-3 text-xs leading-relaxed text-gray-300">
              <div className="flex items-center gap-2">
                <Anchor className="w-5 h-5 text-indigo-400 rotate-12" />
                <h6 className="font-bold text-white">Claim Connection Mechanism</h6>
              </div>
              <p>
                As a primary directive of <strong>Lineage</strong>, users do not independently recreate multiple isolated copies of ancestors. Instead, you <strong>Claim Connection</strong> to verified identity nodes.
              </p>
              <p className="text-[11px] text-gray-400 italic">
                By claiming link, the workspace administrator will review matches. Successful claims collaboratively connect your private branches directly with the shared constellation!
              </p>

              <button
                type="button"
                onClick={() => onClaimRelationship(person.id)}
                className="w-full py-2 bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-600 hover:to-indigo-600 text-white font-semibold text-xs rounded-xl tracking-wide flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer border border-blue-500/20 active:scale-95"
              >
                <Compass className="w-4 h-4 text-amber-400 animate-spin-slow" />
                Claim Archival Lineage Link
              </button>
            </div>

            {/* Claims list review logs placeholder */}
            <div className="p-3.5 bg-blue-950/10 border border-blue-950/30 rounded-2xl text-[10px] font-mono text-gray-500 space-y-2">
              <span className="font-bold text-gray-400 uppercase tracking-widest block mb-2 text-[9px] border-b border-blue-950/50 pb-1">Claim Verification Queue info</span>
              <div className="flex items-center justify-between">
                <span>User Claim #0921-A3</span>
                <span className="text-blue-400 font-bold bg-blue-950/50 px-1 py-0.5 rounded border border-blue-900/20">PENDING HISTORICAL ASSESSMENT</span>
              </div>
              <p className="text-[9px] italic text-gray-500">Subject claims descent node Henry VIII via Mary I path. Matching confidence currently analyzed at 89%.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
