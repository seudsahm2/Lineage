/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Network, Sparkles, LogOut, Sprout, Shield, AlertCircle, CheckCircle, 
  HelpCircle, ChevronDown, UserPlus, Info, BookOpen, Plus, Compass, Heart
} from "lucide-react";

// Imports of custom data and types
import { 
  Gender, RelationshipType, VerificationState, FamilyRole, 
  User, FamilySpace, PersonNode, RelationshipEdge, FamilyMembership, ContributionLog, Memory, LifeEvent 
} from "./types";
import { 
  defaultUser, defaultSpaces, defaultMemberships, defaultPeople, 
  defaultEdges, defaultMemories, defaultLifeEvents, defaultLogs 
} from "./data/defaultData";

// Components
import OnboardingForm from "./components/OnboardingForm";
import ConstellationTree from "./components/ConstellationTree";
import PersonDetailPanel from "./components/PersonDetailPanel";
import SpaceAdmin from "./components/SpaceAdmin";
import RelationshipBuilder from "./components/RelationshipBuilder";

export default function App() {
  // Navigation & Authentication simulation states
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeUser, setActiveUser] = useState<User>(defaultUser);
  const [activeSpace, setActiveSpace] = useState<FamilySpace>(defaultSpaces[0]);
  
  // Roster lists representing state-authoritative reactive databases
  const [spaces, setSpaces] = useState<FamilySpace[]>(defaultSpaces);
  const [people, setPeople] = useState<PersonNode[]>(defaultPeople);
  const [edges, setEdges] = useState<RelationshipEdge[]>(defaultEdges);
  const [members, setMembers] = useState<FamilyMembership[]>(defaultMemberships);
  const [logs, setLogs] = useState<ContributionLog[]>(defaultLogs);
  const [memories, setMemories] = useState<Memory[]>(defaultMemories);
  const [lifeEvents, setLifeEvents] = useState<LifeEvent[]>(defaultLifeEvents);

  // UI Interactive States
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [relationBuilderOpen, setRelationBuilderOpen] = useState(false);
  const [preselectedFromPersonId, setPreselectedFromPersonId] = useState<string | null>(null);
  const [spaceDropdownOpen, setSpaceDropdownOpen] = useState(false);
  const [collapsedNodes, setCollapsedNodes] = useState<string[]>([]);
  const [leftPanelCollapsed, setLeftPanelCollapsed] = useState(true);
  
  // Custom new person creation form states
  const [newPersonName, setNewPersonName] = useState("");
  const [newPersonGender, setNewPersonGender] = useState<Gender>(Gender.MALE);
  const [newPersonAliases, setNewPersonAliases] = useState("");
  const [newPersonBirthDate, setNewPersonBirthDate] = useState("1510-01-01");
  const [newPersonBirthPlace, setNewPersonBirthPlace] = useState("");
  const [newPersonPhoto, setNewPersonPhoto] = useState("");
  const [newPersonBio, setNewPersonBio] = useState("");

  // Notification Feed banner State
  const [notification, setNotification] = useState<{ message: string; type: "SUCCESS" | "INFO" | "ALERT" } | null>(null);

  // Collaboration Simulator states
  const [isSimulatingCollab, setIsSimulatingCollab] = useState(false);
  const [isAudioMuted, setIsAudioMuted] = useState(true);

  // Temporary interval reference for simulations
  useEffect(() => {
    let intervalId: any;
    if (isSimulatingCollab) {
      intervalId = setInterval(() => {
        runRandomCollabEvent();
      }, 7500);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isSimulatingCollab, people, edges, logs, memories, activeSpace]);

  // Push floating banner alert
  const showFlashAlert = (message: string, type: "SUCCESS" | "INFO" | "ALERT" = "INFO") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Onboarding Setup triggered Login
  const handleOnboardingLogin = (
    username: string, 
    email: string, 
    chosenSpaceName: string, 
    presetCode: string
  ) => {
    // 1. Establish custom user info
    const newUserObj: User = {
      id: "user_active",
      email,
      username,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120&h=120",
      onboardingState: "COMPLETED",
      preferences: {
        theme: "dark",
        notificationsEnabled: true
      }
    };
    setActiveUser(newUserObj);

    // 2. See if they wanted to select or create a space
    let selectedSpace = spaces.find(s => s.id === `space_${presetCode}`);
    if (!selectedSpace) {
      // Create new space
      const newSpace: FamilySpace = {
        id: `space_custom_${Date.now()}`,
        name: chosenSpaceName,
        slug: chosenSpaceName.toLowerCase().replace(/ /g, "-"),
        description: `Collaborative relationship intelligence logs established by ${username}.`,
        creatorId: newUserObj.id,
        visibility: "PRIVATE",
        coverImage: "https://images.unsplash.com/photo-1543857778-c4a1a3e0b2eb?auto=format&fit=crop&q=80&w=800&h=400",
        createdAt: new Date().toISOString()
      };
      setSpaces(prev => [...prev, newSpace]);
      selectedSpace = newSpace;

      // Seed a single initial relative (self) so they don't start empty
      const rootPerson: PersonNode = {
        id: "p_root",
        familySpaceId: newSpace.id,
        fullName: username,
        gender: Gender.UNKNOWN,
        biography: "The founding Space Architect who initiated this collaborative heritage constellation.",
        verificationState: VerificationState.FAMILY_CONFIRMED,
        createdBy: newUserObj.id,
        createdAt: new Date().toISOString()
      };
      setPeople(prev => [...prev, rootPerson]);
      setSelectedPersonId("p_root");
    } else {
      // Switched to preset
      // Determine default focal node depending on preset
      if (presetCode === "tudor") {
        setSelectedPersonId("henry_viii");
      } else {
        // If Kennedy space loaded, seed a default Kennedy node
        const hasKennedy = people.some(p => p.familySpaceId === "space_kennedy");
        if (!hasKennedy) {
          const jfk: PersonNode = {
            id: "jfk_node",
            familySpaceId: "space_kennedy",
            fullName: "John Fitzgerald Kennedy",
            aliases: "JFK, 35th President",
            gender: Gender.MALE,
            birthDate: "1917-05-29",
            birthPlace: "Brookline, Massachusetts",
            deathDate: "1963-11-22",
            deathPlace: "Dallas, Texas",
            biography: "American politician who served as the 35th president of the United States. Traced his ancestry from County Wexford, Ireland, establishing solid collaborative legacy logs.",
            profilePhoto: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200&h=200",
            verificationState: VerificationState.COMMUNITY_CONFIRMED,
            createdBy: "user_active",
            createdAt: new Date().toISOString()
          };
          setPeople(prev => [...prev, jfk]);
          setSelectedPersonId("jfk_node");
        } else {
          const firstInSpace = people.find(p => p.familySpaceId === "space_kennedy");
          if (firstInSpace) setSelectedPersonId(firstInSpace.id);
        }
      }
    }

    setActiveSpace(selectedSpace);

    // Add active membership user
    const existingMembership = members.find(m => m.userId === newUserObj.id && m.familySpaceId === selectedSpace!.id);
    if (!existingMembership) {
      const newMembership: FamilyMembership = {
        id: `mem_active_${Date.now()}`,
        userId: newUserObj.id,
        familySpaceId: selectedSpace.id,
        role: FamilyRole.OWNER,
        username,
        email,
        avatar: newUserObj.avatar,
        joinedAt: new Date().toISOString()
      };
      setMembers(prev => [...prev, newMembership]);
    }

    setIsLoggedIn(true);
    showFlashAlert(`Successfully entered collaborative space: ${selectedSpace.name}`, "SUCCESS");
  };

  // Log contribution handler
  const writeLogEntry = (
    action: "CREATE" | "UPDATE" | "DELETE" | "VERIFY" | "DISPUTE",
    targetId: string,
    targetType: "PERSON" | "RELATIONSHIP" | "SPACE",
    fieldChanged?: string,
    oldValue?: string,
    newValue?: string,
    customEditorName?: string
  ) => {
    const newLog: ContributionLog = {
      id: `log_dynamic_${Date.now()}_${Math.random().toString(36).substring(4)}`,
      familySpaceId: activeSpace.id,
      editorName: customEditorName || activeUser.username,
      editorId: activeUser.id,
      targetId,
      targetType,
      action,
      fieldChanged,
      oldValue,
      newValue,
      timestamp: new Date().toISOString()
    };
    setLogs(prev => [...prev, newLog]);
  };

  // Core Mutation: Create New Relative
  const handleCreatePersonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPersonName) return;

    const newPersonId = `person_dynamic_${Date.now()}`;
    const newP: PersonNode = {
      id: newPersonId,
      familySpaceId: activeSpace.id,
      fullName: newPersonName.trim(),
      aliases: newPersonAliases.trim() || undefined,
      gender: newPersonGender,
      birthDate: newPersonBirthDate || undefined,
      birthPlace: newPersonBirthPlace.trim() || undefined,
      profilePhoto: newPersonPhoto.trim() || undefined,
      biography: newPersonBio.trim() || undefined,
      verificationState: VerificationState.UNVERIFIED,
      createdBy: activeUser.id,
      createdAt: new Date().toISOString()
    };

    setPeople(prev => [...prev, newP]);
    setSelectedPersonId(newPersonId);

    // Register Log
    writeLogEntry("CREATE", newPersonId, "PERSON");

    // Clear Form inputs
    setNewPersonName("");
    setNewPersonAliases("");
    setNewPersonBirthPlace("");
    setNewPersonPhoto("");
    setNewPersonBio("");

    showFlashAlert(`Created individual node: ${newP.fullName}`, "SUCCESS");
  };

  // Automatic Bidirectional and Inferred Relationship Logic
  const runRelationshipInference = (baseEdges: RelationshipEdge[]): RelationshipEdge[] => {
    let newList = [...baseEdges];
    let changed = true;
    let iterations = 0;
    const addedInferences: string[] = [];

    while (changed && iterations < 3) {
      changed = false;

      const hasEdge = (fromId: string, toId: string, rType: RelationshipType) => {
        return newList.some(
          e => e.familySpaceId === activeSpace.id &&
               e.fromPersonId === fromId &&
               e.toPersonId === toId &&
               e.relationshipType === rType
        );
      };

      const addInferredEdge = (fromId: string, toId: string, rType: RelationshipType, reason: string) => {
        if (fromId === toId) return;
        if (hasEdge(fromId, toId, rType)) return;

        // Prevent bidirectional double spouse additions
        if (rType === RelationshipType.SPOUSE && (hasEdge(fromId, toId, rType) || hasEdge(toId, fromId, rType))) return;

        newList.push({
          id: `edge_inferred_${Date.now()}_${Math.random().toString(36).substring(4)}`,
          familySpaceId: activeSpace.id,
          fromPersonId: fromId,
          toPersonId: toId,
          relationshipType: rType,
          confidenceScore: 90,
          disputed: false,
          createdBy: "system_inference",
          createdAt: new Date().toISOString()
        });

        addedInferences.push(reason);
        changed = true;
      };

      // Rule 1: Sibling symmetry
      // If A is Sibling of B, B is Sibling of A
      newList.forEach(e => {
        if (e.relationshipType === RelationshipType.SIBLING) {
          addInferredEdge(e.toPersonId, e.fromPersonId, RelationshipType.SIBLING, "Symmetric sibling pairing");
        }
      });

      // Rule 2: Spouse symmetry
      // If A is Spouse of B, B is Spouse of A
      newList.forEach(e => {
        if (e.relationshipType === RelationshipType.SPOUSE) {
          addInferredEdge(e.toPersonId, e.fromPersonId, RelationshipType.SPOUSE, "Matrimonial union reflection");
        }
      });

      // Rule 3: Parents to Spouse inference
      // If Child C has Father F and Mother M, then F and M are Spouses!
      const peopleIds = Array.from(new Set(newList.flatMap(e => [e.fromPersonId, e.toPersonId])));
      peopleIds.forEach(childId => {
        const fatherEdge = newList.find(
          e => e.toPersonId === childId && e.relationshipType === RelationshipType.FATHER && e.familySpaceId === activeSpace.id
        );
        const motherEdge = newList.find(
          e => e.toPersonId === childId && e.relationshipType === RelationshipType.MOTHER && e.familySpaceId === activeSpace.id
        );

        if (fatherEdge && motherEdge) {
          addInferredEdge(fatherEdge.fromPersonId, motherEdge.fromPersonId, RelationshipType.SPOUSE, "Shared parentage spouse auto-union");
          addInferredEdge(motherEdge.fromPersonId, fatherEdge.fromPersonId, RelationshipType.SPOUSE, "Shared parentage spouse auto-union");
        }
      });

      // Rule 4: Sibling parent sharing
      // If S1 and S2 are siblings (relationship SIBLING):
      //   Replicate all S1 parents for S2
      //   Replicate all S2 parents for S1
      newList.forEach(e => {
        if (e.relationshipType === RelationshipType.SIBLING && e.familySpaceId === activeSpace.id) {
          const s1 = e.fromPersonId;
          const s2 = e.toPersonId;

          const s1Parents = newList.filter(
            edge => edge.toPersonId === s1 && edge.familySpaceId === activeSpace.id &&
                    (edge.relationshipType === RelationshipType.FATHER || edge.relationshipType === RelationshipType.MOTHER)
          );
          s1Parents.forEach(pe => {
            addInferredEdge(pe.fromPersonId, s2, pe.relationshipType, "Sibling parents shared auto-fill");
          });

          const s2Parents = newList.filter(
            edge => edge.toPersonId === s2 && edge.familySpaceId === activeSpace.id &&
                    (edge.relationshipType === RelationshipType.FATHER || edge.relationshipType === RelationshipType.MOTHER)
          );
          s2Parents.forEach(pe => {
            addInferredEdge(pe.fromPersonId, s1, pe.relationshipType, "Sibling parents shared auto-fill");
          });
        }
      });

      // Rule 5: Child relationship normalization
      // If A is CHILD of B:
      // Translate B to Father/Mother of A based on B's gender, if defined!
      newList.forEach(e => {
        if (e.relationshipType === RelationshipType.CHILD && e.familySpaceId === activeSpace.id) {
          const childId = e.fromPersonId;
          const parentId = e.toPersonId;
          const parentObj = people.find(p => p.id === parentId);

          if (parentObj) {
            if (parentObj.gender === Gender.FEMALE) {
              addInferredEdge(parentId, childId, RelationshipType.MOTHER, "Child link maternal normalization");
            } else if (parentObj.gender === Gender.MALE) {
              addInferredEdge(parentId, childId, RelationshipType.FATHER, "Child link paternal normalization");
            }
          }
        }
      });

      // Rule 6: Sibling inferencing via shared parents (full or half-siblings)
      // If child A and child B share a FATHER or a MOTHER, they are SIBLINGS!
      people.forEach(childA => {
        people.forEach(childB => {
          if (childA.id === childB.id) return;
          if (childA.familySpaceId !== activeSpace.id || childB.familySpaceId !== activeSpace.id) return;

          // Find A's parents
          const aFathers = newList.filter(e => e.toPersonId === childA.id && e.relationshipType === RelationshipType.FATHER && e.familySpaceId === activeSpace.id).map(e => e.fromPersonId);
          const aMothers = newList.filter(e => e.toPersonId === childA.id && e.relationshipType === RelationshipType.MOTHER && e.familySpaceId === activeSpace.id).map(e => e.fromPersonId);

          // Find B's parents
          const bFathers = newList.filter(e => e.toPersonId === childB.id && e.relationshipType === RelationshipType.FATHER && e.familySpaceId === activeSpace.id).map(e => e.fromPersonId);
          const bMothers = newList.filter(e => e.toPersonId === childB.id && e.relationshipType === RelationshipType.MOTHER && e.familySpaceId === activeSpace.id).map(e => e.fromPersonId);

          const sharesFather = aFathers.some(f => bFathers.includes(f));
          const sharesMother = aMothers.some(m => bMothers.includes(m));

          if (sharesFather || sharesMother) {
            addInferredEdge(childA.id, childB.id, RelationshipType.SIBLING, "Siblinghood through shared parentage");
            addInferredEdge(childB.id, childA.id, RelationshipType.SIBLING, "Siblinghood through shared parentage");
          }
        });
      });

      // Rule 7: Step-parent and Step-child automatic inference
      people.forEach(child => {
        if (child.familySpaceId !== activeSpace.id) return;
        const fatherEdges = newList.filter(e => e.toPersonId === child.id && e.relationshipType === RelationshipType.FATHER && e.familySpaceId === activeSpace.id);
        const motherEdges = newList.filter(e => e.toPersonId === child.id && e.relationshipType === RelationshipType.MOTHER && e.familySpaceId === activeSpace.id);

        fatherEdges.forEach(fe => {
          const fatherId = fe.fromPersonId;
          const fatherSpouses = newList.filter(e => e.familySpaceId === activeSpace.id && e.relationshipType === RelationshipType.SPOUSE && (e.fromPersonId === fatherId || e.toPersonId === fatherId));
          fatherSpouses.forEach(fse => {
            const spouseId = fse.fromPersonId === fatherId ? fse.toPersonId : fse.fromPersonId;
            const isBirthMother = motherEdges.some(me => me.fromPersonId === spouseId);
            if (!isBirthMother) {
              addInferredEdge(spouseId, child.id, RelationshipType.STEP_MOTHER, "Step-mother inference");
              addInferredEdge(child.id, spouseId, RelationshipType.STEP_CHILD, "Step-child inference");
            }
          });
        });

        motherEdges.forEach(me => {
          const motherId = me.fromPersonId;
          const motherSpouses = newList.filter(e => e.familySpaceId === activeSpace.id && e.relationshipType === RelationshipType.SPOUSE && (e.fromPersonId === motherId || e.toPersonId === motherId));
          motherSpouses.forEach(mse => {
            const spouseId = mse.fromPersonId === motherId ? mse.toPersonId : mse.fromPersonId;
            const isBirthFather = fatherEdges.some(fe => fe.fromPersonId === spouseId);
            if (!isBirthFather) {
              addInferredEdge(spouseId, child.id, RelationshipType.STEP_FATHER, "Step-father inference");
              addInferredEdge(child.id, spouseId, RelationshipType.STEP_CHILD, "Step-child inference");
            }
          });
        });
      });

      // Rule 8: In-law automatic inference
      people.forEach(person => {
        if (person.familySpaceId !== activeSpace.id) return;
        const spouseEdges = newList.filter(e => e.familySpaceId === activeSpace.id && e.relationshipType === RelationshipType.SPOUSE && (e.fromPersonId === person.id || e.toPersonId === person.id));
        
        spouseEdges.forEach(se => {
          const spouseId = se.fromPersonId === person.id ? se.toPersonId : se.fromPersonId;
          
          const spouseFathers = newList.filter(e => e.toPersonId === spouseId && e.relationshipType === RelationshipType.FATHER && e.familySpaceId === activeSpace.id).map(e => e.fromPersonId);
          const spouseMothers = newList.filter(e => e.toPersonId === spouseId && e.relationshipType === RelationshipType.MOTHER && e.familySpaceId === activeSpace.id).map(e => e.fromPersonId);
          
          spouseFathers.forEach(fid => {
            addInferredEdge(fid, person.id, RelationshipType.FATHER_IN_LAW, "Father-in-law alignment");
          });
          spouseMothers.forEach(mid => {
            addInferredEdge(mid, person.id, RelationshipType.MOTHER_IN_LAW, "Mother-in-law alignment");
          });

          const spouseSiblings = newList.filter(e => e.familySpaceId === activeSpace.id && e.relationshipType === RelationshipType.SIBLING && (e.fromPersonId === spouseId || e.toPersonId === spouseId)).map(e => e.fromPersonId === spouseId ? e.toPersonId : e.fromPersonId);
          spouseSiblings.forEach(sid => {
            addInferredEdge(sid, person.id, RelationshipType.SIBLING_IN_LAW, "Sibling-in-law pairing");
            addInferredEdge(person.id, sid, RelationshipType.SIBLING_IN_LAW, "Sibling-in-law pairing");
          });
        });

        const siblingEdges = newList.filter(e => e.familySpaceId === activeSpace.id && e.relationshipType === RelationshipType.SIBLING && (e.fromPersonId === person.id || e.toPersonId === person.id));
        siblingEdges.forEach(sibE => {
          const siblingId = sibE.fromPersonId === person.id ? sibE.toPersonId : sibE.fromPersonId;
          const siblingSpouseEdges = newList.filter(e => e.familySpaceId === activeSpace.id && e.relationshipType === RelationshipType.SPOUSE && (e.fromPersonId === siblingId || e.toPersonId === siblingId));
          siblingSpouseEdges.forEach(sse => {
            const siblingSpouseId = sse.fromPersonId === siblingId ? sse.toPersonId : sse.fromPersonId;
            addInferredEdge(siblingSpouseId, person.id, RelationshipType.SIBLING_IN_LAW, "Sibling-in-law alignment");
            addInferredEdge(person.id, siblingSpouseId, RelationshipType.SIBLING_IN_LAW, "Sibling-in-law alignment");
          });
        });
      });

      iterations++;
    }

    if (addedInferences.length > 0) {
      setTimeout(() => {
        showFlashAlert(`Auto-aligned family structure! Inflected: ${Array.from(new Set(addedInferences)).join(", ")}`, "SUCCESS");
      }, 800);
    }

    return newList;
  };

  // Run automated inference when space or people roster changes
  useEffect(() => {
    const inferred = runRelationshipInference(edges);
    const hasDiff = inferred.length !== edges.length;
    if (hasDiff) {
      setEdges(inferred);
    }
  }, [activeSpace.id, people]);

  // Add Relationship Edge
  const handleAddRelationshipEdge = (edgeData: Omit<RelationshipEdge, "id" | "createdAt" | "createdBy">) => {
    // Check if edge already exists
    const match = edges.find(
      e => e.familySpaceId === edgeData.familySpaceId && 
           e.fromPersonId === edgeData.fromPersonId && 
           e.toPersonId === edgeData.toPersonId && 
           e.relationshipType === edgeData.relationshipType
    );
    if (match) {
      showFlashAlert("This exact relationship edge connector already exists.", "ALERT");
      return;
    }

    const newEdge: RelationshipEdge = {
      ...edgeData,
      id: `edge_dynamic_${Date.now()}`,
      createdBy: activeUser.id,
      createdAt: new Date().toISOString()
    };

    const updatedEdges = [...edges, newEdge];
    const inferredResult = runRelationshipInference(updatedEdges);

    setEdges(inferredResult);
    
    // Register Log
    writeLogEntry("CREATE", newEdge.id, "RELATIONSHIP");

    showFlashAlert(`Relationship Link formed successfully.`, "SUCCESS");
  };

  // Decouple/Delete Relationship Edge
  const handleDeleteRelationshipEdge = (edgeId: string) => {
    setEdges(prev => prev.filter(e => e.id !== edgeId));
    writeLogEntry("DELETE", edgeId, "RELATIONSHIP");
    showFlashAlert("Relationship connection removed from workspace.", "INFO");
  };

  // Collaborative Core MVP: Claiming relationship linkage trigger
  const handleClaimRelationshipLink = (personId: string) => {
    // Simulates placing a verification request or linking current profile as descendant
    const claimSubject = people.find(p => p.id === personId);
    if (!claimSubject) return;

    // Simulate link: turn verification to FAMILY_CONFIRMED
    const oldVal = claimSubject.verificationState;
    setPeople(prev => prev.map(p => p.id === personId ? { ...p, verificationState: VerificationState.FAMILY_CONFIRMED } : p));
    
    writeLogEntry("VERIFY", personId, "PERSON", "verificationState", oldVal, VerificationState.FAMILY_CONFIRMED);
    showFlashAlert(`Consensus achieved. Your lineage claim to ${claimSubject.fullName} is verified!`, "SUCCESS");
  };

  // Toggle Collapse on Constellation Nodes
  const handleToggleCollapseNode = (personId: string) => {
    setCollapsedNodes(prev => 
      prev.includes(personId) ? prev.filter(id => id !== personId) : [...prev, personId]
    );
  };

  // Quick Inline change of node verification state
  const handleToggleNodeVerification = (personId: string) => {
    const subject = people.find(p => p.id === personId);
    if (!subject) return;

    const states = [
      VerificationState.UNVERIFIED,
      VerificationState.FAMILY_CONFIRMED,
      VerificationState.COMMUNITY_CONFIRMED,
      VerificationState.DISPUTED
    ];
    const currentIndex = states.indexOf(subject.verificationState);
    const nextState = states[(currentIndex + 1) % states.length];

    setPeople(prev => prev.map(p => p.id === personId ? { ...p, verificationState: nextState } : p));
    writeLogEntry("VERIFY", personId, "PERSON", "verificationState", subject.verificationState, nextState);
    showFlashAlert(`Updated verified claim status of ${subject.fullName} to ${nextState.replace(/_/g, " ")}`, "INFO");
  };

  // Reversible audit logs Rollback simulation
  const handleRollbackLogRecord = (log: ContributionLog) => {
    if (!log.fieldChanged || !log.oldValue) return;

    if (log.targetType === "PERSON") {
      setPeople(prev => prev.map(p => {
        if (p.id === log.targetId) {
          // Revert the exact field
          return { ...p, [log.fieldChanged!]: log.oldValue };
        }
        return p;
      }));
    } else if (log.targetType === "RELATIONSHIP") {
      setEdges(prev => prev.map(e => {
        if (e.id === log.targetId) {
          return { ...e, [log.fieldChanged!]: log.oldValue };
        }
        return e;
      }));
    }

    // Write a rollback indicator log
    writeLogEntry("UPDATE", log.targetId, log.targetType, log.fieldChanged, log.newValue, log.oldValue, "System Rollback");
    showFlashAlert(`Rollback successful! Restored legacy state to: "${log.oldValue}"`, "SUCCESS");
  };

  // Invite dynamic family members simulation
  const handleInviteCollaborator = (memberData: Omit<FamilyMembership, "id" | "joinedAt" | "familySpaceId">) => {
    const newM: FamilyMembership = {
      ...memberData,
      familySpaceId: activeSpace.id,
      id: `mem_invited_${Date.now()}`,
      joinedAt: new Date().toISOString()
    };
    setMembers(prev => [...prev, newM]);
    showFlashAlert(`Sent secure workspace credential invite to ${newM.username}`, "SUCCESS");
  };

  // Add individual life timelines
  const handleAddLifeEvent = (eventData: Omit<LifeEvent, "id">) => {
    const newEv: LifeEvent = {
      ...eventData,
      id: `le_dyn_${Date.now()}`
    };
    setLifeEvents(prev => [...prev, newEv]);
    writeLogEntry("CREATE", newEv.id, "PERSON", "timeline_event", undefined, newEv.title);
    showFlashAlert(`Logged timeline milestone event: "${newEv.title}"`, "SUCCESS");
  };

  // Upload/Catalog memories photograph/stories
  const handleAddMemory = (memoryData: Omit<Memory, "id" | "createdAt" | "createdBy">) => {
    const newMem: Memory = {
      ...memoryData,
      id: `mem_dyn_${Date.now()}`,
      createdAt: new Date().toISOString(),
      createdBy: activeUser.id
    };
    setMemories(prev => [...prev, newMem]);
    writeLogEntry("CREATE", newMem.id, "PERSON", "memory_attachment", undefined, newMem.title);
    showFlashAlert(`Archived memory record: "${newMem.title}"`, "SUCCESS");
  };

  // Update direct biography records
  const handleUpdateBiography = (personId: string, updatedBio: string) => {
    const subject = people.find(p => p.id === personId);
    if (!subject) return;

    const oldBio = subject.biography;
    setPeople(prev => prev.map(p => p.id === personId ? { ...p, biography: updatedBio } : p));
    writeLogEntry("UPDATE", personId, "PERSON", "biography", oldBio, updatedBio);
    showFlashAlert(`Biography narrative updated.`, "SUCCESS");
  };

  // Trigger Action for creating relationship link from Constellation Plus button
  const handleAddRelativeClick = (personId: string) => {
    setPreselectedFromPersonId(personId);
    setRelationBuilderOpen(true);
  };

  // Run complex random colleague collaborative live edits simulator
  const runRandomCollabEvent = () => {
    const names = ["Dr. Eleanor Vance", "Cousin Margaret", "Aunt Gertrude", "Historian James"];
    const randomName = names[Math.floor(Math.random() * names.length)];
    
    // Choose random action
    const actionIndex = Math.floor(Math.random() * 4);

    if (actionIndex === 0) {
      // 1. Teammate creates a random relative
      const listCandidates = ["Mary Tudor", "Arthur Brandon", "Anne of Cleves", "Richard Woodville", "Katherine Howard"];
      const rName = listCandidates[Math.floor(Math.random() * listCandidates.length)];
      
      const newPId = `person_sim_${Date.now()}`;
      const newP: PersonNode = {
        id: newPId,
        familySpaceId: activeSpace.id,
        fullName: rName,
        gender: Math.random() > 0.5 ? Gender.FEMALE : Gender.MALE,
        biography: "Discovered and collaboratively introduced by research teams exploring legacy logs.",
        verificationState: VerificationState.UNVERIFIED,
        createdBy: "user_sim",
        createdAt: new Date().toISOString()
      };
      setPeople(prev => [...prev, newP]);
      writeLogEntry("CREATE", newPId, "PERSON", undefined, undefined, undefined, randomName);
      showFlashAlert(`${randomName} created individual node: ${rName}`, "INFO");

    } else if (actionIndex === 1) {
      // 2. Teammate verifies a node
      const unverifiedOnes = people.filter(p => p.verificationState === VerificationState.UNVERIFIED && p.familySpaceId === activeSpace.id);
      if (unverifiedOnes.length > 0) {
        const target = unverifiedOnes[Math.floor(Math.random() * unverifiedOnes.length)];
        setPeople(prev => prev.map(p => p.id === target.id ? { ...p, verificationState: VerificationState.FAMILY_CONFIRMED } : p));
        writeLogEntry("VERIFY", target.id, "PERSON", "verificationState", VerificationState.UNVERIFIED, VerificationState.FAMILY_CONFIRMED, randomName);
        showFlashAlert(`${randomName} verified claims for ${target.fullName}`, "SUCCESS");
      }
    } else if (actionIndex === 2) {
      // 3. Teammate adds a memory photo
      const targets = people.filter(p => p.familySpaceId === activeSpace.id);
      if (targets.length > 0) {
        const target = targets[Math.floor(Math.random() * targets.length)];
        const newMem: Memory = {
          id: `mem_sim_${Date.now()}`,
          personId: target.id,
          title: "Archival Court Painting Fragment",
          description: "Simulation: An illustrative manuscript crop matches historical catalog reference timelines.",
          imageUrl: "https://images.unsplash.com/photo-1543857778-c4a1a3e0b2eb?auto=format&fit=crop&q=80&w=400&h=300",
          type: "PHOTO",
          createdBy: "user_sim",
          createdAt: new Date().toISOString()
        };
        setMemories(prev => [...prev, newMem]);
        writeLogEntry("CREATE", newMem.id, "PERSON", "memory_attachment", undefined, newMem.title, randomName);
        showFlashAlert(`${randomName} attached memory fragment to ${target.fullName}`, "INFO");
      }
    } else {
      // 4. Teammate triggers disputed state on a node to simulate conflicts!
      const activePeople = people.filter(p => p.familySpaceId === activeSpace.id && p.verificationState !== VerificationState.DISPUTED);
      if (activePeople.length > 0) {
        const target = activePeople[Math.floor(Math.random() * activePeople.length)];
        const originalState = target.verificationState;
        setPeople(prev => prev.map(p => p.id === target.id ? { ...p, verificationState: VerificationState.DISPUTED } : p));
        writeLogEntry("DISPUTE", target.id, "PERSON", "verificationState", originalState, VerificationState.DISPUTED, randomName);
        showFlashAlert(`${randomName} raised DISPUTE on ${target.fullName} claims!`, "ALERT");
      }
    }
  };

  // Get selected individual details
  const selectedPerson = people.find(p => p.id === selectedPersonId);

  // Compute relations mapped checklist
  const getPersonRelations = (pId: string) => {
    const parentEdges = edges.filter(e => e.toPersonId === pId && e.familySpaceId === activeSpace.id);
    const spouseEdges = edges.filter(
      e => (e.fromPersonId === pId || e.toPersonId === pId) && 
           e.relationshipType === RelationshipType.SPOUSE && 
           e.familySpaceId === activeSpace.id
    );
    const childEdges = edges.filter(
      e => e.fromPersonId === pId && 
           (e.relationshipType === RelationshipType.FATHER || e.relationshipType === RelationshipType.MOTHER) && 
           e.familySpaceId === activeSpace.id
    );

    const siblings = people.filter(p => edges.some(e => e.familySpaceId === activeSpace.id && e.relationshipType === RelationshipType.SIBLING && ((e.fromPersonId === pId && e.toPersonId === p.id) || (e.fromPersonId === p.id && e.toPersonId === pId))));
    const stepFathers = people.filter(p => edges.some(e => e.familySpaceId === activeSpace.id && e.relationshipType === RelationshipType.STEP_FATHER && e.fromPersonId === p.id && e.toPersonId === pId));
    const stepMothers = people.filter(p => edges.some(e => e.familySpaceId === activeSpace.id && e.relationshipType === RelationshipType.STEP_MOTHER && e.fromPersonId === p.id && e.toPersonId === pId));
    const stepChildren = people.filter(p => edges.some(e => e.familySpaceId === activeSpace.id && e.relationshipType === RelationshipType.STEP_CHILD && e.fromPersonId === pId && e.toPersonId === p.id));
    
    const inLawList: { person: PersonNode; relationLabel: string }[] = [];
    people.forEach(p => {
      edges.forEach(e => {
        if (e.familySpaceId !== activeSpace.id) return;
        
        if (e.relationshipType === RelationshipType.FATHER_IN_LAW && e.fromPersonId === p.id && e.toPersonId === pId) {
          if (!inLawList.some(item => item.person.id === p.id)) {
            inLawList.push({ person: p, relationLabel: "Father-in-law" });
          }
        }
        if (e.relationshipType === RelationshipType.MOTHER_IN_LAW && e.fromPersonId === p.id && e.toPersonId === pId) {
          if (!inLawList.some(item => item.person.id === p.id)) {
            inLawList.push({ person: p, relationLabel: "Mother-in-law" });
          }
        }
        
        if (e.relationshipType === RelationshipType.SIBLING_IN_LAW && ((e.fromPersonId === pId && e.toPersonId === p.id) || (e.fromPersonId === p.id && e.toPersonId === pId))) {
          if (!inLawList.some(item => item.person.id === p.id)) {
            const label = p.gender === Gender.FEMALE ? "Sister-in-law" : "Brother-in-law";
            inLawList.push({ person: p, relationLabel: label });
          }
        }
      });
    });

    return {
      fathers: people.filter(p => parentEdges.some(e => e.fromPersonId === p.id && e.relationshipType === RelationshipType.FATHER)),
      mothers: people.filter(p => parentEdges.some(e => e.fromPersonId === p.id && e.relationshipType === RelationshipType.MOTHER)),
      spouses: people.filter(p => spouseEdges.some(e => (e.fromPersonId === p.id || e.toPersonId === p.id) && p.id !== pId)),
      children: people.filter(p => childEdges.some(e => e.toPersonId === p.id)),
      siblings,
      stepFathers,
      stepMothers,
      stepChildren,
      inLaws: inLawList
    };
  };

  return (
    <div id="app-root" className="min-h-screen bg-[#070b13] text-gray-100 font-sans flex flex-col select-none relative overflow-hidden">
      
      {/* Floating alert banner in cockpit view */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -40, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -20, x: "-50%" }}
            className={`fixed top-6 left-1/2 z-50 px-5 py-3 rounded-full border shadow-2xl flex items-center gap-2 text-xs font-mono font-bold tracking-wide transition-all ${
              notification.type === "SUCCESS" ? "bg-emerald-950/90 border-emerald-500/30 text-emerald-300" :
              notification.type === "ALERT" ? "bg-rose-950/90 border-rose-500/30 text-rose-300 animate-pulse" :
              "bg-indigo-950/90 border-indigo-500/30 text-indigo-300"
            }`}
          >
            {notification.type === "SUCCESS" ? <CheckCircle className="w-4.5 h-4.5 text-emerald-400 shrink-0" /> : 
             notification.type === "ALERT" ? <AlertCircle className="w-4.5 h-4.5 text-rose-400 shrink-0" /> : 
             <Info className="w-4.5 h-4.5 text-blue-400 shrink-0" />}
            <span>{notification.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {!isLoggedIn ? (
          <OnboardingForm onLogin={handleOnboardingLogin} />
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex flex-col h-screen"
          >
            {/* Global Header */}
            <header className="px-5 py-2.5 bg-[#090d18] border-b border-blue-950/60 flex items-center justify-between shrink-0">
              
              <div className="flex items-center gap-6">
                {/* Branding */}
                <div 
                  className="flex items-center gap-2 cursor-pointer"
                  onClick={() => setIsLoggedIn(false)}
                >
                  <div className="p-2 bg-gradient-to-br from-indigo-900 to-blue-950 rounded-xl border border-indigo-500/20 shadow-lg">
                    <Network className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <h1 className="text-sm font-semibold text-white tracking-widest uppercase font-sans">LINEAGE</h1>
                    <span className="text-[9px] font-mono text-gray-500 block uppercase tracking-wider">Relationship Intelligence</span>
                  </div>
                </div>

                {/* Workspace Switcher */}
                <div id="space-switcher" className="relative">
                  <button
                    onClick={() => setSpaceDropdownOpen(!spaceDropdownOpen)}
                    className="px-3 py-1.5 bg-[#0b0f1d] border border-blue-900/30 rounded-xl text-xs font-mono text-gray-300 hover:text-white flex items-center gap-1.5 transition-all outline-none cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-amber-500" />
                    <span className="font-bold">{activeSpace.name}</span>
                    <ChevronDown className="w-3 h-3 text-gray-500" />
                  </button>

                  {spaceDropdownOpen && (
                    <div className="absolute top-10 left-0 w-64 bg-[#0e1423] border border-blue-950/60 rounded-xl shadow-2xl z-50 p-1.5 space-y-1">
                      <span className="text-[9px] font-mono uppercase tracking-wider text-gray-500 px-2 py-1 block border-b border-blue-950/40">Switch Heritage Space</span>
                      {spaces.map(s => (
                        <button
                          key={s.id}
                          onClick={() => {
                            setActiveSpace(s);
                            const spaceNodes = people.filter(p => p.familySpaceId === s.id);
                            if (spaceNodes.length > 0) {
                              setSelectedPersonId(spaceNodes[0].id);
                            } else {
                              setSelectedPersonId(null);
                            }
                            setSpaceDropdownOpen(false);
                            showFlashAlert(`Switched Workspace to: ${s.name}`, "INFO");
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium font-mono flex flex-col transition-all cursor-pointer ${activeSpace.id === s.id ? "bg-blue-950/60 text-blue-400 border border-blue-900/20" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
                        >
                          <span>{s.name}</span>
                          <span className="text-[8px] text-gray-500 font-sans truncate">{s.description}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* User Identity widget */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2.5 bg-[#0d1324] border border-blue-900/10 px-3 py-1.5 rounded-2xl">
                  <img src={activeUser.avatar} referrerPolicy="no-referrer" alt={activeUser.username} className="w-6.5 h-6.5 rounded-full object-cover border border-blue-500/20" />
                  <div className="text-left font-mono">
                    <span className="text-xs font-bold text-white block leading-tight">@{activeUser.username.split(" ")[0]}</span>
                    <span className="text-[8.5px] text-indigo-400 uppercase tracking-widest font-semibold block">Space Architect</span>
                  </div>
                </div>

                {/* Return Gate button */}
                <button
                  onClick={() => setIsLoggedIn(false)}
                  className="p-2 bg-[#0c101c] border border-blue-950/40 text-gray-500 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
                  title="Sign out of space and return to entry portal"
                >
                  <LogOut className="w-4.5 h-4.5" />
                </button>
              </div>
            </header>

            {/* Main Interactive Workspace cockpit with full scrollability */}
            <div className="h-[calc(100vh-56px)] w-full flex flex-col overflow-y-auto overflow-x-hidden scrollbar-thin bg-[#070b13]">
              
              {/* TOP AREA: 75vh height containing Constellation Tree (holding 2/3 width) and Person detail panel sidebar (holding 1/3 width) */}
              <div className="h-[75vh] min-h-[520px] w-full flex flex-col md:flex-row gap-4 p-4 relative bg-[#070b13] border-b border-blue-950/60 shrink-0 select-none overflow-hidden">
                
                {/* Constellation Tree taking exactly 2/3 width */}
                <div className="w-full md:w-[66.6%] h-full rounded-2xl border border-blue-950/60 overflow-hidden bg-[#090d18]/40 shadow-[0_0_50px_rgba(0,0,0,0.6)] relative shrink-0">
                  <ConstellationTree
                    people={people.filter(p => p.familySpaceId === activeSpace.id)}
                    edges={edges.filter(e => e.familySpaceId === activeSpace.id)}
                    onSelectPerson={(id) => setSelectedPersonId(id)}
                    selectedPersonId={selectedPersonId}
                    onAddRelativeClick={handleAddRelativeClick}
                    onToggleVerification={handleToggleNodeVerification}
                    collapsedNodes={collapsedNodes}
                    onToggleCollapse={handleToggleCollapseNode}
                  />
                </div>

                {/* Person Profile Sidebar taking exactly 1/3 width */}
                <div className="flex-1 h-full min-w-0 md:w-[33.3%]">
                  <AnimatePresence mode="wait">
                    {selectedPerson ? (
                      <motion.div
                        key={selectedPerson.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="h-full"
                      >
                        <PersonDetailPanel
                          person={selectedPerson}
                          relations={getPersonRelations(selectedPerson.id)}
                          lifeEvents={lifeEvents.filter(ev => ev.personId === selectedPerson.id)}
                          memories={memories.filter(mem => mem.personId === selectedPerson.id)}
                          onAddLifeEvent={handleAddLifeEvent}
                          onAddMemory={handleAddMemory}
                          onUpdateBiography={handleUpdateBiography}
                          onClaimRelationship={handleClaimRelationshipLink}
                          onClose={() => setSelectedPersonId(null)}
                          activeUserId={activeUser.id}
                        />
                      </motion.div>
                    ) : (
                      <div className="h-full border border-blue-950/40 rounded-2xl p-6 flex flex-col justify-center items-center text-center bg-[#090d18]/40 select-none">
                        <Compass className="w-10 h-10 text-gray-650 rotate-45 mb-4 opacity-35 animate-pulse" />
                        <h5 className="text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">No Subject Selected</h5>
                        <p className="text-xs text-gray-500 max-w-[240px] leading-relaxed">
                          Click standard nodes in the family tree constellation map to explore biographies, life timelines, and claim verified relationship links.
                        </p>
                      </div>
                    )}
                  </AnimatePresence>
                </div>

              </div>

              {/* BOTTOM AREA: Linear Workspace sitting beautifully below the constellation */}
              <div className="w-full bg-[#080d19] border-t border-indigo-950/35 p-6 flex flex-col lg:flex-row gap-6 shrink-0 min-h-[440px] pb-12">
                
                {/* Left Side: Operations (SpaceAdmin) */}
                <div className="flex-1 min-w-[320px] bg-[#0c1223] border border-blue-950/40 rounded-2xl shadow-xl overflow-hidden">
                  <SpaceAdmin
                    logs={logs.filter(log => log.familySpaceId === activeSpace.id)}
                    members={members.filter(m => m.familySpaceId === activeSpace.id)}
                    onInviteMember={handleInviteCollaborator}
                    onRollbackLog={handleRollbackLogRecord}
                    onRunCollabSimulation={() => setIsSimulatingCollab(!isSimulatingCollab)}
                    isSimulating={isSimulatingCollab}
                    onToggleMute={() => setIsAudioMuted(!isAudioMuted)}
                    isMuted={isAudioMuted}
                  />
                </div>

                {/* Right Side: Ultimate Kinsman Creator Cockpit */}
                <div className="flex-1 lg:max-w-[55%] min-w-[320px] relative overflow-hidden bg-gradient-to-tr from-[#090e1a] to-[#0d1627] border border-indigo-950/80 rounded-2xl p-6 shadow-2xl flex flex-col">
                  {/* Neon top highlight accent */}
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />
                  
                  {/* Header */}
                  <div className="flex items-center justify-between border-b border-blue-950/50 pb-3 mb-4 shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-blue-500/10 rounded-lg border border-blue-500/20">
                        <Plus className="w-4 h-4 text-blue-400" />
                      </div>
                      <div>
                        <h5 className="text-xs font-bold uppercase text-white tracking-widest">Kinsman Node Creator</h5>
                        <p className="text-[10px] text-gray-400">Collaboratively map and add lineage actors to the dynasty</p>
                      </div>
                    </div>
                    <Sparkles className="w-4 h-4 text-indigo-400/60" />
                  </div>

                  <form onSubmit={handleCreatePersonSubmit} className="flex-1 flex flex-col justify-between text-xs space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Left side inputs */}
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[10px] uppercase font-mono tracking-wider text-gray-400 mb-1">Full Identity Name <span className="text-blue-400 font-bold">*</span></label>
                          <input
                            type="text"
                            required
                            className="w-full px-3 py-2 bg-[#05080f] border border-blue-900/40 rounded-xl text-gray-200 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 placeholder-gray-600 transition-all font-sans"
                            placeholder="e.g. Mary I Tudor"
                            value={newPersonName}
                            onChange={(e) => setNewPersonName(e.target.value)}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-[10px] uppercase font-mono tracking-wider text-gray-400 mb-1">Gender Node</label>
                            <select
                              className="w-full px-2 py-2 bg-[#05080f] border border-blue-900/40 rounded-xl text-gray-200 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all cursor-pointer font-sans"
                              value={newPersonGender}
                              onChange={(e) => setNewPersonGender(e.target.value as Gender)}
                            >
                              <option value={Gender.MALE}>Male (♂)</option>
                              <option value={Gender.FEMALE}>Female (♀)</option>
                              <option value={Gender.OTHER}>Other</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] uppercase font-mono tracking-wider text-gray-400 mb-1">Birth Date</label>
                            <input
                              type="text"
                              className="w-full px-2 py-2 bg-[#05080f] border border-blue-900/40 rounded-xl text-gray-200 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all font-mono"
                              placeholder="e.g. 1516-02-18"
                              value={newPersonBirthDate}
                              onChange={(e) => setNewPersonBirthDate(e.target.value)}
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] uppercase font-mono tracking-wider text-gray-400 mb-1">Birth Place (Optional)</label>
                          <input
                            type="text"
                            className="w-full px-3 py-2 bg-[#05080f] border border-blue-900/40 rounded-xl text-gray-200 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all font-sans"
                            placeholder="e.g. Palace of Placentia, Greenwich"
                            value={newPersonBirthPlace}
                            onChange={(e) => setNewPersonBirthPlace(e.target.value)}
                          />
                        </div>
                      </div>

                      {/* Right side inputs */}
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[10px] uppercase font-mono tracking-wider text-gray-400 mb-1">Core Portrait URL (Optional)</label>
                          <input
                            type="text"
                            className="w-full px-3 py-2 bg-[#05080f] border border-blue-900/40 rounded-xl text-gray-200 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all font-mono"
                            placeholder="e.g. https://images.unsplash..."
                            value={newPersonPhoto}
                            onChange={(e) => setNewPersonPhoto(e.target.value)}
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] uppercase font-mono tracking-wider text-gray-400 mb-1">Summary Biography (Optional)</label>
                          <textarea
                            className="w-full px-3 py-2 bg-[#05080f] border border-blue-900/40 rounded-xl text-gray-200 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all font-sans"
                            placeholder="Write historical metadata, royal titles or political archival notes..."
                            rows={3}
                            value={newPersonBio}
                            onChange={(e) => setNewPersonBio(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-gradient-to-r from-blue-700 via-indigo-600 to-blue-700 hover:from-blue-600 hover:to-indigo-500 text-white font-semibold rounded-xl text-xs tracking-wider uppercase cursor-pointer flex items-center justify-center gap-1.5 transition-all hover:shadow-[0_0_18px_rgba(99,102,241,0.45)] border border-indigo-400/20 shrink-0 mt-2"
                    >
                      <Sprout className="w-4 h-4 text-blue-300 animate-pulse" />
                      Manifest Identity Node
                    </button>
                  </form>
                </div>

              </div>

            </div>

            {/* RELATIONSHIP BUILDER EDGE MODAL OVERLAY */}
            <AnimatePresence>
              {relationBuilderOpen && (
                <RelationshipBuilder
                  people={people.filter(p => p.familySpaceId === activeSpace.id)}
                  edges={edges.filter(e => e.familySpaceId === activeSpace.id)}
                  onAddEdge={handleAddRelationshipEdge}
                  onDeleteEdge={handleDeleteRelationshipEdge}
                  onClose={() => {
                    setRelationBuilderOpen(false);
                    setPreselectedFromPersonId(null);
                  }}
                  preselectedPersonId={preselectedFromPersonId}
                  activeSpaceId={activeSpace.id}
                />
              )}
            </AnimatePresence>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
