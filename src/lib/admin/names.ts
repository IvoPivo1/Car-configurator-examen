/** Two names are the same if only capitals or spaces around them differ. */
export const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
