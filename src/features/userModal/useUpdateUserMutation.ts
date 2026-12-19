import {useMutation, useQueryClient} from '@tanstack/react-query';
import {myUserDataOptions, userOptions} from '../../hooks/dataOptions';
import {
  onMutateError,
  updateCacheOnSuccess,
  updateUserMutationFn,
} from '../../hooks/mutationOptions';
import {useOscarAppContext} from '../../providers/AppContext';
import {useNotifications} from '../../providers/NotificationContext';
import {MyUserDataSchema} from '../../types/APIDataSchema';

export type UpdateUserMutation = ReturnType<typeof useUpdateUserMutation>;

// * Mutation for PUT /api/users, which updates the active user's own data.
export default function useUpdateUserMutation(errorMessage: string) {
  const queryClient = useQueryClient();
  const notifications = useNotifications();
  const {activeUserId, setActiveUser} = useOscarAppContext();
  if (activeUserId === null)
    throw new Error('Tried to update user data with no active user.');

  return useMutation({
    mutationFn: updateUserMutationFn(),
    onSuccess: async (response, variables) => {
      await updateCacheOnSuccess(
        myUserDataOptions(activeUserId).queryKey,
        MyUserDataSchema.parse,
        queryClient,
      )(response);
      if (variables.username !== undefined) {
        // * The header shows the active user's name, so update it (and its hint
        // * cookie), and refresh the user list so other views pick up the new name.
        const updated = queryClient.getQueryData(
          myUserDataOptions(activeUserId).queryKey,
        );
        if (updated) {
          setActiveUser({id: activeUserId, username: updated.username});
        }
        await queryClient.refetchQueries({queryKey: userOptions().queryKey});
      }
    },
    onError: onMutateError(errorMessage, notifications),
  });
}
