import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {useSuspenseQuery} from '@tanstack/react-query';
import * as React from 'react';
import {myUserDataOptions} from '../../../hooks/dataOptions';
import {useOscarAppContext} from '../../../providers/AppContext';
import UserDataField from '../UserDataField';
import useUpdateUserMutation, {
  UpdateUserMutation,
} from '../useUpdateUserMutation';
import LetterboxdSearchBar from './SearchBar';

export default function LetterboxdField() {
  const {activeUserId} = useOscarAppContext();
  if (activeUserId === null)
    throw new Error('Loading Letterboxd field with no active user. How?');
  const mutation = useUpdateUserMutation(
    'Failed to update letterboxd username.',
  );
  const {data} = useSuspenseQuery(myUserDataOptions(activeUserId));

  return (
    <UserDataField
      editableComponent={EditableLetterboxdField}
      editableComponentProps={{
        mutation: mutation,
      }}
      label="Letterboxd"
      localValue={
        mutation.isPending ? mutation.variables.letterboxd : data.letterboxd
      }
      remoteValue={data.letterboxd}
    />
  );
}

function EditableLetterboxdField({
  activeUserId: _activeUserId,
  mutation,
  onCancel,
}: {
  activeUserId: UserId;
  mutation: UpdateUserMutation;
  onCancel: () => void;
}): React.ReactNode {
  const [letterboxdId, setLetterboxdId] = React.useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutation.mutate({letterboxd: letterboxdId});
    onCancel();
  };

  return (
    <Card component="form" onSubmit={handleSubmit} sx={{padding: 2}}>
      <Stack direction="column" spacing={2}>
        <LetterboxdSearchBar setter={setLetterboxdId} />
        <Stack direction="row" spacing={2}>
          <Button
            onClick={() => {
              mutation.mutate({letterboxd: letterboxdId});
              onCancel();
            }}
            variant="contained">
            Submit
          </Button>
          <Button onClick={onCancel} variant="outlined">
            Cancel
          </Button>
        </Stack>
        <Typography fontStyle="italic" variant="caption">
          Other users may be able to see your letterboxd username.
        </Typography>
      </Stack>
    </Card>
  );
}
