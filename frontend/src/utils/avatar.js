export const AVATAR_COUNT = 12;
export const avatarIndex = (id) => (Math.abs(Number(id) || 0) % AVATAR_COUNT) + 1;
