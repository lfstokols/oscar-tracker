import LaunchIcon from '@mui/icons-material/Launch';
import {
  Box,
  Card,
  CardContent,
  Divider,
  Link,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import Entry from '../../../components/SingleNomEntry';
import {useNavigateToFilterState} from '../../../hooks/useFilterState';
import {CategoryList, NomList} from '../../../types/APIDataSchema';
import {
  CategoryType,
  Grouping,
  grouping_display_names,
} from '../../../types/Enums';
import {TMDBCredits} from '../../../types/TMDBTypes';
import {getFlag, getSong} from '../../../utils/CategoryMetadata';
import {
  getNominationCredits,
  isActingCategory,
} from '../../../utils/nominationCredits';

type NominationWithCategory = {
  nom: NomList[0];
  category: CategoryList[0];
};

function groupNominationsByGrouping(
  nominations: NomList,
  categories: CategoryList,
): Record<Grouping, NominationWithCategory[]> {
  const result: Record<Grouping, NominationWithCategory[]> = {} as Record<
    Grouping,
    NominationWithCategory[]
  >;
  for (const grouping of Object.values(Grouping)) {
    result[grouping] = nominations
      .map(nom => {
        const category = categories.find(cat => cat.id === nom.categoryId);
        if (!category) return null;
        if (category.grouping === grouping) {
          return {nom, category};
        }
        return null;
      })
      .filter((item): item is NominationWithCategory => item !== null);
  }
  return result;
}

export default function NominationsCard({
  categories,
  credits,
  movieNominations,
}: {
  categories: CategoryList;
  //* TMDB credits, used to show who did the nominated work; undefined
  //* while loading or if TMDB is unavailable
  credits: TMDBCredits | undefined;
  movieNominations: NomList;
}): React.ReactElement {
  const groupingList = Object.values(Grouping);
  // Group nominations by category grouping
  const nominationsByGrouping = groupNominationsByGrouping(
    movieNominations,
    categories,
  );

  return (
    <Card sx={{width: '100%'}}>
      <CardContent sx={{width: '100%'}}>
        <Typography sx={{fontWeight: 'bold', mb: 2}} variant="h6">
          Nominations
        </Typography>
        <Stack spacing={3}>
          {groupingList.map(grouping => {
            const noms = nominationsByGrouping[grouping];
            if (noms.length === 0) {
              return null;
            }
            return (
              <NominationsGroup
                key={grouping}
                categories={categories}
                credits={credits}
                grouping={grouping}
                nominations={noms}
              />
            );
          })}
        </Stack>
      </CardContent>
    </Card>
  );
}

function NominationsGroup({
  categories,
  credits,
  grouping,
  nominations,
}: {
  categories: CategoryList;
  credits: TMDBCredits | undefined;
  grouping: Grouping;
  nominations: NominationWithCategory[];
}): React.ReactElement {
  const displayName = grouping_display_names[grouping] || grouping;

  return (
    <Box>
      <Typography sx={{fontWeight: 'bold', mb: 1.5}} variant="subtitle1">
        {displayName}
      </Typography>
      <Divider sx={{mb: 1.5}} />
      <Stack spacing={1.5}>
        {nominations.map(({category, nom}) => (
          <NominationEntry
            key={`${nom.categoryId}-${nom.note}`}
            categories={categories}
            category={category}
            credits={credits}
            nom={nom}
          />
        ))}
      </Stack>
    </Box>
  );
}

function NominationNote({
  nom,
  category,
}: {
  nom: NomList[0];
  category: CategoryList[0];
}): React.ReactNode {
  if (!nom.note) {
    return null;
  }
  if (category.id === CategoryType.foreign_film) {
    return (
      <Typography variant="body2">
        {getFlag(nom.note)} {nom.note}
      </Typography>
    );
  } else if (category.id === CategoryType.original_song) {
    return <Typography variant="body2">{getSong(nom.note)}</Typography>;
  } else {
    return (
      <Typography variant="body2">
        <i>{nom.note}</i>
      </Typography>
    );
  }
}

function NominationEntry({
  categories,
  category,
  credits,
  nom,
}: {
  categories: CategoryList;
  category: CategoryList[0];
  credits: TMDBCredits | undefined;
  nom: NomList[0];
}): React.ReactElement {
  const navigateToFilterState = useNavigateToFilterState();
  return (
    <Paper elevation={1} sx={{p: 1.5}}>
      <Stack alignItems="flex-start" direction="row" spacing={1}>
        <Typography sx={{flex: 1}} variant="body1">
          <Entry categories={categories} includeNote={false} nom={nom} />
        </Typography>
        <NominationNote category={category} nom={nom} />
        <Link
          href="#"
          onClick={e => {
            e.preventDefault();
            navigateToFilterState({
              categories: [category.id],
              watchstatus: [],
            });
          }}
          sx={{alignItems: 'center', display: 'flex'}}>
          <LaunchIcon fontSize="small" />
        </Link>
      </Stack>
      <NominationCreditsLine
        categoryId={category.id}
        credits={credits}
        note={nom.note}
      />
    </Paper>
  );
}

function NominationCreditsLine({
  categoryId,
  credits,
  note,
}: {
  categoryId: string;
  credits: TMDBCredits | undefined;
  note: string | null;
}): React.ReactNode {
  const {credits: people, hiddenCount} = getNominationCredits(
    categoryId,
    note,
    credits,
  );
  if (people.length === 0) {
    return null;
  }
  //* The actor's name is already in the note, so only add the character
  if (isActingCategory(categoryId)) {
    return (
      <Typography color="text.secondary" sx={{mt: 0.5}} variant="body2">
        {people[0].role}
      </Typography>
    );
  }
  return (
    <Stack
      columnGap={2}
      direction="row"
      flexWrap="wrap"
      rowGap={0.25}
      sx={{mt: 0.5}}>
      {people.map(person => (
        <Typography key={person.id} color="text.secondary" variant="body2">
          <Box component="span" sx={{color: 'text.primary'}}>
            {person.name}
          </Box>
          {' \u00b7 '}
          {person.role}
        </Typography>
      ))}
      {hiddenCount > 0 ? (
        <Typography color="text.secondary" variant="body2">
          +{hiddenCount} more
        </Typography>
      ) : null}
    </Stack>
  );
}
