export const MAX_VOICE_NOTE_DURATION_MS = 15_000
export const MAX_VOICE_NOTE_BYTES = 128 * 1024
export const MAX_VOICE_NOTE_MESSAGE_BYTES = 192 * 1024
export const MAX_VOICE_NOTE_HISTORY = 10

export const VOICE_NOTE_MIME_TYPES = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4']

export function isAllowedVoiceNoteMime(mime) {
  const type = String(mime || '').split(';', 1)[0].toLowerCase()
  return VOICE_NOTE_MIME_TYPES.some((candidate) => candidate.split(';', 1)[0] === type)
}
