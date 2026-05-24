/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Gender {
  MALE = "MALE",
  FEMALE = "FEMALE",
  OTHER = "OTHER",
  UNKNOWN = "UNKNOWN"
}

export enum RelationshipType {
  FATHER = "FATHER",
  MOTHER = "MOTHER",
  SPOUSE = "SPOUSE",
  CHILD = "CHILD",
  ADOPTED = "ADOPTED",
  GUARDIAN = "GUARDIAN",
  SIBLING = "SIBLING",
  STEP_FATHER = "STEP_FATHER",
  STEP_MOTHER = "STEP_MOTHER",
  STEP_SIBLING = "STEP_SIBLING",
  STEP_CHILD = "STEP_CHILD",
  FATHER_IN_LAW = "FATHER_IN_LAW",
  MOTHER_IN_LAW = "MOTHER_IN_LAW",
  SIBLING_IN_LAW = "SIBLING_IN_LAW"
}

export enum VerificationState {
  UNVERIFIED = "UNVERIFIED",
  FAMILY_CONFIRMED = "FAMILY_CONFIRMED",
  COMMUNITY_CONFIRMED = "COMMUNITY_CONFIRMED",
  DISPUTED = "DISPUTED"
}

export enum FamilyRole {
  OWNER = "OWNER",
  ADMIN = "ADMIN",
  EDITOR = "EDITOR",
  VIEWER = "VIEWER",
  HISTORIAN = "HISTORIAN"
}

export interface User {
  id: string;
  email: string;
  username: string;
  avatar: string;
  onboardingState: string;
  preferences: {
    theme: string;
    notificationsEnabled: boolean;
  };
}

export interface FamilySpace {
  id: string;
  name: string;
  slug: string;
  description: string;
  creatorId: string;
  visibility: "PRIVATE" | "PUBLIC" | "RESTRICTED";
  coverImage?: string;
  createdAt: string;
}

export interface PersonNode {
  id: string;
  familySpaceId: string;
  fullName: string;
  aliases?: string;
  gender: Gender;
  birthDate?: string;
  birthPlace?: string;
  deathDate?: string;
  deathPlace?: string;
  biography?: string;
  profilePhoto?: string;
  verificationState: VerificationState;
  createdBy: string;
  createdAt: string;
}

export interface RelationshipEdge {
  id: string;
  familySpaceId: string;
  fromPersonId: string; // Source (e.g., Parent or Spouse 1)
  toPersonId: string;   // Target (e.g., Child or Spouse 2)
  relationshipType: RelationshipType;
  confidenceScore: number; // 0 to 100
  disputed: boolean;
  disputeNotes?: string;
  createdBy: string;
  createdAt: string;
}

export interface FamilyMembership {
  id: string;
  userId: string;
  familySpaceId: string;
  role: FamilyRole;
  username: string;
  email: string;
  avatar: string;
  joinedAt: string;
}

export interface ContributionLog {
  id: string;
  familySpaceId: string;
  editorName: string;
  editorId: string;
  targetId: string;
  targetType: "PERSON" | "RELATIONSHIP" | "SPACE";
  action: "CREATE" | "UPDATE" | "DELETE" | "VERIFY" | "DISPUTE";
  fieldChanged?: string;
  oldValue?: string;
  newValue?: string;
  timestamp: string;
}

export interface Memory {
  id: string;
  personId: string;
  title: string;
  description: string;
  imageUrl?: string;
  type: "PHOTO" | "DOCUMENT" | "STORY" | "AUDIO";
  dateEstimate?: string;
  createdBy: string;
  createdAt: string;
}

export interface LifeEvent {
  id: string;
  personId: string;
  title: string;
  year: number;
  description: string;
  location?: string;
}
