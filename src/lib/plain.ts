/** The site shows no long dashes. Older posts and reviews in the database have some: the dash becomes " - ", the words stay as they are. */
export const plain = (text: string): string => text.replace(/\s*[\u2013\u2014]\s*/g, " - ");
