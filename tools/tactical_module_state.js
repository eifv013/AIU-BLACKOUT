// Server response adapter. Not wired into live combat or account saves.
'use strict';
function normalizeModuleStatus(raw) {
  if (!raw || !Number.isInteger(raw.slots) || raw.slots < 3 || raw.slots > 8 ||
      !Number.isSafeInteger(raw.revision) || raw.revision < 0 ||
      !Array.isArray(raw.owned) || !Array.isArray(raw.equipped) ||
      !raw.levels || typeof raw.levels !== 'object' ||
      (!raw.slot_map && !raw.equipped_slots) || typeof (raw.slot_map || raw.equipped_slots) !== 'object' || Array.isArray(raw.slot_map || raw.equipped_slots))
    throw new Error('Invalid module status');
  const catalog = new Set('fire crit critpower pierce health armor heal barrier cool range duration velocity speed magnet evade slowres xp credit core mastery boss elite shield artifact'.split(' '));
  const owned = new Set(raw.owned);
  if (owned.size !== raw.owned.length || [...owned].some(id => !catalog.has(id) || !Number.isInteger(raw.levels[id]) || raw.levels[id] < 1 || raw.levels[id] > 10))
    throw new Error('Invalid module ownership');
  const slotMap = raw.slot_map || raw.equipped_slots;\n  if (raw.slot_map && raw.equipped_slots && JSON.stringify(raw.slot_map) !== JSON.stringify(raw.equipped_slots)) throw new Error('Conflicting slot maps');\n  const slots = Array(raw.slots).fill(null);
  const used = new Set();
  for (const [key, id] of Object.entries(slotMap)) {
    const slot = Number(key);
    if (!Number.isInteger(slot) || String(slot) !== key || slot < 1 || slot > raw.slots || !owned.has(id) || used.has(id))
      throw new Error('Invalid module slot');
    slots[slot - 1] = id;
    used.add(id);
  }
  const equipped = slots.filter(id => id !== null);
  if (equipped.length !== raw.equipped.length || equipped.some((id, i) => id !== raw.equipped[i]))
    throw new Error('Inconsistent module status');
  return { slots, equipped, owned: [...owned], levels: Object.fromEntries([...owned].map(id => [id, raw.levels[id]])), revision: raw.revision };
}
if (typeof module !== 'undefined') module.exports = { normalizeModuleStatus };
