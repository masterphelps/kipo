// Only KiPo's own chats. The page acts with the full dashboard rights of the
// person using it, and the record of which chats are KiPo's is data an agent
// session could try to steer (it reads GitHub issues and works unattended). So
// before KiPo messages, closes or moves a chat, the chat must carry the name
// KiPo gives that effort's chats (backend: initiatives.session_name):
// kipo-<owner>-<repo>-<n>-<conversation>. Any other chat is left alone.
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, '-')
export const effortSlotPrefix = (repo: string, number: number | string) => {
  const [owner, ...rest] = repo.split('/')
  return slug(`kipo-${owner}-${rest.join('/')}-${number}-`)
}
export const ownsSlot = (repo: string, number: number | string, slot: unknown): slot is string => {
  const prefix = effortSlotPrefix(repo, number)
  return typeof slot === 'string' && slot.length > prefix.length && slot.startsWith(prefix)
}
export class NotKipoSession extends Error {
  constructor(slot: unknown) { super(`${String(slot)} isn't a KiPo session for this effort: left alone`) }
}
