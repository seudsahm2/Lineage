/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Link2, Trash2, Heart, Award, AlertTriangle, HelpCircle, X, ShieldAlert } from "lucide-react";
import { PersonNode, RelationshipType, RelationshipEdge } from "../types";

interface RelationshipBuilderProps {
  people: PersonNode[];
  edges: RelationshipEdge[];
  onAddEdge: (edgeData: Omit<RelationshipEdge, "id" | "createdAt" | "createdBy">) => void;
  onDeleteEdge: (edgeId: string) => void;
  onClose: () => void;
  preselectedPersonId: string | null;
  activeSpaceId: string;
}

export default function RelationshipBuilder({
  people,
  edges,
  onAddEdge,
  onDeleteEdge,
  onClose,
  preselectedPersonId,
  activeSpaceId
}: RelationshipBuilderProps) {
  const [fromPersonId, setFromPersonId] = useState("");
  const [toPersonId, setToPersonId] = useState("");
  const [relationshipType, setRelationshipType] = useState<RelationshipType>(RelationshipType.SPOUSE);
  const [confidenceScore, setConfidenceScore] = useState(100);
  const [disputed, setDisputed] = useState(false);
  const [disputeNotes, setDisputeNotes] = useState("");

  useEffect(() => {
    if (preselectedPersonId) {
      setFromPersonId(preselectedPersonId);
    }
  }, [preselectedPersonId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromPersonId || !toPersonId) return;
    if (fromPersonId === toPersonId) {
      alert("A person cannot have a relationship with themselves.");
      return;
    }
    
    onAddEdge({
      familySpaceId: activeSpaceId,
      fromPersonId,
      toPersonId,
      relationshipType,
      confidenceScore,
      disputed,
      disputeNotes: disputed ? disputeNotes : undefined
    });
    
    // Clear / Reset
    setToPersonId("");
    setDisputeNotes("");
    setDisputed(false);
  };

  return (
    <div id="builder-overlay" className="fixed inset-0 z-50 bg-[#080b11]/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#0e1629] border border-blue-900/40 rounded-3xl overflow-hidden shadow-2xl relative">
        
        {/* Glowing aura strip for luxurious branding */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-amber-500" />

        {/* Header */}
        <div className="px-6 py-5 border-b border-blue-950/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link2 className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-medium text-white">Relationship Edge Builder</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 px-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main tabs */}
        <div className="p-6 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Person Choice Dropdown */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 mb-1.5">Anchor Subject (From)</label>
                <select
                  required
                  className="w-full px-3 py-2 bg-[#090d16] border border-blue-900/30 rounded-xl text-xs text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={fromPersonId}
                  onChange={(e) => setFromPersonId(e.target.value)}
                >
                  <option value="">Select individual...</option>
                  {people.map(p => (
                    <option key={p.id} value={p.id}>{p.fullName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 mb-1.5">Target Relative (To)</label>
                <select
                  required
                  className="w-full px-3 py-2 bg-[#090d16] border border-blue-900/30 rounded-xl text-xs text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={toPersonId}
                  onChange={(e) => setToPersonId(e.target.value)}
                >
                  <option value="">Select individual...</option>
                  {people.map(p => (
                    <option key={p.id} value={p.id}>{p.fullName}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Linkage Type and Trust Selection */}
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 mb-1.5">Relationship Nature</label>
                <select
                  required
                  className="w-full px-3 py-2 bg-[#090d16] border border-blue-900/30 rounded-xl text-xs text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={relationshipType}
                  onChange={(e) => setRelationshipType(e.target.value as RelationshipType)}
                >
                  <option value={RelationshipType.SPOUSE}>Spouse (Union)</option>
                  <option value={RelationshipType.FATHER}>Father</option>
                  <option value={RelationshipType.MOTHER}>Mother</option>
                  <option value={RelationshipType.CHILD}>Child</option>
                  <option value={RelationshipType.SIBLING}>Sibling (Brother/Sister)</option>
                  <option value={RelationshipType.ADOPTED}>Adopted</option>
                  <option value={RelationshipType.GUARDIAN}>Guardianship Link</option>
                  <option value={RelationshipType.STEP_FATHER}>Step Father</option>
                  <option value={RelationshipType.STEP_MOTHER}>Step Mother</option>
                  <option value={RelationshipType.STEP_SIBLING}>Step Sibling</option>
                  <option value={RelationshipType.STEP_CHILD}>Step Child</option>
                  <option value={RelationshipType.FATHER_IN_LAW}>Father-in-law</option>
                  <option value={RelationshipType.MOTHER_IN_LAW}>Mother-in-law</option>
                  <option value={RelationshipType.SIBLING_IN_LAW}>Sibling-in-law</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 mb-1.5">Confidence Level: {confidenceScore}%</label>
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="range"
                    min="10"
                    max="100"
                    className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    value={confidenceScore}
                    onChange={(e) => setConfidenceScore(Number(e.target.value))}
                  />
                </div>
              </div>
            </div>

            {/* Disputed Verification States */}
            <div className="p-3.5 bg-blue-950/20 rounded-2xl border border-blue-950/40 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-semibold text-gray-200">Raise Dispute Claim</span>
                </div>
                <input
                  type="checkbox"
                  className="w-4 h-4 border border-blue-900/30 rounded accent-indigo-600 bg-gray-800 focus:ring-0 cursor-pointer"
                  checked={disputed}
                  onChange={(e) => setDisputed(e.target.checked)}
                />
              </div>
              <p className="text-[10px] text-gray-500">
                Check this option if this primary relationship is historically disputed or lacks solid archival proof. This alerts moderators.
              </p>
              
              {disputed && (
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-mono text-rose-300">Detailed dispute notes (evidence logs, citations)</label>
                  <textarea
                    rows={2}
                    className="w-full p-2.5 bg-[#05080f] border border-rose-900/35 rounded-xl text-xs text-rose-200/80 outline-none focus:ring-0.5 focus:ring-rose-500"
                    placeholder="Provide claims context or alternate historical hypotheses..."
                    value={disputeNotes}
                    onChange={(e) => setDisputeNotes(e.target.value)}
                    required
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold tracking-wide rounded-xl cursor-pointer transition-all active:scale-[0.98] border border-indigo-500/20"
            >
              Secure Relationship Edge Linkage
            </button>
          </form>

          {/* Existing relationship list to let the user delete/moderate */}
          <div className="pt-4 border-t border-blue-950/60 max-h-40 overflow-y-auto space-y-2 pr-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block mb-2">Connected Workspace Relationships</span>
            {edges.length === 0 ? (
              <p className="text-xs text-gray-500 italic text-center py-2">No edges defined in this space list</p>
            ) : (
              edges.map((edge) => {
                const fromP = people.find(p => p.id === edge.fromPersonId);
                const toP = people.find(p => p.id === edge.toPersonId);
                return (
                  <div key={edge.id} className="p-2.5 bg-[#0b0e16] border border-blue-950/40 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-white font-medium truncate">{fromP ? fromP.fullName : "Unknown"}</span>
                        <span className="text-indigo-400 font-mono text-[10px] uppercase bg-indigo-950/40 px-1.5 py-0.5 rounded border border-indigo-900/30 shrink-0">
                          {edge.relationshipType.toLowerCase()}
                        </span>
                        <span className="text-white font-medium truncate">{toP ? toP.fullName : "Unknown"}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-500 font-mono">
                        <span>Confidence {edge.confidenceScore}%</span>
                        {edge.disputed && <span className="text-rose-400 flex items-center gap-0.5 font-bold">● DISPUTED</span>}
                      </div>
                    </div>
                    <button
                      onClick={() => onDeleteEdge(edge.id)}
                      className="p-1.5 hover:bg-red-950/40 text-gray-500 hover:text-red-400 rounded-lg transition-all cursor-pointer"
                      title="De-link relationship connection"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
