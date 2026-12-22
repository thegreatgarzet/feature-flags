import type { FlagRules } from './types.js';
import { createHash } from "node:crypto";

export function getBucket(flagKey: string, userId: string): number {
    const hashInput = `${flagKey}:${userId}`;
  
    const buffer = createHash("sha256").update(hashInput).digest();
  
    const intConverted = buffer.readUint32BE(0);
  
    return intConverted % 100;
}

export function isFlagActive(flag: FlagRules, userId: string, now: Date): boolean {
      if(flag.archivedAt!==null){
        return false
      }
      if(!flag.enabled){
        return false
      }
  
      if(flag.startsAt!==null && now < flag.startsAt){
        return false
      }

      if(flag.endsAt!==null && now >= flag.endsAt){
        return false
      }

      if(getBucket(flag.key, userId) < flag.rolloutPercent){
        return true
      }

      return false
}
