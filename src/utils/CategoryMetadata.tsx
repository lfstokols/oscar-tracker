import type {SvgIconProps} from '@mui/material/SvgIcon/SvgIcon';
import countries from '../assets/countries.json';
import musicVideos from '../assets/musicVideos.json';

import 'flag-icons/css/flag-icons.min.css';
import {
  ACTING_GROUPING_COLOR,
  ART_GROUPING_COLOR,
  AUDIO_GROUPING_COLOR,
  BEST_IN_CLASS_GROUPING_COLOR,
  BIG_THREE_GROUPING_COLOR,
  FILMKRAFT_GROUPING_COLOR,
  SHORT_GROUPING_COLOR,
} from '../config/StyleChoices';
import {CategoryType, Grouping} from '../types/Enums';
import {
  ActorIcon,
  ActressIcon,
  AdaptedScreenplayIcon,
  AnimatedFeatureIcon,
  AnimatedShortIcon,
  BestPictureIcon,
  CastingIcon,
  CinematographyIcon,
  CostumeDesignIcon,
  DirectingIcon,
  DocumentaryFeatureIcon,
  DocumentaryShortIcon,
  FilmEditingIcon,
  InternationalFeatureIcon,
  LiveActionShortIcon,
  MakeupAndHairIcon,
  OriginalScoreIcon,
  OriginalScreenplayIcon,
  OriginalSongIcon,
  ProductionDesignIcon,
  SoundIcon,
  SupportingActorIcon,
  SupportingActressIcon,
  VisualEffectsIcon,
} from './categoryIcons';

const countryCodes: {name: string; flag: string; code: string}[] = countries;
const songUrls: {title: string; url: string}[] = musicVideos;

export function getFlag(country: string): React.ReactNode {
  //* Convert country names to 2-letter ISO country codes
  const data = countryCodes.find(c => c.name === country);
  if (!data) return '';
  return <span className={`fi fi-${data.code.toLowerCase()}`} />;
}

export function getSong(song: string): React.ReactNode {
  const url = songUrls.find(s => s.title === song)?.url;
  if (!url) return song;
  return (
    <a
      href={url}
      style={{
        marginLeft: '4px',
        textDecoration: 'none',
        color: 'inherit',
        display: 'inline-flex',
        alignItems: 'baseline',
        gap: '4px',
      }}>
      <svg
        height="1.25em"
        style={{fill: '#FF0000', position: 'relative', top: '4px'}}
        viewBox="0 0 24 24">
        <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
      </svg>
      {song}
    </a>
  );
}

export function getCategoryIcon(
  category: Category,
  fontSize: SvgIconProps['fontSize'] = 'inherit',
): React.ReactNode {
  const Component = getIconNameForCategory(category);

  return (
    <Component
      fontSize={fontSize}
      htmlColor={getGroupingColor(category.grouping)}
    />
  );
}

export function getGroupingColor(grouping: Grouping): string {
  switch (grouping) {
    case Grouping.big_three:
      return BIG_THREE_GROUPING_COLOR;
    case Grouping.acting:
      return ACTING_GROUPING_COLOR;
    case Grouping.art:
      return ART_GROUPING_COLOR;
    case Grouping.audio:
      return AUDIO_GROUPING_COLOR;
    case Grouping.filmkraft:
      return FILMKRAFT_GROUPING_COLOR;
    case Grouping.best_in_class:
      return BEST_IN_CLASS_GROUPING_COLOR;
    case Grouping.short:
      return SHORT_GROUPING_COLOR;
  }
}

function getIconNameForCategory(
  category: Category,
): React.ComponentType<SvgIconProps> {
  switch (category.id as CategoryType) {
    // Big Three
    case CategoryType.best_picture:
      return BestPictureIcon;
    case CategoryType.director:
      return DirectingIcon;
    case CategoryType.original_screenplay:
      return OriginalScreenplayIcon;
    case CategoryType.adapted_screenplay:
      return AdaptedScreenplayIcon;

    // Acting
    case CategoryType.best_actor:
      return ActorIcon;
    case CategoryType.best_actress:
      return ActressIcon;
    case CategoryType.supporting_actor:
      return SupportingActorIcon;
    case CategoryType.supporting_actress:
      return SupportingActressIcon;

    // Art
    case CategoryType.costumes:
      return CostumeDesignIcon;
    case CategoryType.makeup_and_hair:
      return MakeupAndHairIcon;
    case CategoryType.production_design:
      return ProductionDesignIcon;
    case CategoryType.visual_effects:
      return VisualEffectsIcon;

    // Audio
    case CategoryType.score:
      return OriginalScoreIcon;
    case CategoryType.original_song:
      return OriginalSongIcon;
    case CategoryType.sound:
      return SoundIcon;

    // Filmkraft
    case CategoryType.cinematography:
      return CinematographyIcon;
    case CategoryType.editing:
      return FilmEditingIcon;
    case CategoryType.casting:
      return CastingIcon;

    // Best in Class
    case CategoryType.animated_feature:
      return AnimatedFeatureIcon;
    case CategoryType.foreign_film:
      return InternationalFeatureIcon;
    case CategoryType.documentary:
      return DocumentaryFeatureIcon;

    // Shorts
    case CategoryType.animated_short:
      return AnimatedShortIcon;
    case CategoryType.live_action_short:
      return LiveActionShortIcon;
    case CategoryType.documentary_short:
      return DocumentaryShortIcon;
  }
}
