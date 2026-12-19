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
  const {activeUserId, setActiveUserId} = useOscarAppContext();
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
        // * The displayed username lives in the user list (and a cookie synced from it),
        // * so refresh the list, then re-sync the active user to pick up the new name.
        await queryClient.refetchQueries({queryKey: userOptions().queryKey});
        setActiveUserId(activeUserId);
      }
    },
    onError: onMutateError(errorMessage, notifications),
  });
}
