import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query';
import * as React from 'react';
import {z} from 'zod';
import {myUserDataOptions} from '../../../hooks/dataOptions';
import {
  onMutateError,
  updateCacheOnSuccess,
  updateUserMutationFn,
} from '../../../hooks/mutationOptions';
import {useOscarAppContext} from '../../../providers/AppContext';
import {useNotifications} from '../../../providers/NotificationContext';
import {MyUserDataSchema} from '../../../types/APIDataSchema';
import UserDataField from '../UserDataField';
import LetterboxdSearchBar from './SearchBar';

export default function LetterboxdField() {
  const queryClient = useQueryClient();
  const notifications = useNotifications();
  const {activeUserId} = useOscarAppContext();
  if (activeUserId === null)
    throw new Error('Loading Letterboxd field with no active user. How?');
  const mutation = useMutation({
    mutationFn: updateUserMutationFn(),
    onSuccess: updateCacheOnSuccess(
      myUserDataOptions(activeUserId).queryKey,
      MyUserDataSchema.parse,
      queryClient,
    ),
    onError: onMutateError(
      'Failed to update letterboxd username.',
      notifications,
    ),
  });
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
  mutation: ReturnType<
    typeof useMutation<
      Response,
      unknown,
      Partial<z.input<typeof MyUserDataSchema>>
    >
  >;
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
