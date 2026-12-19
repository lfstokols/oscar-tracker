import {z} from 'zod';
import {API_BASE_URL} from '../../../config/GlobalConstants';
import {Endpoints} from '../../../types/Enums';

export interface LProfile {
  username: string;
  fullName: string;
  avatar: string;
}

const ApiMembers = z.array(
  z.object({
    username: z.string(),
    displayName: z.string(),
    avatar: z.string().nullable(),
  }),
);

export default async function SearchProfileDatabase(
  snippet: string,
): Promise<LProfile[]> {
  const base_url = `${API_BASE_URL}/${Endpoints.letterboxdSearch}`;
  const url = `${base_url}?searchTerm=${encodeURIComponent(snippet)}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Letterboxd search failed (${response.status})`);
  }
  const members = ApiMembers.parse(await response.json());
  return members.map(m => ({
    username: m.username,
    fullName: m.displayName,
    avatar: m.avatar ?? '',
  }));
}
