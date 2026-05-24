/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, MouseEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ZoomIn, ZoomOut, Maximize2, Plus, Heart, Award, HelpCircle, 
  AlertTriangle, UserCheck, Eye, EyeOff, Rotate3d, Compass, MapPin,
  Search, Info, Sparkles, X, ChevronDown, ChevronUp, User, Play, Pause, Globe
} from "lucide-react";
import { PersonNode, RelationshipEdge, Gender, VerificationState, RelationshipType } from "../types";

interface ConstellationTreeProps {
  people: PersonNode[];
  edges: RelationshipEdge[];
  onSelectPerson: (personId: string) => void;
  selectedPersonId: string | null;
  onAddRelativeClick: (personId: string, preselectedType?: RelationshipType) => void;
  onToggleVerification: (personId: string) => void;
  collapsedNodes: string[];
  onToggleCollapse: (personId: string) => void;
}

// Generate static list of starry particles for immersive celestial background once
const COSMIC_STARS = Array.from({ length: 120 }, (_, i) => ({
  id: `star_${i}`,
  x: Math.random() * 2000 - 1000, 
  y: Math.random() * 2000 - 1000,
  z: Math.random() * 1000 - 500,
  size: Math.random() * 2.5 + 0.6,
  glow: Math.random() > 0.4,
  twinkleDelay: `${Math.random() * 5}s`,
  twinkleDuration: `${Math.random() * 4 + 3}s`,
}));

// Additional background constellation dust nodes for rich depth
const CELESTIAL_NEBULAE = [
  { cx: -150, cy: -200, r: 400, color: "rgba(99, 102, 241, 0.12)" }, // Indigo glow
  { cx: 300, cy: 150, r: 350, color: "rgba(59, 130, 246, 0.10)" },  // Blue glow
  { cx: -250, cy: 200, r: 300, color: "rgba(236, 72, 153, 0.08)" },  // Rose glow
  { cx: 400, cy: -300, r: 350, color: "rgba(245, 158, 11, 0.05)" },  // Amber glow
];

