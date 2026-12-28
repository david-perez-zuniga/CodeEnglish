// Cola de oraciones pendientes de un nivel de traducción.
// Al fallar se muestra la respuesta correcta y la oración fallada pasa al
// final de la cola para que la siguiente oración sea distinta; vuelve a
// aparecer más adelante para intentarla de nuevo.
export const rotateAfterFailure = (queue: number[]): number[] => {
  if (queue.length <= 1) return [...queue];
  const [head, ...rest] = queue;
  return [...rest, head];
};

// Al acertar la oración se elimina de la cola (queda dominada).
export const removeAfterSuccess = (queue: number[]): number[] => queue.slice(1);
