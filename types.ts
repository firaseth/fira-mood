
export interface ArtParameters {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  particleCount: number;
  speed: number;
  turbulence: number;
  particleSize: number;
  lifeSpan: number;
  shape: 'circle' | 'line' | 'star' | 'glow';
  motionType: 'flow' | 'random' | 'orbit' | 'vortex';
  feelingTitle: string;
  description: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}
