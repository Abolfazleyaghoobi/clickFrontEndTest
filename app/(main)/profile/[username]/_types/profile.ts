import type { IconType } from "react-icons";

export interface Certificate {
  id: string;
  title: string;
  key: string;
  icon?: IconType;
  letter?: string;
  color: string;
  bg?: string;
  border?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  tags: string[];
  href?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: IconType;
  unlocked: boolean;
}

export interface ProfileData {
  name: string;
  username: string;
  bio: string;
  avatarUrl: string;
  bannerUrl: string;
  githubUrl: string | null;
  portfolioUrl: string | null;
  level: number;
  xp: number;
  xpToNextLevel: number;
  stepBalance: number;
  accountToken: string | null;
  certificates: Certificate[];
  projects: Project[];
  achievements: Achievement[];
}
