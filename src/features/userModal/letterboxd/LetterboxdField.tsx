import {Button, Link} from '@mui/material';
import {useSuspenseQuery} from '@tanstack/react-query';
import * as React from 'react';
import {myUserDataOptions} from '../../../hooks/dataOptions';
import {useOscarAppContext} from '../../../providers/AppContext';
import {EmptyValue, FieldRow, InlineEditForm} from '../ProfileRows';
import useUpdateUserMutation from '../useUpdateUserMutation';
import LetterboxdSearchBar from './SearchBar';

const NOTE =
  'Other users can see your Letterboxd username. Films you log there are marked seen here.';

export default function LetterboxdField(): React.ReactElement {
  const {activeUserId} = useOscarAppContext();
  if (activeUserId === null)
    throw new Error('Loading Letterboxd field with no active user. How?');
  const mutation = useUpdateUserMutation(
    'Failed to update letterboxd username.',
  );
  const {data} = useSuspenseQuery(myUserDataOptions(activeUserId));
  const [isEditing, setIsEditing] = React.useState(false);
  const [picked, setPicked] = React.useState<string | null>(null);

  const current = mutation.isPending
    ? (mutation.variables.letterboxd ?? null)
    : data.letterboxd;

  if (!isEditing) {
    return (
      <FieldRow
        action={
          <Button
            onClick={() => {
              setPicked(null);
              setIsEditing(true);
            }}>
            {current ? 'Change' : 'Connect'}
          </Button>
        }
        label="Letterboxd"
        note={NOTE}
        value={
          current ? (
            <Link
              href={`https://letterboxd.com/${encodeURIComponent(current)}/`}
              rel="noopener noreferrer"
              target="_blank"
              underline="hover">
              {current}
            </Link>
          ) : (
            <EmptyValue>Not connected</EmptyValue>
          )
        }
      />
    );
  }

  const save = (value: string | null) => {
    mutation.mutate({letterboxd: value});
    setIsEditing(false);
  };
  return (
    <InlineEditForm
      extraAction={
        data.letterboxd ? (
          <Button color="error" onClick={() => save(null)}>
            Disconnect
          </Button>
        ) : undefined
      }
      note={NOTE}
      onCancel={() => setIsEditing(false)}
      onSubmit={() => {
        if (picked !== null) save(picked);
      }}
      saveDisabled={picked === null}>
      <LetterboxdSearchBar setter={setPicked} />
    </InlineEditForm>
  );
}