export default function ConstellationTree({
  people,
  edges,
  onSelectPerson,
  selectedPersonId,
  onAddRelativeClick,
  onToggleVerification,
  collapsedNodes,
  onToggleCollapse
}: ConstellationTreeProps) {
  
  // Transform State for Pan and Zoom
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 0.8 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  // 3D Orbital States
  const [viewMode3D, setViewMode3D] = useState(true); // default to glorious 3D mode!
  const [rotation, setRotation] = useState({ x: -18, y: -25 });
  const [interactionMode, setInteractionMode] = useState<"orbit" | "pan">("orbit");
  const [autoOrbitEnabled, setAutoOrbitEnabled] = useState(true);
  
  const [dragRotationStart, setDragRotationStart] = useState({ x: -18, y: -25 });
  const [dragTransformStart, setDragTransformStart] = useState({ x: 0, y: 0 });
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [legendOpen, setLegendOpen] = useState(true);
  
  // Interactive Search Focus panel
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  
  const svgRef = useRef<SVGSVGElement>(null);

  // Automatically rotate camera slowly if Auto-Orbit is enabled
  useEffect(() => {
    if (!viewMode3D || !autoOrbitEnabled || isDragging) return;
    let animId: number;
    let lastTime = performance.now();
    
    const frame = (time: number) => {
      const dt = time - lastTime;
      lastTime = time;
      setRotation(prev => ({
        ...prev,
        y: (prev.y + dt * 0.012) % 360 // Slow, majestic orbit
      }));
      animId = requestAnimationFrame(frame);
    };
    
    animId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animId);
  }, [viewMode3D, autoOrbitEnabled, isDragging]);

  // Dynamic Generation Levels Calculation Engine (Universal helper)
  const getGenerationLevels = (): Record<string, number> => {
    const levels: Record<string, number> = {};
    if (people.length === 0) return levels;

    const parentsMap: Record<string, string[]> = {};
    const spouseMap: Record<string, string[]> = {};
    people.forEach(p => {
      parentsMap[p.id] = [];
      spouseMap[p.id] = [];
    });

    edges.forEach(e => {
      const from = e.fromPersonId;
      const to = e.toPersonId;
      if (!parentsMap[from] || !parentsMap[to]) return;
      if (e.relationshipType === RelationshipType.FATHER || e.relationshipType === RelationshipType.MOTHER) {
        parentsMap[to].push(from);
      } else if (e.relationshipType === RelationshipType.CHILD) {
        parentsMap[from].push(to);
      } else if (e.relationshipType === RelationshipType.SPOUSE) {
        spouseMap[from].push(to);
        spouseMap[to].push(from);
      }
    });

    const roots = people.filter(p => parentsMap[p.id].length === 0);
    roots.forEach(r => { levels[r.id] = 0; });
    if (roots.length === 0 && people.length > 0) {
      levels[people[0].id] = 0;
    }

    // Iteratively align generations downwards
    for (let iter = 0; iter < 15; iter++) {
      people.forEach(p => {
        parentsMap[p.id].forEach(parentId => {
          const parentL = levels[parentId];
          if (parentL !== undefined) {
             levels[p.id] = Math.max(levels[p.id] ?? 0, parentL + 1);
          }
        });
        spouseMap[p.id].forEach(spouseId => {
          const currentA = levels[p.id];
          const currentB = levels[spouseId];
          if (currentA !== undefined && currentB === undefined) levels[spouseId] = currentA;
          else if (currentB !== undefined && currentA === undefined) levels[p.id] = currentB;
          else if (currentA !== undefined && currentB !== undefined && currentA !== currentB) {
            const mL = Math.max(currentA, currentB);
            levels[p.id] = mL;
            levels[spouseId] = mL;
          }
        });
      });
    }

    people.forEach(p => {
      if (levels[p.id] === undefined) levels[p.id] = 0;
    });

    // Shift to start at 0
    const allL = Object.values(levels);
    const minL = allL.length > 0 ? Math.min(...allL) : 0;
    people.forEach(p => {
      levels[p.id] = levels[p.id] - minL;
    });

    return levels;
  };

  const levels = getGenerationLevels();

  // Dynamic Surname Galaxy Segmenter
  const getFamilyCluster = (fullName: string): string => {
    const nameParts = fullName.split("(")[0].trim().split(" ");
    const surname = nameParts[nameParts.length - 1] || "Other";
    
    if (surname.toLowerCase().includes("tudor")) return "Tudor Sector";
    if (surname.toLowerCase().includes("york")) return "York Galaxy";
    if (surname.toLowerCase().includes("valois")) return "Valois Nebula";
    if (surname.toLowerCase().includes("beaufort")) return "Beaufort System";
    if (surname.toLowerCase().includes("woodville")) return "Woodville Starfield";
    if (surname.toLowerCase().includes("aragon")) return "Aragon Core";
    if (surname.toLowerCase().includes("boleyn")) return "Boleyn Ring";
    if (surname.toLowerCase().includes("seymour")) return "Seymour System";
    if (fullName.toLowerCase().includes("owen")) return "Tudor Sector";
    if (fullName.toLowerCase().includes("catherine of")) return "Valois Nebula";
    if (fullName.toLowerCase().includes("elizabeth of")) return "York Galaxy";
    if (fullName.toLowerCase().includes("margaret beaufort")) return "Beaufort System";
    
    if (surname && surname.length > 2 && surname[0] === surname[0].toUpperCase()) {
      return `${surname} Sector`;
    }
    return "Consensus Kinsmen";
  };

  // Pre-calculate unique clusters & assign beautiful circular orbital layouts in 3D
  const get3DCoordinates = (): Record<string, { x: number; y: number; z: number }> => {
    const coords3d: Record<string, { x: number; y: number; z: number }> = {};
    if (people.length === 0) return coords3d;

    const uniqueClusters = Array.from(new Set(people.map(p => getFamilyCluster(p.fullName))));
    const numClusters = uniqueClusters.length || 1;

    // Arrange individual Galaxies/Solar systems on a broad 3D ring
    const clusterCenters: Record<string, { cx: number; cy: number; cz: number }> = {};
    uniqueClusters.forEach((cluster, idx) => {
      const angle = (idx / numClusters) * Math.PI * 2;
      const radius = numClusters > 1 ? 900 : 0; // Much wider separation
      clusterCenters[cluster] = {
        cx: Math.sin(angle) * radius,
        cy: 0,
        cz: Math.cos(angle) * radius
      };
    });

    // Group the kinsmen inside each galaxy by level
    const peopleInClusterByLevel: Record<string, Record<number, string[]>> = {};
    people.forEach(p => {
      const cluster = getFamilyCluster(p.fullName);
      const lvl = levels[p.id] ?? 0;
      if (!peopleInClusterByLevel[cluster]) {
        peopleInClusterByLevel[cluster] = {};
      }
      if (!peopleInClusterByLevel[cluster][lvl]) {
        peopleInClusterByLevel[cluster][lvl] = [];
      }
      peopleInClusterByLevel[cluster][lvl].push(p.id);
    });

    // Project individuals into specific local planetary orbits around their sun core
    people.forEach(p => {
      const cluster = getFamilyCluster(p.fullName);
      const lvl = levels[p.id] ?? 0;
      const membersInLvl = peopleInClusterByLevel[cluster]?.[lvl] || [p.id];
      const idxInMembers = membersInLvl.indexOf(p.id);
      const sibCount = membersInLvl.length;

      const center = clusterCenters[cluster] || { cx: 0, cy: 0, cz: 0 };
      
      const orbitRadius = 180 + (sibCount > 6 ? (sibCount - 6) * 15 : 0); // dynamically expand crowded levels
      const baseAngle = sibCount > 1 ? (idxInMembers / sibCount) * Math.PI * 2 : (idxInMembers * 1.5);

      const lx = Math.sin(baseAngle) * orbitRadius;
      const lz = Math.cos(baseAngle) * orbitRadius;
      
      // Top-down vertical orientation (Older ancestor is top, younger child is bottom)
      const ly = (lvl * 240) - 150;

      coords3d[p.id] = {
        x: center.cx + lx,
        y: ly,
        z: center.cz + lz
      };
    });

    return coords3d;
  };

  const coords3d = get3DCoordinates();

  // Dynamic 2D Coordinates Engine (Intact fallback)
  const getDynamicCoordinates2D = (): Record<string, { x: number; y: number }> => {
    const coords: Record<string, { x: number; y: number }> = {};
    if (people.length === 0) return coords;

    const parentsMap: Record<string, string[]> = {};
    const spouseMap: Record<string, string[]> = {};
    people.forEach(p => {
      parentsMap[p.id] = [];
      spouseMap[p.id] = [];
    });

    edges.forEach(e => {
      const from = e.fromPersonId;
      const to = e.toPersonId;
      if (!parentsMap[from] || !parentsMap[to]) return;
      if (e.relationshipType === RelationshipType.FATHER || e.relationshipType === RelationshipType.MOTHER) {
        parentsMap[to].push(from);
      } else if (e.relationshipType === RelationshipType.CHILD) {
        parentsMap[from].push(to);
      } else if (e.relationshipType === RelationshipType.SPOUSE) {
        spouseMap[from].push(to);
        spouseMap[to].push(from);
      }
    });

    const isSpouseLinked = (a: string, b: string) => spouseMap[a].includes(b);

    const filterLevelToGroups = (peopleOnLevel: string[]): string[][] => {
      const parentMap = new Map<string, string[]>();
      peopleOnLevel.forEach(id => parentMap.set(id, [id]));

      edges.forEach(e => {
        if (e.relationshipType === RelationshipType.SPOUSE) {
          const cA = parentMap.get(e.fromPersonId);
          const cB = parentMap.get(e.toPersonId);
          if (cA && cB && cA !== cB && peopleOnLevel.includes(e.fromPersonId) && peopleOnLevel.includes(e.toPersonId)) {
            const union = [...cA, ...cB];
            union.forEach(id => parentMap.set(id, union));
          }
        }
      });

      const blocks: string[][] = [];
      const visited = new Set<string>();
      peopleOnLevel.forEach(id => {
        if (!visited.has(id)) {
          const grp = parentMap.get(id) || [id];
          grp.sort((a, b) => {
            const pA = people.find(p => p.id === a);
            const pB = people.find(p => p.id === b);
            if (pA?.gender === Gender.MALE && pB?.gender !== Gender.MALE) return -1;
            if (pA?.gender !== Gender.MALE && pB?.gender === Gender.MALE) return 1;
            return a.localeCompare(b);
          });
          blocks.push(grp);
          grp.forEach(gid => visited.add(gid));
        }
      });
      return blocks;
    };

    const maxVal = Object.keys(levels).length > 0 ? Math.max(...Object.values(levels)) : 0;
    const ROW_HEIGHT = 280;
    const INITIAL_Y = 160;

    // Layout Level 0
    const level0People = people.filter(p => levels[p.id] === 0).map(p => p.id);
    const blocks0 = filterLevelToGroups(level0People);
    
    let totalW0 = 0;
    const widths0 = blocks0.map(b => (b.length - 1) * 170);
    widths0.forEach((w, idx) => {
      totalW0 += w;
      if (idx < blocks0.length - 1) totalW0 += 320;
    });
    
    let startX = 600 - (totalW0 / 2);
    blocks0.forEach((block, idx) => {
      block.forEach((id, pIdx) => {
        coords[id] = { x: startX + pIdx * 170, y: INITIAL_Y };
      });
      startX += widths0[idx] + 320;
    });

    // Layout Lower levels
    for (let L = 1; L <= maxVal; L++) {
      const peopleOnL = people.filter(p => levels[p.id] === L).map(p => p.id);
      if (peopleOnL.length === 0) continue;

      const blocks = filterLevelToGroups(peopleOnL);
      const targetXToBlocks = new Map<number, Array<{ block: string[], width: number }>>();
      const unconnected: Array<{ block: string[], width: number }> = [];

      blocks.forEach(block => {
        const blockW = (block.length - 1) * 170;
        let sumX = 0, count = 0;
        block.forEach(id => {
          parentsMap[id].forEach(pId => {
            if (coords[pId]) {
              sumX += coords[pId].x;
              count++;
            }
          });
        });

        if (count > 0) {
          const midX = Math.round(sumX / count);
          let grp = targetXToBlocks.get(midX);
          if (!grp) {
            grp = [];
            targetXToBlocks.set(midX, grp);
          }
          grp.push({ block, width: blockW });
        } else {
          unconnected.push({ block, width: blockW });
        }
      });

      // Target position
      targetXToBlocks.forEach((cBlocks, midX) => {
        let siblingsW = 0;
        cBlocks.forEach((cb, idx) => {
          siblingsW += cb.width;
          if (idx < cBlocks.length - 1) siblingsW += 240;
        });

        let startSibX = midX - (siblingsW / 2);
        cBlocks.forEach(cb => {
          cb.block.forEach((id, pIdx) => {
            coords[id] = { x: startSibX + pIdx * 170, y: INITIAL_Y + L * ROW_HEIGHT };
          });
          startSibX += cb.width + 240;
        });
      });

      // Layout unconnected
      let rightmostPlacedX = 600;
      peopleOnL.forEach(id => {
        if (coords[id]) rightmostPlacedX = Math.max(rightmostPlacedX, coords[id].x);
      });

      let startUnconnX = rightmostPlacedX + 300;
      unconnected.forEach(cb => {
        cb.block.forEach((id, pIdx) => {
          coords[id] = { x: startUnconnX + pIdx * 170, y: INITIAL_Y + L * ROW_HEIGHT };
        });
        startUnconnX += cb.width + 300;
      });

      // Relaxation anti-clash
      let iterations = 0;
      let clashing = true;
      while (clashing && iterations < 20) {
        clashing = false;
        const sorted = [...peopleOnL].sort((a,b) => (coords[a]?.x ?? 600) - (coords[b]?.x ?? 600));
        for (let i = 0; i < sorted.length - 1; i++) {
          const idA = sorted[i];
          const idB = sorted[i+1];
          const cA = coords[idA];
          const cB = coords[idB];
          if (!cA || !cB) continue;
          
          const requireSpace = isSpouseLinked(idA, idB) ? 170 : 250;
          if (cB.x - cA.x < requireSpace) {
            clashing = true;
            const overlapWidth = requireSpace - (cB.x - cA.x);
            cA.x -= Math.round(overlapWidth / 2 + 1);
            cB.x += Math.round(overlapWidth / 2 + 1);
          }
        }
        iterations++;
      }
    }

    return coords;
  };

  const dynamicCoords2D = getDynamicCoordinates2D();

  const getCoordinates2D = (pId: string): { x: number; y: number } => {
    return dynamicCoords2D[pId] || { x: 600, y: 350 };
  };

  // Modern 3D to 2D Projector Engine
  const project3D = (x: number, y: number, z: number) => {
    const width = svgRef.current?.getBoundingClientRect().width || 1000;
    const height = svgRef.current?.getBoundingClientRect().height || 580;
    const centerX = width / 2;
    const centerY = height / 2;

    // Yaw Y Rotation
    const radY = (rotation.y * Math.PI) / 180;
    const cosY = Math.cos(radY);
    const sinY = Math.sin(radY);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    // Pitch X Rotation
    const radX = (rotation.x * Math.PI) / 180;
    const cosX = Math.cos(radX);
    const sinX = Math.sin(radX);
    const x2 = x1;
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    // View distance focal projection
    const perspective = 850;
    const zCameraPlane = 550; // viewing offset layer
    const depthScale = perspective / (perspective + z2 + zCameraPlane);

    // Apply scale and viewport translating mapping
    const screenX = centerX + transform.x + (x2 * depthScale * transform.scale * 1.6);
    const screenY = centerY + transform.y + (y2 * depthScale * transform.scale * 1.6);

    return {
      x: screenX,
      y: screenY,
      depth: depthScale,
      z: z2
    };
  };

  // Check hidden status on collapsing layout
  const isNodeHidden = (personId: string | null): boolean => {
    if (!personId) return true;
    const checked = new Set<string>();

    const evaluate = (currId: string): boolean => {
      if (checked.has(currId)) return false;
      checked.add(currId);

      const ancestry = edges.filter(
        e => e.toPersonId === currId && (e.relationshipType === RelationshipType.FATHER || e.relationshipType === RelationshipType.MOTHER)
      );

      for (const edge of ancestry) {
        if (collapsedNodes.includes(edge.fromPersonId)) {
          return true;
        }
        if (evaluate(edge.fromPersonId)) {
          return true;
        }
      }
      return false;
    };

    return evaluate(personId);
  };

  // Fly Camera into Target individuals
  const flyToNode = (pId: string) => {
    if (viewMode3D) {
      const raw3D = coords3d[pId];
      if (raw3D) {
        setAutoOrbitEnabled(false); // Pause auto rotation to let kinsman analyze layout!
        
        const radY = (rotation.y * Math.PI) / 180;
        const cosY = Math.cos(radY);
        const sinY = Math.sin(radY);
        const x1 = raw3D.x * cosY - raw3D.z * sinY;
        const z1 = raw3D.x * sinY + raw3D.z * cosY;

        const radX = (rotation.x * Math.PI) / 180;
        const cosX = Math.cos(radX);
        const sinX = Math.sin(radX);
        const y2 = raw3D.y * cosX - z1 * sinX;
        const z2 = raw3D.y * sinX + z1 * cosX;

        const perspective = 850;
        const zCameraPlane = 550;
        const dScale = perspective / (perspective + z2 + zCameraPlane);

        setTransform({
          x: - (x1 * dScale * transform.scale * 1.6),
          y: - (y2 * dScale * transform.scale * 1.6),
          scale: 1.05
        });
      }
    } else {
      const coords = getCoordinates2D(pId);
      if (svgRef.current) {
        const rect = svgRef.current.getBoundingClientRect();
        setTransform({
          x: (rect.width / 2) - coords.x * 1.1,
          y: (rect.height / 2) - coords.y * 1.1,
          scale: 1.1
        });
      }
    }
    onSelectPerson(pId);
  };

  // Automatically fit nodes safely
  const autoCenterView = () => {
    if (viewMode3D) {
      setTransform({ x: 0, y: 0, scale: 0.72 });
      setRotation({ x: -18, y: -25 });
      return;
    }

    if (people.length === 0) return;
    
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    
    people.forEach(p => {
      if (isNodeHidden(p.id)) return;
      const coords = getCoordinates2D(p.id);
      if (coords.x < minX) minX = coords.x;
      if (coords.x > maxX) maxX = coords.x;
      if (coords.y < minY) minY = coords.y;
      if (coords.y > maxY) maxY = coords.y;
    });

    if (minX === Infinity) {
      setTransform({ x: 120, y: 100, scale: 0.85 });
      return;
    }

    const width = svgRef.current?.getBoundingClientRect().width || 1000;
    const height = svgRef.current?.getBoundingClientRect().height || 580;
    
    const marginW = (maxX - minX) + 240;
    const marginH = (maxY - minY) + 240;
    
    const scaleFactor = Math.max(0.40, Math.min(1.05, Math.min(width / marginW, height / marginH)));
    const centerX = minX + (maxX - minX) / 2;
    const centerY = minY + (maxY - minY) / 2;

    setTransform({
      x: (width / 2) - centerX * scaleFactor,
      y: (height / 2) - centerY * scaleFactor,
      scale: scaleFactor
    });
  };

  useEffect(() => {
    autoCenterView();
    const timer = setTimeout(autoCenterView, 200);
    window.addEventListener("resize", autoCenterView);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", autoCenterView);
    };
  }, [people.length, edges.length, collapsedNodes.length, viewMode3D]);

  // Drag Control Handler (Detect modes Orbit vs Translate)
  const handleMouseDown = (e: MouseEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setDragRotationStart({ ...rotation });
    setDragTransformStart({ x: transform.x, y: transform.y });
    
    if (viewMode3D) {
      setAutoOrbitEnabled(false); // Pause auto-rotation on manually interacting
    }
  };

  const handleMouseMove = (e: MouseEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;

    if (viewMode3D) {
      if (interactionMode === "orbit") {
        setRotation({
          x: Math.max(-80, Math.min(80, dragRotationStart.x - dy * 0.35)), // cap vertical tilt angle
          y: dragRotationStart.y + dx * 0.35
        });
      } else {
        setTransform({
          ...transform,
          x: dragTransformStart.x + dx,
          y: dragTransformStart.y + dy
        });
      }
    } else {
      setTransform({
        ...transform,
        x: dragTransformStart.x + dx,
        y: dragTransformStart.y + dy
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Zoom Operations
  const zoomIn = () => {
    setTransform(prev => ({ ...prev, scale: Math.min(prev.scale + 0.1, 1.8) }));
  };

  const zoomOut = () => {
    setTransform(prev => ({ ...prev, scale: Math.max(prev.scale - 0.1, 0.32) }));
  };

  // Filter query Matches
  const filteredSearchResults = people.filter(p => 
    p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (p.aliases && p.aliases.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Painter's Algorithm Depth Renderer lists for 3D View
  const drawList3D = (() => {
    if (!viewMode3D) return [];

    const list: Array<
      | { type: "orbit_grid"; depth: number; key: string; item: any }
      | { type: "star"; depth: number; key: string; item: any }
      | { type: "edge"; depth: number; key: string; item: any }
      | { type: "node"; depth: number; key: string; item: any }
    > = [];

    const uniqueClusters = Array.from(new Set(people.map(p => getFamilyCluster(p.fullName))));
    const numClusters = uniqueClusters.length || 1;

    // A. Build galaxy solar stars & background orbit rings
    const clusterCenters: Record<string, { cx: number; cy: number; cz: number }> = {};
    uniqueClusters.forEach((cluster, idx) => {
      const angle = (idx / numClusters) * Math.PI * 2;
      const radius = numClusters > 1 ? 900 : 0;
      const cx = Math.sin(angle) * radius;
      const cy = 0;
      const cz = Math.cos(angle) * radius;
      clusterCenters[cluster] = { cx, cy, cz };

      const projSun = project3D(cx, -250, cz); // Sun sits at the top center of each cylindrical stack
      list.push({
        type: "star",
        depth: projSun.depth - 0.05, // Slightly drawing behind components
        key: `sun_core_${cluster}`,
        item: { cluster, proj: projSun }
      });

      // Horizontal generation concentric orbit loops
      const levelsInCluster = Array.from(new Set(people.filter(p => getFamilyCluster(p.fullName) === cluster).map(p => levels[p.id] ?? 0)));
      levelsInCluster.forEach(lvl => {
        const orbitPoints: Array<{ x: number; y: number }> = [];
        const ry = (lvl * 240) - 150;
        
        for (let theta = 0; theta < Math.PI * 2 + 0.15; theta += Math.PI / 12) {
          const px = cx + Math.sin(theta) * 220; // Expanded visual ring
          const pz = cz + Math.cos(theta) * 220;
          orbitPoints.push(project3D(px, ry, pz));
        }
        
        // Mid level depth
        const midProj = project3D(cx, ry, cz);
        list.push({
          type: "orbit_grid",
          depth: midProj.depth - 0.08, // draw further behind nodes
          key: `orbit_loop_${cluster}_lvl_${lvl}`,
          item: { orbitPoints, d: "M " + orbitPoints.map(p => `${p.x} ${p.y}`).join(" L ") }
        });
      });
    });

    // B. Build Edges (projected with mid-depth factor)
    edges.forEach(edge => {
      if (isNodeHidden(edge.fromPersonId) || isNodeHidden(edge.toPersonId)) return;
      
      // Filter secondary items out of primary overview map
      const isSecondary = [
        RelationshipType.SIBLING
      ].includes(edge.relationshipType);
      
      if (isSecondary) return;

      const fromCoord = coords3d[edge.fromPersonId];
      const toCoord = coords3d[edge.toPersonId];
      if (!fromCoord || !toCoord) return;

      const p1 = project3D(fromCoord.x, fromCoord.y, fromCoord.z);
      const p2 = project3D(toCoord.x, toCoord.y, toCoord.z);
      const avgDepth = (p1.depth + p2.depth) / 2;

      list.push({
        type: "edge",
        depth: avgDepth - 0.02, // slightly drawing on back of nodes
        key: edge.id,
        item: { edge, p1, p2 }
      });
    });

    // C. Build individual Nodes
    people.forEach(person => {
      if (isNodeHidden(person.id)) return;
      const r = coords3d[person.id];
      if (!r) return;

      const proj = project3D(r.x, r.y, r.z);
      list.push({
        type: "node",
        depth: proj.depth,
        key: person.id,
        item: { person, proj }
      });
    });

    // Sort by depth ASCENDING (smaller depth / further away first)
    list.sort((a, b) => a.depth - b.depth);
    return list;
  })();

  return (
    <div id="tree-container" className="relative flex-1 h-full bg-[#030610] overflow-hidden rounded-3xl border border-indigo-950/40 shadow-2xl flex flex-col justify-between select-none">
      
      {/* Immersive Dark Space Constellation Dust Backdrop */}
      <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.22)_0%,transparent_60%),radial-gradient(circle_at_80%_70%,rgba(59,130,246,0.18)_0%,transparent_60%)] z-0" />
      
      {/* Nebula Star Dust Clouds */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-40">
        <defs>
          {CELESTIAL_NEBULAE.map((neb, idx) => (
            <radialGradient key={`grad_${idx}`} id={`nebula_glow_${idx}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={neb.color} stopOpacity="1" />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>
        {CELESTIAL_NEBULAE.map((neb, idx) => (
          <circle 
            key={`neb_${idx}`} 
            cx={neb.cx + (transform.x * 0.1)} 
            cy={neb.cy + (transform.y * 0.1)} 
            r={neb.r} 
            fill={`url(#nebula_glow_${idx})`} 
            style={{
              transition: isDragging ? "none" : "transform 0.1s ease-out",
              transform: `scale(${transform.scale})`,
              transformOrigin: "center"
            }}
          />
        ))}
      </svg>

      {/* Static Twinkled Space Star layer */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
        <g transform={`translate(${transform.x * 0.15}, ${transform.y * 0.15}) scale(${transform.scale * 0.45 + 0.55})`}>
          {COSMIC_STARS.map((star) => {
            // Project the 3D star space onto rotating 2D stars dynamically if 3D is active, else draw simple stars
            let sx = star.x;
            let sy = star.y;
            if (viewMode3D) {
              const radY = (rotation.y * 0.4 * Math.PI) / 180; // half speed parallax rotate
              const cosY = Math.cos(radY);
              const sinY = Math.sin(radY);
              sx = star.x * cosY - star.z * sinY;
            }
            return (
              <circle
                key={star.id}
                cx={sx + 400}
                cy={sy + 250}
                r={star.size}
                fill="#e0f2fe"
                opacity={0.35}
                style={{
                  animation: star.glow ? `star-twinkle ${star.twinkleDuration} ease-in-out infinite` : 'none',
                  animationDelay: star.twinkleDelay
                }}
              />
            );
          })}
        </g>
      </svg>

      {/* Grid Measurement Lines */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.05] transition-transform duration-100 ease-out z-0" 
        style={{
          backgroundImage: "radial-gradient(ellipse at center, #818cf8 1.5px, transparent 1.5px)",
          backgroundSize: "40px 40px",
          transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`
        }}
      />

      {/* TOP SCI-FI COCKPIT CONTROL BAR */}
      <div className="absolute top-4 left-4 right-4 flex flex-col md:flex-row md:items-center justify-between gap-3 z-20 pointer-events-none">
        
        {/* Galaxy Badges & MODE TOGGLE */}
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          <div className="flex items-center gap-2 bg-[#090a14]/95 border border-indigo-500/25 px-4 py-2 rounded-2xl backdrop-blur shadow-xl text-xs font-mono font-medium text-blue-200 shrink-0">
            <Compass className="w-4 h-4 text-indigo-400 rotate-45 animate-pulse" />
            <div className="flex flex-col">
              <span className="font-bold tracking-widest text-[#818cf8] text-[9.5px]">HERITAGE COSTELLATION UNIVERSE</span>
              <span className="text-[8px] text-gray-500 font-semibold block uppercase">3D Perspective Space Engine</span>
            </div>
          </div>

          {/* VIEW MODE DIRECT SWITCH - SLIDER-GLASSMOPRH TABS */}
          <div className="flex items-center bg-[#070912]/95 border border-indigo-950/40 p-1.5 rounded-2xl backdrop-blur shadow-xl text-[10.5px] font-mono font-bold">
            <button
              onClick={() => { setViewMode3D(false); }}
              className={`px-3 py-1 cursor-pointer rounded-xl transition-all ${!viewMode3D ? "bg-indigo-900/40 text-indigo-200 border border-indigo-500/30" : "text-gray-500 hover:text-gray-300"}`}
            >
              2D Blueprint
            </button>
            <button
              onClick={() => { setViewMode3D(true); }}
              className={`px-3 py-1 cursor-pointer rounded-xl transition-all flex items-center gap-1 ${viewMode3D ? "bg-indigo-950 text-indigo-400 border border-indigo-500/30" : "text-gray-500 hover:text-gray-300"}`}
            >
              <Globe className="w-3.5 h-3.5 animate-spin-slow text-indigo-400 shrink-0" />
              3D Cosmos
            </button>
          </div>
        </div>

        {/* Dynamic Flying Node Search Console */}
        <div className="relative w-full md:max-w-xs pointer-events-auto">
          <div className="flex items-center gap-2 bg-[#050812]/95 border border-indigo-950/40 rounded-2xl px-3 py-1.5 backdrop-blur shadow-2xl focus-within:border-indigo-500/50 transition-all">
            <Search className="w-4 h-4 text-indigo-400 shrink-0" />
            <input
              type="text"
              placeholder="Search across galaxies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              className="bg-transparent text-xs text-white placeholder-gray-500 outline-none w-full"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="p-0.5 rounded-full hover:bg-slate-800 text-gray-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <AnimatePresence>
            {searchFocused && (searchQuery || filteredSearchResults.length > 0) && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setSearchFocused(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="absolute left-0 right-0 mt-2 max-h-56 overflow-y-auto overflow-x-hidden bg-[#0a0d17] border border-indigo-900/30 rounded-2xl z-50 p-1.5 shadow-2xl scrollbar-thin flex flex-col gap-0.5"
                >
                  <span className="text-[8px] uppercase font-mono tracking-widest text-[#818cf8] px-2.5 py-1.5 flex items-center justify-between border-b border-indigo-950/40 mb-1">
                    <span>Target Nodes</span>
                    <span>{filteredSearchResults.length} found</span>
                  </span>
                  
                  {filteredSearchResults.length === 0 ? (
                    <div className="p-3 text-center text-xs text-gray-500 italic">No nodes matching search</div>
                  ) : (
                    filteredSearchResults.map(p => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          flyToNode(p.id);
                          setSearchFocused(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs flex items-center justify-between hover:bg-indigo-950/40 text-gray-300 hover:text-white transition-all cursor-pointer ${selectedPersonId === p.id ? "bg-indigo-950/30 text-indigo-400 font-bold border-l-2 border-indigo-500 rounded-l-none" : ""}`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {p.profilePhoto ? (
                            <img src={p.profilePhoto} alt={p.fullName} referrerPolicy="no-referrer" className="w-5 h-5 rounded-full object-cover shrink-0 border border-indigo-900/20" />
                          ) : (
                            <div className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-[7px] font-bold text-gray-400 shrink-0">
                              {p.fullName.substring(0, 1)}
                            </div>
                          )}
                          <span className="truncate">{p.fullName}</span>
                        </div>
                        <span className="text-[8px] font-mono text-gray-500 block shrink-0">{p.birthDate ? p.birthDate.slice(0, 4) : "?"}</span>
                      </button>
                    ))
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* 3D Orbit Camera Controls (Dynamic display) */}
        <div className="flex items-center gap-2 pointer-events-auto shrink-0">
          {viewMode3D && (
            <div className="flex items-center bg-[#070912]/95 border border-indigo-950/40 p-1 rounded-2xl backdrop-blur-md shadow-xl text-[10px] font-mono font-semibold">
              <button
                onClick={() => setInteractionMode("orbit")}
                title="Orbit mode: Left drag to rotate"
                className={`px-2.5 py-1 cursor-pointer rounded-xl transition-all ${interactionMode === "orbit" ? "bg-indigo-900/40 text-indigo-300 border border-indigo-500/20" : "text-gray-500 hover:text-gray-300"}`}
              >
                Orbit rotate
              </button>
              <button
                onClick={() => setInteractionMode("pan")}
                title="Pan mode: Left drag to move coordinates"
                className={`px-2.5 py-1 cursor-pointer rounded-xl transition-all ${interactionMode === "pan" ? "bg-indigo-950 text-indigo-400 border border-indigo-500/20" : "text-gray-500 hover:text-gray-300"}`}
              >
                Pan move
              </button>

              <div className="h-4 w-px bg-indigo-950 mx-1.5" />

              <button
                onClick={() => setAutoOrbitEnabled(!autoOrbitEnabled)}
                title={autoOrbitEnabled ? "Pause automatic system orbit" : "Resume dynamic auto orbit"}
                className={`p-1 cursor-pointer rounded-lg transition-all flex items-center justify-center ${autoOrbitEnabled ? "text-emerald-400 bg-emerald-950/35 border border-emerald-500/20" : "text-gray-500 hover:text-gray-300"}`}
              >
                {autoOrbitEnabled ? <Pause className="w-3.5 h-3.5 animate-pulse" /> : <Play className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}

          {/* Zoom handlers */}
          <div className="flex items-center gap-1.5 bg-[#070912]/95 border border-indigo-950/40 p-1 rounded-2xl shadow-xl">
            <button
              onClick={zoomIn}
              className="p-1.5 text-indigo-400 hover:text-white hover:bg-indigo-950/35 rounded-xl transition-all active:scale-90 cursor-pointer flex items-center justify-center"
              title="Zoom camera in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={zoomOut}
              className="p-1.5 text-indigo-400 hover:text-white hover:bg-indigo-950/35 rounded-xl transition-all active:scale-90 cursor-pointer flex items-center justify-center"
              title="Zoom camera out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={autoCenterView}
              className="px-2.5 py-1.5 bg-indigo-950 border border-indigo-500/30 text-indigo-300 hover:text-white rounded-xl transition-all active:scale-95 cursor-pointer flex items-center gap-1 font-mono text-[9px] font-bold uppercase tracking-wider"
              title="Recenter cosmic coordinates view"
            >
              <Maximize2 className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Re-fit view</span>
            </button>
          </div>
        </div>

      </div>

      {/* COLLAPSIBLE LEGEND CARD OVERLAY */}
      <div className="absolute bottom-4 left-4 z-20 max-w-xs pointer-events-auto select-none">
        <div className="bg-[#050811]/95 backdrop-blur border border-indigo-500/20 rounded-2xl p-3 shadow-2xl flex flex-col gap-2">
          
          <button
            onClick={() => setLegendOpen(!legendOpen)}
            className="flex items-center justify-between w-full font-mono text-[9.5px] uppercase font-bold tracking-widest text-[#818cf8] border-b border-indigo-950/50 pb-1 cursor-pointer"
          >
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              Celestial Constellation Codes
            </span>
            {legendOpen ? <ChevronDown className="w-3 h-3 text-indigo-400" /> : <ChevronUp className="w-3 h-3 text-indigo-400" />}
          </button>

          <AnimatePresence>
            {legendOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden flex flex-col gap-1.5 text-[10px] text-gray-400 font-mono"
              >
                {viewMode3D ? (
                  <>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse relative">
                        <div className="absolute inset-0 bg-indigo-500 blur-sm scale-150 opacity-40" />
                      </div>
                      <span>Solar system central star</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-0.5 w-5 border-t border-dashed border-indigo-400/50" />
                      <span>Planetary generation orbit</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-0.5 w-5 bg-gradient-to-r from-amber-500 to-yellow-300 relative">
                        <div className="absolute inset-0 bg-amber-500 blur-sm scale-110 opacity-60" />
                      </div>
                      <span>Spousal alliance bridge (Matrimony)</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <div className="h-0.5 w-5 bg-gradient-to-r from-pink-500 to-rose-400 relative">
                        <div className="absolute inset-0 bg-pink-500 blur-sm scale-110" />
                      </div>
                      <span>Maternal bloodline link</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-0.5 w-5 bg-gradient-to-r from-blue-500 to-indigo-400 relative">
                        <div className="absolute inset-0 bg-blue-500 blur-sm scale-110" />
                      </div>
                      <span>Paternal bloodline link</span>
                    </div>
                  </>
                )}
                
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                  <span className="text-rose-400 font-semibold">Verification Dispute Active</span>
                </div>
                
                <p className="text-[8.5px] text-gray-500 mt-2 leading-snug font-sans italic border-t border-indigo-950/40 pt-1.5">
                  • {viewMode3D ? "Left click + Drag to rotate space, Scroll to zoom." : "Drag background space to slide blueprint map."}<br />
                  • Double-click standard nodes to launch fly camera.<br />
                  • Click nodes child counter to collapse sub-branches.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>

      {/* MAIN UNIVERSE CANVAS SCREEN */}
      <svg
        id="constellation-canvas"
        ref={svgRef}
        className="w-full h-full cursor-grab active:cursor-grabbing z-10 block"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{ background: "transparent" }}
      >
        <defs>
          {/* Glowing Filter Definitions for Neon Space Effect */}
          <filter id="glow-intensity" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          
          <filter id="node-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <radialGradient id="sun-glow-yellow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="1" />
            <stop offset="35%" stopColor="#d97706" stopOpacity="0.8" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* 3D COSMOS VIEW RENDERING MATRIX */}
        {viewMode3D ? (
          <g>
            {drawList3D.map((item) => {
              
              // 1. GALAXY SYSTEM CENTER CORE STARS
              if (item.type === "star") {
                const { cluster, proj } = item.item;
                const activeColor = cluster.includes("Tudor") ? "#6366f1" : cluster.includes("York") ? "#f43f5e" : cluster.includes("Valois") ? "#3b82f6" : "#10b981";
                const isClusterHovered = people.some(p => getFamilyCluster(p.fullName) === cluster && (p.id === hoveredNodeId || p.id === selectedPersonId));

                return (
                  <g key={item.key} className="transition-all duration-300">
                    {/* Glowing outer core star */}
                    <circle 
                      cx={proj.x} 
                      cy={proj.y} 
                      r={24 * proj.depth} 
                      fill="url(#sun-glow-yellow)" 
                      opacity={0.18 + 0.15 * proj.depth} 
                    />
                    <circle 
                      cx={proj.x} 
                      cy={proj.y} 
                      r={7 * proj.depth} 
                      fill={activeColor} 
                      filter="url(#glow-intensity)"
                      opacity={0.8}
                    />
                    
                    {/* Floating Label overlay */}
                    <text
                      x={proj.x}
                      y={proj.y - 14 * proj.depth}
                      textAnchor="middle"
                      fill="#818cf8"
                      fontSize={9 * proj.depth}
                      fontWeight="bold"
                      opacity={0.4 + 0.6 * proj.depth}
                      className="font-mono uppercase tracking-widest pointer-events-none select-none"
                    >
                      {cluster}
                    </text>
                  </g>
                );
              }

              // 2. ORBIT GRID LINES
              if (item.type === "orbit_grid") {
                return (
                  <path
                    key={item.key}
                    d={item.item.d}
                    fill="none"
                    stroke="#4338ca"
                    strokeWidth="0.8"
                    strokeDasharray="3, 8"
                    opacity={0.16 + 0.12 * item.depth}
                    className="pointer-events-none"
                  />
                );
              }

              // 3. CELESTIAL ALIGNMENT CONNECTION BANDS
              if (item.type === "edge") {
                const { edge, p1, p2 } = item.item;
                const isHovered = hoveredNodeId === edge.fromPersonId || hoveredNodeId === edge.toPersonId;
                const isSelected = selectedPersonId === edge.fromPersonId || selectedPersonId === edge.toPersonId;

                let strokeColor = "#1e3a8a";
                let strokeWidth = isHovered ? 2.5 : 1.2;
                let strokeDash = "none";

                if (edge.relationshipType === RelationshipType.SPOUSE) {
                  strokeColor = "#d97706"; // Aurum Gold Spousal link
                  strokeDash = "3, 6";
                  strokeWidth = isHovered ? 3 : 1.5;
                } else if (edge.relationshipType === RelationshipType.MOTHER) {
                  strokeColor = "#ec4899"; // Pink maternal star dust
                } else if (edge.relationshipType === RelationshipType.FATHER) {
                  strokeColor = "#3b82f6"; // Blue paternal beam
                } else if (edge.relationshipType.startsWith("STEP_")) {
                  strokeColor = "#14b8a6"; // Teal step relation
                  strokeDash = "4, 4";
                }

                if (edge.disputed) {
                  strokeColor = "#ef4444";
                  strokeWidth = 2.5;
                  strokeDash = "3, 3";
                }

                // Smoothly curving links
                const midY = (p1.y + p2.y) / 2;
                let dPath = `M ${p1.x} ${p1.y} C ${p1.x} ${midY}, ${p2.x} ${midY}, ${p2.x} ${p2.y}`;

                if (edge.relationshipType === RelationshipType.SPOUSE) {
                  const fromCluster = getFamilyCluster(people.find(p => p.id === edge.fromPersonId)?.fullName ?? "");
                  const toCluster = getFamilyCluster(people.find(p => p.id === edge.toPersonId)?.fullName ?? "");
                  
                  if (fromCluster !== toCluster) {
                    // Massive inter-galaxy spousal alliance!
                    const dx = p2.x - p1.x;
                    const dy = p2.y - p1.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    // Arc upwards heavily across the cosmos
                    const controlY = Math.min(p1.y, p2.y) - dist * 0.45;
                    dPath = `M ${p1.x} ${p1.y} Q ${(p1.x + p2.x) / 2} ${controlY}, ${p2.x} ${p2.y}`;
                    strokeColor = "#fcd34d"; // Brilliant bright gold
                    strokeWidth = isHovered ? 4 : 2;
                  } else {
                    // Local galaxy spousal
                    const dx = p2.x - p1.x;
                    const controlY = p1.y - Math.abs(dx) * 0.35;
                    dPath = `M ${p1.x} ${p1.y} Q ${(p1.x + p2.x) / 2} ${controlY}, ${p2.x} ${p2.y}`;
                  }
                }

                return (
                  <g key={edge.id} className="transition-all duration-300">
                    <path
                      d={dPath}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={isHovered ? 5.5 : isSelected ? 3.5 : 2.5}
                      opacity={isHovered ? 0.35 : isSelected ? 0.25 : 0.05}
                      filter="url(#glow-intensity)"
                      className="transition-all duration-300 pointer-events-none"
                    />
                    <path
                      d={dPath}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={strokeWidth}
                      strokeDasharray={strokeDash}
                      strokeLinecap="round"
                      opacity={hoveredNodeId ? (isHovered ? 0.95 : 0.12) : (selectedPersonId ? (isSelected ? 0.9 : 0.3) : 0.6)}
                      className="transition-all duration-300 pointer-events-none"
                    />

                    {/* Animated photons on highlight */}
                    {(isHovered || isSelected) && !edge.disputed && (
                      <path
                        d={dPath}
                        fill="none"
                        stroke={edge.relationshipType === RelationshipType.SPOUSE ? "#fbbf24" : (edge.relationshipType === RelationshipType.MOTHER ? "#f472b6" : "#60a5fa")}
                        strokeWidth={strokeWidth + 1}
                        className="animate-line-photon opacity-90 pointer-events-none"
                      />
                    )}
                  </g>
                );
              }

              // 4. PERSPECTIVE PROJECTION SCALE INDIVIDUAL NODES
              if (item.type === "node") {
                const { person, proj } = item.item;
                const isSelected = selectedPersonId === person.id;
                const isHovered = hoveredNodeId === person.id;
                const isCollapsed = collapsedNodes.includes(person.id);

                let activeColor = "#3b82f6";
                let borderBorder = "border-indigo-900/40";
                
                if (person.gender === Gender.FEMALE) {
                  activeColor = "#ec4899";
                  borderBorder = "border-pink-900/30";
                } else if (person.gender === Gender.MALE) {
                  activeColor = "#6366f1";
                  borderBorder = "border-indigo-900/30";
                }

                let VerificationIcon = HelpCircle;
                if (person.verificationState === VerificationState.COMMUNITY_CONFIRMED) {
                  VerificationIcon = UserCheck;
                } else if (person.verificationState === VerificationState.FAMILY_CONFIRMED) {
                  VerificationIcon = Award;
                } else if (person.verificationState === VerificationState.DISPUTED) {
                  VerificationIcon = AlertTriangle;
                }

                const directChildrenEdges = edges.filter(
                  e => e.fromPersonId === person.id && (e.relationshipType === RelationshipType.FATHER || e.relationshipType === RelationshipType.MOTHER)
                );
                const hasDescendants = directChildrenEdges.length > 0;

                return (
                  <g
                    key={person.id}
                    onMouseEnter={() => setHoveredNodeId(person.id)}
                    onMouseLeave={() => setHoveredNodeId(null)}
                    className="cursor-pointer transition-all duration-300"
                    transform={`translate(${proj.x}, ${proj.y}) scale(${proj.depth})`}
                  >
                    {/* Orbit Ring visual border */}
                    <circle
                      cx="0"
                      cy="0"
                      r="49"
                      fill="none"
                      stroke={activeColor}
                      strokeWidth="0.8"
                      strokeDasharray="4, 12"
                      opacity={isSelected ? 0.9 : isHovered ? 0.6 : 0.12}
                      className="animate-spin-slow pointer-events-none"
                    />

                    {/* Glowing highlight sphere */}
                    {(isHovered || isSelected) && (
                      <circle
                        cx="0"
                        cy="0"
                        r="38"
                        fill="none"
                        stroke={activeColor}
                        strokeWidth="3.5"
                        opacity={isSelected ? 0.3 : 0.15}
                        filter="url(#node-glow)"
                        className="pointer-events-none"
                      />
                    )}

                    {/* Back Card Circle */}
                    <circle
                      cx="0"
                      cy="0"
                      r="33"
                      fill="#03050c"
                      stroke={isSelected ? activeColor : isHovered ? activeColor : "#10162a"}
                      strokeWidth={isSelected ? 3.5 : isHovered ? 2.2 : 1.2}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPerson(person.id);
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        flyToNode(person.id);
                      }}
                      className="transition-all duration-350"
                    />

                    {/* Avatar Silhouette clip path */}
                    <g>
                      <clipPath id={`avatar-clip-3d-${person.id}`}>
                        <circle cx="0" cy="0" r="30.2" />
                      </clipPath>
                      
                      {person.profilePhoto ? (
                        <image
                          href={person.profilePhoto}
                          x="-30.2"
                          y="-30.2"
                          width="60.4"
                          height="60.4"
                          clipPath={`url(#avatar-clip-3d-${person.id})`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectPerson(person.id);
                          }}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            flyToNode(person.id);
                          }}
                          preserveAspectRatio="xMidYMid slice"
                        />
                      ) : (
                        <g 
                          clipPath={`url(#avatar-clip-3d-${person.id})`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectPerson(person.id);
                          }}
                        >
                          <circle cx="0" cy="0" r="30.2" fill={person.gender === Gender.FEMALE ? "#21091b" : "#080e1a"} />
                          <path d="M -13,20 C -13,9 -7,6 0,6 C 7,6 13,9 13,20 Z" fill={activeColor} opacity="0.4" />
                          <circle cx="0" cy="-3" r="7" fill={activeColor} opacity="0.4" />
                        </g>
                      )}
                    </g>

                    {/* Verification Badges */}
                    <g transform="translate(21, -21)" className="pointer-events-none shadow-xl">
                      <circle cx="0" cy="0" r="8" fill="#040610" stroke="#121829" strokeWidth="0.8" />
                      <foreignObject x="-5.5" y="-5.5" width="11" height="11">
                        <div className="flex items-center justify-center text-white">
                          <VerificationIcon className={`w-3 h-3 ${person.verificationState === VerificationState.DISPUTED ? "text-rose-400" : person.verificationState === VerificationState.COMMUNITY_CONFIRMED ? "text-emerald-400" : "text-blue-400"}`} />
                        </div>
                      </foreignObject>
                    </g>

                    {/* Fast kinships creator button */}
                    {(isHovered || isSelected) && (
                      <g 
                        transform="translate(21, 21)" 
                        className="cursor-pointer transition-transform hover:scale-120 duration-150 animate-pulse"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddRelativeClick(person.id);
                        }}
                      >
                        <circle cx="0" cy="0" r="8.5" fill="#1d4ed8" stroke="#4f46e5" strokeWidth="1" />
                        <foreignObject x="-6" y="-6" width="12" height="12">
                          <div className="flex items-center justify-center text-white font-bold select-none">
                            <Plus className="w-3 h-3" />
                          </div>
                        </foreignObject>
                      </g>
                    )}

                    {/* Descending hierarchy collapser */}
                    {hasDescendants && (
                      <g 
                        transform="translate(0, 35)" 
                        className="cursor-pointer hover:scale-108 duration-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleCollapse(person.id);
                        }}
                      >
                        <rect x="-13" y="-7" width="26" height="14" rx="5" fill="#03050c" stroke={isCollapsed ? "#3b82f6" : "#13192e"} strokeWidth={isCollapsed ? "1.5" : "0.8"} />
                        <foreignObject x="-13" y="-8" width="26" height="15">
                          <div className="flex items-center justify-center text-[8px] font-bold text-gray-400 shrink-0">
                            {isCollapsed ? <Eye className="w-2.2 h-2.2 text-blue-400" /> : <EyeOff className="w-2.2 h-2.2 text-gray-500" />}
                            <span className="ml-[1px] font-mono">{directChildrenEdges.length}</span>
                          </div>
                        </foreignObject>
                      </g>
                    )}

                    {/* Background Plate text card */}
                    <g className="pointer-events-none select-none">
                      <rect
                        x="-70"
                        y="48"
                        width="140"
                        height="30"
                        rx="7"
                        fill="#03050c"
                        fillOpacity="0.88"
                        className="stroke border-none"
                      />
                      <text
                        x="0"
                        y="60"
                        textAnchor="middle"
                        fill={isSelected ? "#ffffff" : isHovered ? "#a5b4fc" : "#cbd5e1"}
                        fontSize="10"
                        fontWeight={isSelected ? "700" : "500"}
                        className="font-sans antialiased text-shadow"
                      >
                        {person.fullName.length > 17 ? `${person.fullName.slice(0, 15)}...` : person.fullName}
                      </text>
                      <text
                        x="0"
                        y="72"
                        textAnchor="middle"
                        fill={person.verificationState === VerificationState.DISPUTED ? "#f87171" : "#5a6982"}
                        fontSize="7.5"
                        fontWeight="600"
                        className="font-mono uppercase tracking-widest"
                      >
                        {person.birthDate ? `${person.birthDate.slice(0, 4)}` : "?"}
                        { " – " }
                        {person.deathDate ? `${person.deathDate.slice(0, 4)}` : "Present"}
                      </text>
                    </g>

                  </g>
                );
              }
              return null;
            })}
          </g>
        ) : (
          
          // CLASSIC 2D BLUEPRINT VIEW RENDERING MATRIX
          <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.scale})`}>
            
            {/* 2D Paths Connection Layer */}
            {edges.map((edge) => {
              if (isNodeHidden(edge.fromPersonId) || isNodeHidden(edge.toPersonId)) return null;

              const isSecondary = [
                RelationshipType.SIBLING,
                RelationshipType.STEP_FATHER,
                RelationshipType.STEP_MOTHER,
                RelationshipType.STEP_CHILD,
                RelationshipType.STEP_SIBLING,
                RelationshipType.FATHER_IN_LAW,
                RelationshipType.MOTHER_IN_LAW,
                RelationshipType.SIBLING_IN_LAW
              ].includes(edge.relationshipType);

              if (isSecondary) return null;

              const fromCoord = getCoordinates2D(edge.fromPersonId);
              const toCoord = getCoordinates2D(edge.toPersonId);

              const isHovered = hoveredNodeId === edge.fromPersonId || hoveredNodeId === edge.toPersonId;
              const isSelected = selectedPersonId === edge.fromPersonId || selectedPersonId === edge.toPersonId;

              const startX = fromCoord.x;
              const startY = fromCoord.y;
              const endX = toCoord.x;
              const endY = toCoord.y;

              let strokeColor = "#1e3a8a";
              let strokeWidth = isHovered ? 2.5 : 1.5;
              let strokeDash = "none";

              if (edge.relationshipType === RelationshipType.SPOUSE) {
                strokeColor = "#d97706";
                strokeDash = "4, 4";
              } else if (edge.relationshipType === RelationshipType.MOTHER) {
                strokeColor = "#ec4899";
              } else if (edge.relationshipType === RelationshipType.FATHER) {
                strokeColor = "#3b82f6";
              }

              if (edge.disputed) {
                strokeColor = "#ef4444";
                strokeDash = "3, 3";
                strokeWidth = 3;
              }

              const midY = (startY + endY) / 2;
              let dPath = `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`;
              
              if (edge.relationshipType === RelationshipType.SPOUSE) {
                const dx = endX - startX;
                const controlY = startY - Math.abs(dx) * 0.16;
                dPath = `M ${startX} ${startY} Q ${(startX + endX) / 2} ${controlY}, ${endX} ${endY}`;
              }

              return (
                <g key={edge.id} className="transition-all duration-300">
                  <path
                    d={dPath}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={isHovered ? 6 : isSelected ? 4 : 2.5}
                    opacity={isHovered ? 0.45 : isSelected ? 0.3 : 0.08}
                    filter="url(#glow-intensity)"
                    className="transition-all pointer-events-none"
                  />
                  <path
                    d={dPath}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeDasharray={strokeDash}
                    strokeLinecap="round"
                    opacity={hoveredNodeId ? (isHovered ? 1.0 : 0.15) : (selectedPersonId ? (isSelected ? 0.9 : 0.45) : 0.7)}
                    className="transition-all pointer-events-none"
                  />

                  {(isHovered || isSelected) && !edge.disputed && (
                    <path
                      d={dPath}
                      fill="none"
                      stroke={edge.relationshipType === RelationshipType.SPOUSE ? "#fbbf24" : (edge.relationshipType === RelationshipType.MOTHER ? "#f472b6" : "#60a5fa")}
                      strokeWidth={strokeWidth + 1.2}
                      className="animate-line-photon opacity-95 pointer-events-none"
                    />
                  )}
                </g>
              );
            })}

            {/* 2D People Nodes Layer */}
            {people.map((person) => {
              if (isNodeHidden(person.id)) return null;

              const coords = getCoordinates2D(person.id);
              const isSelected = selectedPersonId === person.id;
              const isHovered = hoveredNodeId === person.id;
              const isCollapsed = collapsedNodes.includes(person.id);

              let activeColor = "#3b82f6";
              if (person.gender === Gender.FEMALE) {
                activeColor = "#ec4899";
              } else if (person.gender === Gender.MALE) {
                activeColor = "#6366f1";
              }

              let VerificationIcon = HelpCircle;
              if (person.verificationState === VerificationState.COMMUNITY_CONFIRMED) {
                VerificationIcon = UserCheck;
              } else if (person.verificationState === VerificationState.FAMILY_CONFIRMED) {
                VerificationIcon = Award;
              } else if (person.verificationState === VerificationState.DISPUTED) {
                VerificationIcon = AlertTriangle;
              }

              const directChildrenEdges = edges.filter(
                e => e.fromPersonId === person.id && (e.relationshipType === RelationshipType.FATHER || e.relationshipType === RelationshipType.MOTHER)
              );
              const hasDescendants = directChildrenEdges.length > 0;

              return (
                <g
                  key={person.id}
                  onMouseEnter={() => setHoveredNodeId(person.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  className="cursor-pointer"
                  transform={`translate(${coords.x}, ${coords.y})`}
                >
                  <circle
                    cx="0"
                    cy="0"
                    r="49"
                    fill="none"
                    stroke={activeColor}
                    strokeWidth="0.8"
                    strokeDasharray="4, 12"
                    opacity={isSelected ? 0.9 : isHovered ? 0.6 : 0.15}
                    className="animate-spin-slow pointer-events-none"
                  />

                  {(isHovered || isSelected) && (
                    <circle
                      cx="0"
                      cy="0"
                      r="40"
                      fill="none"
                      stroke={activeColor}
                      strokeWidth="4"
                      opacity={isSelected ? 0.35 : 0.15}
                      filter="url(#node-glow)"
                      className="pointer-events-none"
                    />
                  )}

                  <circle
                    cx="0"
                    cy="0"
                    r="34"
                    fill="#040711"
                    stroke={isSelected ? activeColor : isHovered ? activeColor : "#1e293b"}
                    strokeWidth={isSelected ? 3.5 : isHovered ? 2 : 1.2}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectPerson(person.id);
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      flyToNode(person.id);
                    }}
                    className="transition-all duration-300"
                  />

                  {/* Avatar Profile */}
                  <g>
                    <clipPath id={`avatar-clip-2d-${person.id}`}>
                      <circle cx="0" cy="0" r="31.2" />
                    </clipPath>
                    
                    {person.profilePhoto ? (
                      <image
                        href={person.profilePhoto}
                        x="-31.2"
                        y="-31.2"
                        width="62.4"
                        height="62.4"
                        clipPath={`url(#avatar-clip-2d-${person.id})`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectPerson(person.id);
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          flyToNode(person.id);
                        }}
                        preserveAspectRatio="xMidYMid slice"
                        className="transition-all hover:scale-105 duration-300"
                      />
                    ) : (
                      <g 
                        clipPath={`url(#avatar-clip-2d-${person.id})`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectPerson(person.id);
                        }}
                      >
                        <circle cx="0" cy="0" r="31.2" fill={person.gender === Gender.FEMALE ? "#24101e" : "#0c1527"} />
                        <path d="M -15,22 C -15,10 -8,7 0,7 C 8,7 15,10 15,22 Z" fill={activeColor} opacity="0.4" />
                        <circle cx="0" cy="-3" r="8" fill={activeColor} opacity="0.4" />
                      </g>
                    )}
                  </g>

                  {/* verification */}
                  <g transform="translate(23, -23)" className="pointer-events-none shadow-xl">
                    <circle cx="0" cy="0" r="8.5" fill="#040711" stroke="#1e293b" strokeWidth="1" />
                    <foreignObject x="-6" y="-6" width="12" height="12">
                      <div className="flex items-center justify-center text-white">
                        <VerificationIcon className={`w-3.5 h-3.5 ${person.verificationState === VerificationState.DISPUTED ? "text-rose-400" : person.verificationState === VerificationState.COMMUNITY_CONFIRMED ? "text-emerald-400" : "text-blue-400"}`} />
                      </div>
                    </foreignObject>
                  </g>

                  {/* Add kinsman */}
                  {(isHovered || isSelected) && (
                    <g 
                      transform="translate(23, 23)" 
                      className="cursor-pointer transition-transform hover:scale-125 duration-200"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddRelativeClick(person.id);
                      }}
                    >
                      <circle cx="0" cy="0" r="9" fill="#1d4ed8" stroke="#60a5fa" strokeWidth="1.2" />
                      <foreignObject x="-6.5" y="-6.5" width="13" height="13">
                        <div className="flex items-center justify-center text-white font-bold">
                          <Plus className="w-3.5 h-3.5" />
                        </div>
                      </foreignObject>
                    </g>
                  )}

                  {/* Descendants sub expansion */}
                  {hasDescendants && (
                    <g 
                      transform="translate(0, 36)" 
                      className="cursor-pointer hover:scale-110 duration-150"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCollapse(person.id);
                      }}
                    >
                      <rect x="-14" y="-7.5" width="28" height="15" rx="5.5" fill="#040711" stroke={isCollapsed ? "#3b82f6" : "#1e293b"} strokeWidth={isCollapsed ? "1.5" : "1"} />
                      <foreignObject x="-14" y="-8.5" width="28" height="16">
                        <div className="flex items-center justify-center text-[8.5px] font-bold text-gray-300">
                          {isCollapsed ? <Eye className="w-2.5 h-2.5 text-blue-400" /> : <EyeOff className="w-2.5 h-2.5 text-gray-500" />}
                          <span className="ml-[1.5px] font-mono">{directChildrenEdges.length}</span>
                        </div>
                      </foreignObject>
                    </g>
                  )}

                  {/* Typography Labels Under Nodes */}
                  <g className="pointer-events-none select-none">
                    <rect
                      x="-75"
                      y="51"
                      width="150"
                      height="32"
                      rx="8"
                      fill="#040711"
                      fillOpacity="0.85"
                      className="stroke border-none"
                    />
                    <text
                      x="0"
                      y="63"
                      textAnchor="middle"
                      fill={isSelected ? "#ffffff" : isHovered ? "#93c5fd" : "#e2e8f0"}
                      fontSize="11"
                      fontWeight={isSelected ? "700" : "500"}
                      className="font-sans antialiased text-shadow"
                    >
                      {person.fullName.length > 19 ? `${person.fullName.slice(0, 17)}...` : person.fullName}
                    </text>
                    <text
                      x="0"
                      y="76"
                      textAnchor="middle"
                      fill={person.verificationState === VerificationState.DISPUTED ? "#fca5a5" : "#64748b"}
                      fontSize="8"
                      fontWeight="600"
                      className="font-mono uppercase tracking-widest"
                    >
                      {person.birthDate ? `${person.birthDate.slice(0, 4)}` : "?"}
                      { " – " }
                      {person.deathDate ? `${person.deathDate.slice(0, 4)}` : "Present"}
                    </text>
                  </g>

                </g>
              );
            })}

          </g>
        )}
      </svg>
    </div>
  );
}
