import {Button, Card, Stack, TextField, Typography} from '@mui/material';
import * as React from 'react';

type Props = {
  activeUserId: UserId;
  onCancel: () => void;
  label: string;
  initialValue: string;
  // * Returns an error message, or null if the value is acceptable
  validate: (value: string) => string | null;
  onSubmit: (value: string) => void;
  inputType?: React.InputHTMLAttributes<unknown>['type'];
  caption?: string;
};

export default function EditableTextField({
  activeUserId: _activeUserId,
  onCancel,
  label,
  initialValue,
  validate,
  onSubmit,
  inputType = 'text',
  caption,
}: Props): React.ReactNode {
  const [value, setValue] = React.useState(initialValue);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = value.trim();
    const validationError = validate(trimmed);
    if (validationError !== null) {
      setError(validationError);
      return;
    }
    if (trimmed !== initialValue) {
      onSubmit(trimmed);
    }
    onCancel();
  };

  return (
    <Card component="form" noValidate onSubmit={handleSubmit} sx={{padding: 2}}>
      <Stack direction="column" spacing={2}>
        <TextField
          autoFocus
          error={error !== null}
          fullWidth
          helperText={error}
          label={label}
          onChange={e => {
            setValue(e.target.value);
            setError(null);
          }}
          size="small"
          type={inputType}
          value={value}
        />
        <Stack direction="row" spacing={2}>
          <Button type="submit" variant="contained">
            Submit
          </Button>
          <Button onClick={onCancel} variant="outlined">
            Cancel
          </Button>
        </Stack>
        {caption !== undefined ? (
          <Typography fontStyle="italic" variant="caption">
            {caption}
          </Typography>
        ) : null}
      </Stack>
    </Card>
  );
}
