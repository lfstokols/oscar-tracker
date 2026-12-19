// Picks the people from a movie's TMDB credits who are relevant to a
// nomination: the cinematographer for Cinematography, the nominated actor
// (and their character) for acting categories, and so on.
//
// TMDB's crew list is not the Academy's nominee list, so this is the
// matching department's key credits, not the official nominees.
import {CategoryType} from '../types/Enums';
import {TMDBCastMember, TMDBCredits} from '../types/TMDBTypes';

export type NominationCredit = {
  id: number;
  name: string;
  role: string; // e.g. "Director of Photography" or "as Victor Frankenstein"
  profilePath: string | null;
};

export type NominationCredits = {
  credits: NominationCredit[];
  hiddenCount: number; // how many more matched than we show
};

const MAX_CREDITS = 4;

const DIRECTOR = ['Director'];
const PRODUCER = ['Producer'];
const SOURCE_MATERIAL = [
  'Novel',
  'Book',
  'Play',
  'Theatre Play',
  'Short Story',
  'Comic Book',
  'Graphic Novel',
  'Characters',
  'Author',
];

//* TMDB crew jobs to show for each category, in priority order.
//* Acting categories are handled separately (matched against the cast).
const CATEGORY_JOBS: Partial<Record<string, string[]>> = {
  [CategoryType.best_picture]: PRODUCER,
  [CategoryType.director]: DIRECTOR,
  [CategoryType.original_screenplay]: ['Screenplay', 'Writer', 'Story'],
  [CategoryType.adapted_screenplay]: [
    'Screenplay',
    'Writer',
    ...SOURCE_MATERIAL,
  ],
  [CategoryType.cinematography]: ['Director of Photography'],
  [CategoryType.editing]: ['Editor'],
  [CategoryType.casting]: ['Casting', 'Casting Director'],
  [CategoryType.score]: ['Original Music Composer', 'Music'],
  [CategoryType.sound]: [
    'Supervising Sound Editor',
    'Sound Re-Recording Mixer',
    'Production Sound Mixer',
  ],
  [CategoryType.production_design]: ['Production Design', 'Set Decoration'],
  [CategoryType.costumes]: ['Costume Design', 'Costume Designer'],
  [CategoryType.makeup_and_hair]: [
    'Makeup Designer',
    'Hair Designer',
    'Makeup Department Head',
    'Hair Department Head',
    'Prosthetic Designer',
    'Prosthetic Makeup Artist',
  ],
  [CategoryType.visual_effects]: [
    'Visual Effects Supervisor',
    'Special Effects Supervisor',
  ],
  [CategoryType.animated_feature]: [...DIRECTOR, ...PRODUCER],
  [CategoryType.documentary]: [...DIRECTOR, ...PRODUCER],
  [CategoryType.foreign_film]: DIRECTOR,
  [CategoryType.animated_short]: [...DIRECTOR, ...PRODUCER],
  [CategoryType.live_action_short]: [...DIRECTOR, ...PRODUCER],
  [CategoryType.documentary_short]: [...DIRECTOR, ...PRODUCER],
};

const ACTING_CATEGORIES: string[] = [
  CategoryType.best_actor,
  CategoryType.best_actress,
  CategoryType.supporting_actor,
  CategoryType.supporting_actress,
];

export function isActingCategory(categoryId: string): boolean {
  return ACTING_CATEGORIES.includes(categoryId);
}

//* Lowercase, strip accents and punctuation: "Timothée" matches "Timothee".
export function normalizeName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

//* The cast member a nomination note (an actor's name) refers to, if any.
export function findNominatedCastMember(
  note: string | null,
  cast: TMDBCastMember[],
): TMDBCastMember | undefined {
  if (!note) return undefined;
  const target = normalizeName(note);
  return cast.find(member => normalizeName(member.name) === target);
}

export function getNominationCredits(
  categoryId: string,
  note: string | null,
  credits: TMDBCredits | undefined,
): NominationCredits {
  const empty = {credits: [], hiddenCount: 0};
  if (!credits) return empty;

  if (isActingCategory(categoryId)) {
    const member = findNominatedCastMember(note, credits.cast);
    if (!member) return empty;
    return {
      credits: [
        {
          id: member.id,
          name: member.name,
          role: member.character ? `as ${member.character}` : 'Actor',
          profilePath: member.profile_path,
        },
      ],
      hiddenCount: 0,
    };
  }

  const jobs = CATEGORY_JOBS[categoryId];
  if (!jobs) return empty;

  //* One entry per person, listing every relevant job they held,
  //* ordered by the first (most important) job that matched.
  const byPerson = new Map<
    number,
    NominationCredit & {jobs: string[]; rank: number}
  >();
  for (const member of credits.crew) {
    const rank = jobs.indexOf(member.job);
    if (rank === -1) continue;
    const existing = byPerson.get(member.id);
    if (existing) {
      if (!existing.jobs.includes(member.job)) existing.jobs.push(member.job);
      existing.rank = Math.min(existing.rank, rank);
    } else {
      byPerson.set(member.id, {
        id: member.id,
        name: member.name,
        role: '',
        profilePath: member.profile_path,
        jobs: [member.job],
        rank,
      });
    }
  }
  const all = [...byPerson.values()]
    .sort((a, b) => a.rank - b.rank)
    .map(({id, name, profilePath, jobs: personJobs}) => ({
      id,
      name,
      profilePath,
      role: personJobs.join(', '),
    }));
  return {
    credits: all.slice(0, MAX_CREDITS),
    hiddenCount: Math.max(0, all.length - MAX_CREDITS),
  };
}
