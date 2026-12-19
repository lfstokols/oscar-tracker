import {Box, Button, Divider, Paper, Stack, Typography} from '@mui/material';
import {alpha} from '@mui/material/styles';
import * as React from 'react';

//* Layout pieces for the edit-profile dialog: titled groups of rows in an
//* outlined card, like a settings page.

export function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <Box component="section">
      <Typography
        color="text.secondary"
        component="h3"
        sx={{display: 'block', px: 0.5, mb: 0.75, lineHeight: 2}}
        variant="overline">
        {title}
      </Typography>
      <Paper
        sx={{
          borderRadius: 2,
          overflow: 'hidden',
          bgcolor: theme => alpha(theme.palette.text.primary, 0.035),
        }}
        variant="outlined">
        <Stack divider={<Divider />}>{children}</Stack>
      </Paper>
    </Box>
  );
}

const noteSx = {fontSize: '0.8125rem', lineHeight: 1.45} as const;

const rowSx = {
  px: 2,
  py: 1.5,
  display: 'flex',
  alignItems: 'center',
  gap: 2,
  minHeight: 64,
} as const;

//* A label over its value, with an optional note below and an action on the right.
export function FieldRow({
  label,
  value,
  note,
  action,
}: {
  label: string;
  value: React.ReactNode;
  note?: string;
  action?: React.ReactNode;
}): React.ReactElement {
  return (
    <Box sx={rowSx}>
      <Box sx={{flex: 1, minWidth: 0}}>
        <Typography color="text.secondary" variant="body2">
          {label}
        </Typography>
        <Typography component="div" noWrap variant="body1">
          {value}
        </Typography>
        {note !== undefined && (
          <Typography color="text.secondary" sx={{...noteSx, mt: 0.25}}>
            {note}
          </Typography>
        )}
      </Box>
      {action}
    </Box>
  );
}

//* A title and description on the left, a control on the right.
export function ActionRow({
  title,
  description,
  action,
}: {
  title: React.ReactNode;
  description: string;
  action: React.ReactNode;
}): React.ReactElement {
  return (
    <Box sx={rowSx}>
      <Box sx={{flex: 1, minWidth: 0}}>
        <Typography variant="body1">{title}</Typography>
        <Typography color="text.secondary" variant="body2">
          {description}
        </Typography>
      </Box>
      {action}
    </Box>
  );
}

//* Muted text for a field with no value.
export function EmptyValue({children}: {children: string}) {
  return (
    <Typography color="text.disabled" component="span" fontStyle="italic">
      {children}
    </Typography>
  );
}

//* The editing state of a row: the input(s), then Cancel / Save on the right.
//* Escape cancels. `extraAction` sits at the left of the button row.
export function InlineEditForm({
  children,
  note,
  onSubmit,
  onCancel,
  saveDisabled = false,
  extraAction,
}: {
  children: React.ReactNode;
  note?: string;
  onSubmit: () => void;
  onCancel: () => void;
  saveDisabled?: boolean;
  extraAction?: React.ReactNode;
}): React.ReactElement {
  return (
    <Box
      component="form"
      noValidate
      onKeyDown={(e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
          //* Don't let the Escape close the whole dialog too
          e.stopPropagation();
          onCancel();
        }
      }}
      onSubmit={(e: React.FormEvent) => {
        e.preventDefault();
        onSubmit();
      }}
      sx={{px: 2, py: 2, bgcolor: 'action.hover'}}>
      {children}
      {note !== undefined && (
        <Typography color="text.secondary" sx={{...noteSx, mt: 1}}>
          {note}
        </Typography>
      )}
      <Stack alignItems="center" direction="row" gap={1} sx={{mt: 2}}>
        {extraAction}
        <Box sx={{flex: 1}} />
        <Button onClick={onCancel}>Cancel</Button>
        <Button disabled={saveDisabled} type="submit" variant="contained">
          Save
        </Button>
      </Stack>
    </Box>
  );
}
