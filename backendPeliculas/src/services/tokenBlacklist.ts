const blacklist = new Set<string>();

export const invalidarToken = (token: string): void => {
  blacklist.add(token);
};

export const estaInvalidado = (token: string): boolean => blacklist.has(token);