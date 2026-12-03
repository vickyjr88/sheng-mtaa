import { isAxiosError } from 'axios'
import { apiClient } from './client'
import type { AppUser, MemberProfile, ProfileUpdate } from '../types/api'

export async function verifyFirebaseToken(token: string) {
  const { data } = await apiClient.post<AppUser>('/verify_firebase_token', { token })
  return data
}

// Anyone's public profile, by slug. Signed in, `is_self` says if it is yours.
export async function fetchProfile(slug: string) {
  const { data } = await apiClient.get<MemberProfile>(`/v2/users/${encodeURIComponent(slug)}/profile`)
  return data
}

// Your own account only (the server checks). Returns the updated user.
export async function updateProfile(userId: number, changes: ProfileUpdate) {
  const { data } = await apiClient.patch<AppUser>(`/v2/users/${userId}`, changes)
  return data
}

// The users endpoints answer validation failures with a JSON array of
// messages, e.g. ["Username has already been taken"].
export function profileErrorMessages(error: unknown): string[] {
  if (isAxiosError(error) && Array.isArray(error.response?.data)) return error.response.data as string[]
  return ["Couldn't save your profile. Try again."]
}
