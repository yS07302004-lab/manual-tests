import type { Keyframe } from '../types';
import { JOINT_LIMITS, ZERO_POSE, clampPose, type JointName, type Pose } from './kinematics';

const JOINTS = Object.keys(JOINT_LIMITS) as JointName[];

/** 書かれていない関節は前のキーフレームの値を引き継ぐ（最初は0） */
export function resolveKeyframes(keyframes: Keyframe[]): { t: number; pose: Pose }[] {
  const sorted = [...keyframes].sort((a, b) => a.t - b.t);
  let prev: Pose = { ...ZERO_POSE };
  return sorted.map((k) => {
    const pose = { ...prev };
    for (const j of JOINTS) if (typeof k[j] === 'number') pose[j] = k[j];
    prev = pose;
    return { t: k.t, pose: clampPose(pose) };
  });
}

const ease = (x: number) => x * x * (3 - 2 * x); // なめらかに加減速

export function poseAt(frames: { t: number; pose: Pose }[], t: number): Pose {
  if (frames.length === 0) return { ...ZERO_POSE };
  if (t <= frames[0].t) return frames[0].pose;
  for (let i = 1; i < frames.length; i++) {
    const a = frames[i - 1],
      b = frames[i];
    if (t <= b.t) {
      const u = b.t === a.t ? 1 : ease((t - a.t) / (b.t - a.t));
      const out = { ...a.pose };
      for (const j of JOINTS) out[j] = a.pose[j] + (b.pose[j] - a.pose[j]) * u;
      return out;
    }
  }
  return frames[frames.length - 1].pose;
}

export const inRange = (r: [number, number], t: number) => t >= r[0] && t <= r[1];
