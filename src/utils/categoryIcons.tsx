// Category icons: the final set from the "Oscar category icons" design canvas.
// Generated from that canvas's SVGs on a 24x24 grid; colour comes from the
// grouping colour passed in by getCategoryIcon (currentColor).
/* eslint-disable react/jsx-max-depth -- masks nest deeper than hand-written JSX would */
import SvgIcon from '@mui/material/SvgIcon';
import type {SvgIconProps} from '@mui/material/SvgIcon';
import {useId} from 'react';

// useId gives ':r1:'-style ids, which don't work inside url(#…) references.
function useMaskId(): string {
  return 'ci' + useId().replace(/:/g, '');
}

export function BestPictureIcon(props: SvgIconProps) {
  const id = useMaskId();
  return (
    <SvgIcon {...props}>
      <defs>
        <mask
          height="24"
          id={`${id}m0`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <path
              d="M12.00 6.90L13.43 10.33L17.14 10.63L14.31 13.05L15.17 16.67L12.00 14.73L8.83 16.67L9.69 13.05L6.86 10.63L10.57 10.33Z"
              stroke="#000"
              strokeLinejoin="round"
              strokeWidth=".8"
            />
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id}m0)`}>
        <path
          d="M4.2 3h15.6a2.2 2.2 0 0 1 2.2 2.2v13.6a2.2 2.2 0 0 1 -2.2 2.2h-15.6a2.2 2.2 0 0 1 -2.2 -2.2v-13.6a2.2 2.2 0 0 1 2.2 -2.2zM3.8 4.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM3.8 8.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM3.8 12.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM3.8 16.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 4.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 8.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 12.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 16.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4z"
          fillRule="evenodd"
        />
      </g>
    </SvgIcon>
  );
}

export function DirectingIcon(props: SvgIconProps) {
  const id = useMaskId();
  return (
    <SvgIcon {...props}>
      <defs>
        <mask
          height="24"
          id={`${id}m0`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <path
              d="M6.65 5h1.7l1.8 3.8h-1.7zM12.65 5h1.7l1.8 3.8h-1.7z"
              transform="rotate(-13 3.4 8.6)"
            />
          </g>
        </mask>
        <mask
          height="24"
          id={`${id}m1`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <path d="M5.3 9.3h1.7l1.8 3.2h-1.7zM9.8 9.3h1.7l1.8 3.2h-1.7zM14.3 9.3h1.7l1.8 3.2h-1.7z" />
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id}m1)`}>
        <g mask={`url(#${id}m0)`}>
          <path
            d="M4.1 5.2h15.8a1.1 1.1 0 0 1 1.1 1.1v1.2a1.1 1.1 0 0 1 -1.1 1.1h-15.8a1.1 1.1 0 0 1 -1.1 -1.1v-1.2a1.1 1.1 0 0 1 1.1 -1.1z"
            transform="rotate(-13 3.4 8.6)"
          />
        </g>
        <path d="M5 9.5h14a2 2 0 0 1 2 2v7.5a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-7.5a2 2 0 0 1 2 -2z" />
      </g>
    </SvgIcon>
  );
}

export function OriginalScreenplayIcon(props: SvgIconProps) {
  const id = useMaskId();
  return (
    <SvgIcon {...props}>
      <defs>
        <mask
          height="24"
          id={`${id}m0`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <path d="M6.5 10.5h6.5a1 1 0 0 1 1 1v0a1 1 0 0 1 -1 1h-6.5a1 1 0 0 1 -1 -1v0a1 1 0 0 1 1 -1zM6.5 14h6.5a1 1 0 0 1 1 1v0a1 1 0 0 1 -1 1h-6.5a1 1 0 0 1 -1 -1v0a1 1 0 0 1 1 -1zM6.5 17.5h3.525a1 1 0 0 1 1 1v0a1 1 0 0 1 -1 1h-3.525a1 1 0 0 1 -1 -1v0a1 1 0 0 1 1 -1z" />
          </g>
        </mask>
        <mask
          height="24"
          id={`${id}m1`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <g
              stroke="#000"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3">
              <path d="M18.2 1a4.7 4.7 0 0 0-2.9 8.4c.6.5.9 1.1.9 1.8v.4h4v-.4c0-.7.3-1.3.9-1.8A4.7 4.7 0 0 0 18.2 1zM16.9 12.4h2.6a0.7 0.7 0 0 1 0.7 0.7v0.1a0.7 0.7 0 0 1 -0.7 0.7h-2.6a0.7 0.7 0 0 1 -0.7 -0.7v-0.1a0.7 0.7 0 0 1 0.7 -0.7zM17.5 14.4h1.4a0.6 0.6 0 0 1 0.6 0.6v0.1a0.6 0.6 0 0 1 -0.6 0.6h-1.4a0.6 0.6 0 0 1 -0.6 -0.6v-0.1a0.6 0.6 0 0 1 0.6 -0.6z" />
            </g>
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id}m1)`}>
        <g mask={`url(#${id}m0)`}>
          <path d="M4.9 5h9.7a2.4 2.4 0 0 1 2.4 2.4v12.2a2.4 2.4 0 0 1 -2.4 2.4h-9.7a2.4 2.4 0 0 1 -2.4 -2.4v-12.2a2.4 2.4 0 0 1 2.4 -2.4z" />
        </g>
      </g>
      <path d="M18.2 1a4.7 4.7 0 0 0-2.9 8.4c.6.5.9 1.1.9 1.8v.4h4v-.4c0-.7.3-1.3.9-1.8A4.7 4.7 0 0 0 18.2 1zM16.9 12.4h2.6a0.7 0.7 0 0 1 0.7 0.7v0.1a0.7 0.7 0 0 1 -0.7 0.7h-2.6a0.7 0.7 0 0 1 -0.7 -0.7v-0.1a0.7 0.7 0 0 1 0.7 -0.7zM17.5 14.4h1.4a0.6 0.6 0 0 1 0.6 0.6v0.1a0.6 0.6 0 0 1 -0.6 0.6h-1.4a0.6 0.6 0 0 1 -0.6 -0.6v-0.1a0.6 0.6 0 0 1 0.6 -0.6z" />
    </SvgIcon>
  );
}

export function AdaptedScreenplayIcon(props: SvgIconProps) {
  const id = useMaskId();
  return (
    <SvgIcon {...props}>
      <defs>
        <mask
          height="24"
          id={`${id}m0`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <path d="M6.5 10.5h6.5a1 1 0 0 1 1 1v0a1 1 0 0 1 -1 1h-6.5a1 1 0 0 1 -1 -1v0a1 1 0 0 1 1 -1zM6.5 14h6.5a1 1 0 0 1 1 1v0a1 1 0 0 1 -1 1h-6.5a1 1 0 0 1 -1 -1v0a1 1 0 0 1 1 -1zM6.5 17.5h3.525a1 1 0 0 1 1 1v0a1 1 0 0 1 -1 1h-3.525a1 1 0 0 1 -1 -1v0a1 1 0 0 1 1 -1z" />
          </g>
        </mask>
        <mask
          height="24"
          id={`${id}m1`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <g
              stroke="#000"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3.6">
              <g transform="translate(10.16 -1.04) scale(0.62)">
                <path d="M7.17 17c.51 0 .98-.29 1.2-.74l1.42-2.84c.14-.28.21-.58.21-.89V8c0-.55-.45-1-1-1H5c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1h2l-1.03 2.06c-.45.89.2 1.94 1.2 1.94zm10 0c.51 0 .98-.29 1.2-.74l1.42-2.84c.14-.28.21-.58.21-.89V8c0-.55-.45-1-1-1h-4c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1h2l-1.03 2.06c-.45.89.2 1.94 1.2 1.94z" />
              </g>
            </g>
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id}m1)`}>
        <g mask={`url(#${id}m0)`}>
          <path d="M4.9 5h9.7a2.4 2.4 0 0 1 2.4 2.4v12.2a2.4 2.4 0 0 1 -2.4 2.4h-9.7a2.4 2.4 0 0 1 -2.4 -2.4v-12.2a2.4 2.4 0 0 1 2.4 -2.4z" />
        </g>
      </g>
      <g transform="translate(10.16 -1.04) scale(0.62)">
        <path d="M7.17 17c.51 0 .98-.29 1.2-.74l1.42-2.84c.14-.28.21-.58.21-.89V8c0-.55-.45-1-1-1H5c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1h2l-1.03 2.06c-.45.89.2 1.94 1.2 1.94zm10 0c.51 0 .98-.29 1.2-.74l1.42-2.84c.14-.28.21-.58.21-.89V8c0-.55-.45-1-1-1h-4c-.55 0-1 .45-1 1v4c0 .55.45 1 1 1h2l-1.03 2.06c-.45.89.2 1.94 1.2 1.94z" />
      </g>
    </SvgIcon>
  );
}

export function ActorIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path
        d="M12 19.4C10 19.4 8.2 18.4 7.1 16.9C6 15.4 5.1 13.8 5 12L4.9 9.4C4.8 5.6 7.2 2.8 10.4 2.2C13 1.2 16.8 1.2 18.6 3C19.7 4.1 19.6 5.6 18.7 6.1C19.1 7 19.1 8.2 19.1 9.4L19 12C18.9 13.8 18 15.4 16.9 16.9C15.8 18.4 14 19.4 12 19.4ZM12 17.9C10.4 17.9 9 17.1 8.2 16C7.3 14.8 6.6 13.4 6.6 12L6.6 10.4C7.8 10.4 9.2 9.4 10 8.1C11.6 9.5 14.6 9.8 17.4 8.8L17.4 12C17.4 13.4 16.7 14.8 15.8 16C15 17.1 13.6 17.9 12 17.9ZM10.6 5.7C12.4 3.9 15.6 3.4 17.6 4.5C15.6 4.4 13 4.8 10.6 5.7Z"
        fillRule="evenodd"
      />
      <path
        d="M8.3 11.2L10.6 10.8M13.4 10.8L15.7 11.2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1"
      />
      <circle cx="9.5" cy="12.8" r="1" />
      <circle cx="14.5" cy="12.8" r="1" />
      <path
        d="M10.4 15.5Q12 16.6 13.8 15.2"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1"
      />
      <path
        d="M11.2 21.9L8.4 20.4V23.4ZM12.8 21.9L15.6 20.4V23.4Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth=".7"
      />
      <rect height="1.8" rx=".5" width="2.2" x="10.9" y="21" />
    </SvgIcon>
  );
}

export function ActressIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path
        d="M12 1.6C17 1.6 20.2 5.2 20 9.6C21.4 11.4 20.6 13 19.9 13.6C21.2 15.2 20.4 17.8 18.2 18.6C17 19.8 15.6 19.4 14.7 18.4C13.9 19 13 19.4 12 19.4C11 19.4 10.1 19 9.3 18.4C8.4 19.4 7 19.8 5.8 18.6C3.6 17.8 2.8 15.2 4.1 13.6C3.4 13 2.6 11.4 4 9.6C3.8 5.2 7 1.6 12 1.6ZM12 17.7C9.6 17.7 7.4 15.6 7.3 12.8L7.3 11.2C8 9.2 9.2 7.6 10.6 6.8C11.4 9.2 14.2 10.6 16.7 10.2L16.7 12.8C16.6 15.6 14.4 17.7 12 17.7Z"
        fillRule="evenodd"
      />
      <path d="M8.4 12.9Q9.7 11.7 11 12.9Q9.7 13.7 8.4 12.9ZM13 12.9Q14.3 11.7 15.6 12.9Q14.3 13.7 13 12.9Z" />
      <path
        d="M8.5 12.8L7.8 12.1M15.5 12.8L16.2 12.1"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth=".7"
      />
      <path d="M10.5 15.3Q11.25 14.5 12 15.05Q12.75 14.5 13.5 15.3Q12 17 10.5 15.3Z" />
    </SvgIcon>
  );
}

export function SupportingActorIcon(props: SvgIconProps) {
  const id = useMaskId();
  return (
    <SvgIcon {...props}>
      <defs>
        <mask
          height="24"
          id={`${id}m0`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g
            fill="#000"
            stroke="#000"
            strokeLinejoin="round"
            strokeWidth="3.08"
            transform="translate(-0.9 5.1) scale(0.78)">
            <path d="M12 19.4C10 19.4 8.2 18.4 7.1 16.9C6 15.4 5.1 13.8 5 12L4.9 9.4C4.8 5.6 7.2 2.8 10.4 2.2C13 1.2 16.8 1.2 18.6 3C19.7 4.1 19.6 5.6 18.7 6.1C19.1 7 19.1 8.2 19.1 9.4L19 12C18.9 13.8 18 15.4 16.9 16.9C15.8 18.4 14 19.4 12 19.4ZM12 17.9C10.4 17.9 9 17.1 8.2 16C7.3 14.8 6.6 13.4 6.6 12L6.6 10.4C7.8 10.4 9.2 9.4 10 8.1C11.6 9.5 14.6 9.8 17.4 8.8L17.4 12C17.4 13.4 16.7 14.8 15.8 16C15 17.1 13.6 17.9 12 17.9ZM10.6 5.7C12.4 3.9 15.6 3.4 17.6 4.5C15.6 4.4 13 4.8 10.6 5.7Z" />
            <path
              d="M8.3 11.2L10.6 10.8M13.4 10.8L15.7 11.2"
              stroke="#000"
              strokeLinecap="round"
              strokeWidth="1"
            />
            <circle cx="9.5" cy="12.8" r="1" />
            <circle cx="14.5" cy="12.8" r="1" />
            <path
              d="M10.4 15.5Q12 16.6 13.8 15.2"
              fill="none"
              stroke="#000"
              strokeLinecap="round"
              strokeWidth="1"
            />
            <path
              d="M11.2 21.9L8.4 20.4V23.4ZM12.8 21.9L15.6 20.4V23.4Z"
              stroke="#000"
              strokeLinejoin="round"
              strokeWidth=".7"
            />
            <rect height="1.8" rx=".5" width="2.2" x="10.9" y="21" />
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id}m0)`}>
        <g transform="translate(7.2 -1.8) scale(0.82)">
          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v1c0 .55.45 1 1 1h14c.55 0 1-.45 1-1v-1c0-2.66-5.33-4-8-4z" />
        </g>
      </g>
      <g transform="translate(-0.9 5.1) scale(0.78)">
        <path
          d="M12 19.4C10 19.4 8.2 18.4 7.1 16.9C6 15.4 5.1 13.8 5 12L4.9 9.4C4.8 5.6 7.2 2.8 10.4 2.2C13 1.2 16.8 1.2 18.6 3C19.7 4.1 19.6 5.6 18.7 6.1C19.1 7 19.1 8.2 19.1 9.4L19 12C18.9 13.8 18 15.4 16.9 16.9C15.8 18.4 14 19.4 12 19.4ZM12 17.9C10.4 17.9 9 17.1 8.2 16C7.3 14.8 6.6 13.4 6.6 12L6.6 10.4C7.8 10.4 9.2 9.4 10 8.1C11.6 9.5 14.6 9.8 17.4 8.8L17.4 12C17.4 13.4 16.7 14.8 15.8 16C15 17.1 13.6 17.9 12 17.9ZM10.6 5.7C12.4 3.9 15.6 3.4 17.6 4.5C15.6 4.4 13 4.8 10.6 5.7Z"
          fillRule="evenodd"
        />
        <path
          d="M8.3 11.2L10.6 10.8M13.4 10.8L15.7 11.2"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1"
        />
        <circle cx="9.5" cy="12.8" r="1" />
        <circle cx="14.5" cy="12.8" r="1" />
        <path
          d="M10.4 15.5Q12 16.6 13.8 15.2"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1"
        />
        <path
          d="M11.2 21.9L8.4 20.4V23.4ZM12.8 21.9L15.6 20.4V23.4Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth=".7"
        />
        <rect height="1.8" rx=".5" width="2.2" x="10.9" y="21" />
      </g>
    </SvgIcon>
  );
}

export function SupportingActressIcon(props: SvgIconProps) {
  const id = useMaskId();
  return (
    <SvgIcon {...props}>
      <defs>
        <mask
          height="24"
          id={`${id}m0`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g
            fill="#000"
            stroke="#000"
            strokeLinejoin="round"
            strokeWidth="3.08"
            transform="translate(-0.9 5.1) scale(0.78)">
            <path d="M12 1.6C17 1.6 20.2 5.2 20 9.6C21.4 11.4 20.6 13 19.9 13.6C21.2 15.2 20.4 17.8 18.2 18.6C17 19.8 15.6 19.4 14.7 18.4C13.9 19 13 19.4 12 19.4C11 19.4 10.1 19 9.3 18.4C8.4 19.4 7 19.8 5.8 18.6C3.6 17.8 2.8 15.2 4.1 13.6C3.4 13 2.6 11.4 4 9.6C3.8 5.2 7 1.6 12 1.6ZM12 17.7C9.6 17.7 7.4 15.6 7.3 12.8L7.3 11.2C8 9.2 9.2 7.6 10.6 6.8C11.4 9.2 14.2 10.6 16.7 10.2L16.7 12.8C16.6 15.6 14.4 17.7 12 17.7Z" />
            <path d="M8.4 12.9Q9.7 11.7 11 12.9Q9.7 13.7 8.4 12.9ZM13 12.9Q14.3 11.7 15.6 12.9Q14.3 13.7 13 12.9Z" />
            <path
              d="M8.5 12.8L7.8 12.1M15.5 12.8L16.2 12.1"
              stroke="#000"
              strokeLinecap="round"
              strokeWidth=".7"
            />
            <path d="M10.5 15.3Q11.25 14.5 12 15.05Q12.75 14.5 13.5 15.3Q12 17 10.5 15.3Z" />
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id}m0)`}>
        <g transform="translate(7.2 -1.8) scale(0.82)">
          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v1c0 .55.45 1 1 1h14c.55 0 1-.45 1-1v-1c0-2.66-5.33-4-8-4z" />
        </g>
      </g>
      <g transform="translate(-0.9 5.1) scale(0.78)">
        <path
          d="M12 1.6C17 1.6 20.2 5.2 20 9.6C21.4 11.4 20.6 13 19.9 13.6C21.2 15.2 20.4 17.8 18.2 18.6C17 19.8 15.6 19.4 14.7 18.4C13.9 19 13 19.4 12 19.4C11 19.4 10.1 19 9.3 18.4C8.4 19.4 7 19.8 5.8 18.6C3.6 17.8 2.8 15.2 4.1 13.6C3.4 13 2.6 11.4 4 9.6C3.8 5.2 7 1.6 12 1.6ZM12 17.7C9.6 17.7 7.4 15.6 7.3 12.8L7.3 11.2C8 9.2 9.2 7.6 10.6 6.8C11.4 9.2 14.2 10.6 16.7 10.2L16.7 12.8C16.6 15.6 14.4 17.7 12 17.7Z"
          fillRule="evenodd"
        />
        <path d="M8.4 12.9Q9.7 11.7 11 12.9Q9.7 13.7 8.4 12.9ZM13 12.9Q14.3 11.7 15.6 12.9Q14.3 13.7 13 12.9Z" />
        <path
          d="M8.5 12.8L7.8 12.1M15.5 12.8L16.2 12.1"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth=".7"
        />
        <path d="M10.5 15.3Q11.25 14.5 12 15.05Q12.75 14.5 13.5 15.3Q12 17 10.5 15.3Z" />
      </g>
    </SvgIcon>
  );
}

export function CostumeDesignIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <g transform="translate(-0.9 -0.6) scale(1.08)">
        <path d="M5 4.6a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0zM14.2 4.6a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0z" />
        <path d="M8.2 3h2c.4 1.7 1 2.6 1.8 2.6s1.4-.9 1.8-2.6h2l-.8 6c-.1.6-.3 1.1-.6 1.6H9.6c-.3-.5-.5-1-.6-1.6zM9.4 12.2h5.2c2 2.4 4.2 5.2 5.6 7.8.4.8-.2 1.7-1 1.8-2.6.4-5.1.5-7.2.5s-4.6-.1-7.2-.5c-.8-.1-1.4-1-1-1.8 1.4-2.6 3.6-5.4 5.6-7.8z" />
      </g>
    </SvgIcon>
  );
}

export function MakeupAndHairIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <g transform="rotate(20 12 12) translate(12 12) scale(1.02) translate(-12 -12.2)">
        <path d="M8.6 12.2h6.8v8.6H8.6z" />
        <path d="M9.1 9.6h5.8v1.6H9.1z" />
        <path d="M9.7 8.6V5.6c.5-1.6 2.2-2.6 4.6-2.8v5.8z" />
      </g>
    </SvgIcon>
  );
}

export function ProductionDesignIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM5 5h3c0 1.66-1.34 3-3 3V5zm0 5.91c0-.49.36-.9.85-.98 2.08-.36 3.72-2 4.08-4.08.08-.49.49-.85.98-.85.61 0 1.09.53 1 1.13a6.997 6.997 0 0 1-5.77 5.78c-.6.1-1.14-.39-1.14-1zm.63 6.28 2.49-3.2a.5.5 0 0 1 .78-.01l2.1 2.53 3.1-3.99c.2-.26.6-.26.8.01l3.51 4.68a.5.5 0 0 1-.4.8H6.02c-.41-.01-.65-.49-.39-.82z" />
    </SvgIcon>
  );
}

export function VisualEffectsIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path
        d="M9.2 5.20Q11.18 11.62 15.80 13.6Q11.18 15.58 9.2 22.00Q7.22 15.58 2.60 13.6Q7.22 11.62 9.2 5.20Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth=".5"
        transform="rotate(-10 9.2 13.6)"
      />
      <path
        d="M18.2 1.40Q19.22 4.58 21.60 5.6Q19.22 6.62 18.2 9.80Q17.18 6.62 14.80 5.6Q17.18 4.58 18.2 1.40Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth=".5"
        transform="rotate(14 18.2 5.6)"
      />
      <path
        d="M19.6 13.20Q20.20 15.00 21.60 15.6Q20.20 16.20 19.6 18.00Q19.00 16.20 17.60 15.6Q19.00 15.00 19.6 13.20Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth=".5"
        transform="rotate(-6 19.6 15.6)"
      />
      <circle cx="13.4" cy="2.6" r="0.95" />
      <circle cx="4.2" cy="4.6" r="0.7" />
    </SvgIcon>
  );
}

export function OriginalScoreIcon(props: SvgIconProps) {
  const id = useMaskId();
  return (
    <SvgIcon {...props}>
      <defs>
        <mask
          height="24"
          id={`${id}m0`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <g stroke="#000" strokeLinejoin="round" strokeWidth="2.6">
              <ellipse
                cx="9.4"
                cy="15.4"
                rx="3.8"
                ry="2.9"
                transform="rotate(-22 9.4 15.4)"
              />
              <path d="M11.3 2h2.1v13.4h-2.1zM13.4 2c.4 2.2 3.2 3 3.4 5.6-1-.9-2.2-1.4-3.4-1.5z" />
            </g>
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id}m0)`}>
        <path d="M3 6h18a1 1 0 0 1 0 2H3a1 1 0 0 1 0-2zM3 11h18a1 1 0 0 1 0 2H3a1 1 0 0 1 0-2zM3 16h18a1 1 0 0 1 0 2H3a1 1 0 0 1 0-2z" />
      </g>
      <ellipse
        cx="9.4"
        cy="15.4"
        rx="3.8"
        ry="2.9"
        transform="rotate(-22 9.4 15.4)"
      />
      <path d="M11.3 2h2.1v13.4h-2.1zM13.4 2c.4 2.2 3.2 3 3.4 5.6-1-.9-2.2-1.4-3.4-1.5z" />
    </SvgIcon>
  );
}

export function OriginalSongIcon(props: SvgIconProps) {
  const id = useMaskId();
  return (
    <SvgIcon {...props}>
      <defs>
        <mask
          height="24"
          id={`${id}m0`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <path
              d="M4.6 12a7.4 7.4 0 0 1 4-6.6M19.4 12a7.4 7.4 0 0 1-4 6.6"
              fill="none"
              stroke="#000"
              strokeLinecap="round"
              strokeWidth="1.3"
            />
          </g>
        </mask>
        <mask
          height="24"
          id={`${id}m1`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <g transform="translate(5.01 5.16) scale(0.57)">
              <path d="M12 5v8.55c-.94-.54-2.1-.75-3.33-.32-1.34.48-2.37 1.67-2.61 3.07a4.007 4.007 0 0 0 4.59 4.65c1.96-.31 3.35-2.11 3.35-4.1V7h2c1.1 0 2-.9 2-2s-.9-2-2-2h-2c-1.1 0-2 .9-2 2z" />
            </g>
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id}m1)`}>
        <g mask={`url(#${id}m0)`}>
          <path d="M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0z" />
        </g>
      </g>
    </SvgIcon>
  );
}

export function SoundIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M3.5 9.7a1 1 0 0 1 1 1v2.6a1 1 0 0 1 -2 0v-2.6a1 1 0 0 1 1 -1z" />
      <path d="M6.9 6a1 1 0 0 1 1 1v10a1 1 0 0 1 -2 0v-10a1 1 0 0 1 1 -1z" />
      <path d="M10.3 7.5a1 1 0 0 1 1 1v7a1 1 0 0 1 -2 0v-7a1 1 0 0 1 1 -1z" />
      <path d="M13.7 2a1 1 0 0 1 1 1v18a1 1 0 0 1 -2 0v-18a1 1 0 0 1 1 -1z" />
      <path d="M17.1 6a1 1 0 0 1 1 1v10a1 1 0 0 1 -2 0v-10a1 1 0 0 1 1 -1z" />
      <path d="M20.5 9.7a1 1 0 0 1 1 1v2.6a1 1 0 0 1 -2 0v-2.6a1 1 0 0 1 1 -1z" />
    </SvgIcon>
  );
}

export function CinematographyIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path
        d="M3.2 6.3a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0zM5.7 6.3a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0zM10.6 6.3a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0zM13.1 6.3a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0z"
        fillRule="evenodd"
      />
      <path d="M4.1 10.8h10.8a1.6 1.6 0 0 1 1.6 1.6v6.3a1.6 1.6 0 0 1 -1.6 1.6h-10.8a1.6 1.6 0 0 1 -1.6 -1.6v-6.3a1.6 1.6 0 0 1 1.6 -1.6z" />
      <path d="M17.5 13.6 22 11v9l-4.5-2.6z" />
    </SvgIcon>
  );
}

export function FilmEditingIcon(props: SvgIconProps) {
  const id = useMaskId();
  return (
    <SvgIcon {...props}>
      <defs>
        <mask
          height="24"
          id={`${id}m0`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <g stroke="#000" strokeLinejoin="round" strokeWidth="2.4">
              <path
                d="M16.081 6.664a2.78 2.78 0 1 0 5.561 0a2.78 2.78 0 1 0 -5.561 0zM17.426 6.664a1.435 1.435 0 1 0 2.87 0a1.435 1.435 0 1 0 -2.87 0zM16.081 15.722a2.78 2.78 0 1 0 5.561 0a2.78 2.78 0 1 0 -5.561 0zM17.426 15.722a1.435 1.435 0 1 0 2.87 0a1.435 1.435 0 1 0 -2.87 0z"
                fillRule="evenodd"
              />
              <path
                d="M17.07 8.73L15.36 11.19M17.07 13.66L15.36 11.19"
                fill="none"
                stroke="#000"
                strokeLinecap="round"
                strokeWidth="1.52"
              />
              <path d="M15.00 10.34L7.38 14.38L6.13 15.18L7.65 15.45L15.72 12.04z" />
              <path d="M14.47 11.69L12.13 7.38L13.30 7.47L16.44 10.52z" />
            </g>
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id}m0)`}>
        <path d="M2.448 2.179h1.076a0.448 0.448 0 0 1 0.448 0.448v1.345a0.448 0.448 0 0 1 -0.448 0.448h-1.076a0.448 0.448 0 0 1 -0.448 -0.448v-1.345a0.448 0.448 0 0 1 0.448 -0.448zM2.448 5.587h1.076a0.448 0.448 0 0 1 0.448 0.448v1.345a0.448 0.448 0 0 1 -0.448 0.448h-1.076a0.448 0.448 0 0 1 -0.448 -0.448v-1.345a0.448 0.448 0 0 1 0.448 -0.448zM2.448 8.996h1.076a0.448 0.448 0 0 1 0.448 0.448v1.345a0.448 0.448 0 0 1 -0.448 0.448h-1.076a0.448 0.448 0 0 1 -0.448 -0.448v-1.345a0.448 0.448 0 0 1 0.448 -0.448zM2.448 12.404h1.076a0.448 0.448 0 0 1 0.448 0.448v1.345a0.448 0.448 0 0 1 -0.448 0.448h-1.076a0.448 0.448 0 0 1 -0.448 -0.448v-1.345a0.448 0.448 0 0 1 0.448 -0.448zM2.448 15.812h1.076a0.448 0.448 0 0 1 0.448 0.448v1.345a0.448 0.448 0 0 1 -0.448 0.448h-1.076a0.448 0.448 0 0 1 -0.448 -0.448v-1.345a0.448 0.448 0 0 1 0.448 -0.448zM2.448 19.22h1.076a0.448 0.448 0 0 1 0.448 0.448v1.345a0.448 0.448 0 0 1 -0.448 0.448h-1.076a0.448 0.448 0 0 1 -0.448 -0.448v-1.345a0.448 0.448 0 0 1 0.448 -0.448zM5.677 2h5.022a0.717 0.717 0 0 1 0.717 0.717v18.565a0.717 0.717 0 0 1 -0.717 0.717h-5.022a0.717 0.717 0 0 1 -0.717 -0.717v-18.565a0.717 0.717 0 0 1 0.717 -0.717z" />
      </g>
      <path
        d="M16.081 6.664a2.78 2.78 0 1 0 5.561 0a2.78 2.78 0 1 0 -5.561 0zM17.426 6.664a1.435 1.435 0 1 0 2.87 0a1.435 1.435 0 1 0 -2.87 0zM16.081 15.722a2.78 2.78 0 1 0 5.561 0a2.78 2.78 0 1 0 -5.561 0zM17.426 15.722a1.435 1.435 0 1 0 2.87 0a1.435 1.435 0 1 0 -2.87 0z"
        fillRule="evenodd"
      />
      <path
        d="M17.07 8.73L15.36 11.19M17.07 13.66L15.36 11.19"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.52"
      />
      <path d="M15.00 10.34L7.38 14.38L6.13 15.18L7.65 15.45L15.72 12.04z" />
      <path d="M14.47 11.69L12.13 7.38L13.30 7.47L16.44 10.52z" />
    </SvgIcon>
  );
}

export function CastingIcon(props: SvgIconProps) {
  const id = useMaskId();
  return (
    <SvgIcon {...props}>
      <defs>
        <mask
          height="24"
          id={`${id}m0`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <path d="M8.9 0.5h6.2a2.4 2.4 0 0 1 2.4 2.4v1.8a2.4 2.4 0 0 1 -2.4 2.4h-6.2a2.4 2.4 0 0 1 -2.4 -2.4v-1.8a2.4 2.4 0 0 1 2.4 -2.4z" />
          </g>
        </mask>
        <mask
          height="24"
          id={`${id}m1`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <path d="M9.1 12.6a2.9 2.9 0 1 0 5.8 0a2.9 2.9 0 1 0 -5.8 0z" />
            <path d="M6.4 20.2v-.6c0-2.2 3.7-3.4 5.6-3.4s5.6 1.2 5.6 3.4v.6z" />
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id}m1)`}>
        <g mask={`url(#${id}m0)`}>
          <path
            d="M5.2 4h13.6a2.2 2.2 0 0 1 2.2 2.2v14.1a2.2 2.2 0 0 1 -2.2 2.2h-13.6a2.2 2.2 0 0 1 -2.2 -2.2v-14.1a2.2 2.2 0 0 1 2.2 -2.2z"
            fillRule="evenodd"
          />
        </g>
        <path
          d="M9.4 2h5.2a1.4 1.4 0 0 1 1.4 1.4v0.8a1.4 1.4 0 0 1 -1.4 1.4h-5.2a1.4 1.4 0 0 1 -1.4 -1.4v-0.8a1.4 1.4 0 0 1 1.4 -1.4z"
          fillRule="evenodd"
        />
      </g>
    </SvgIcon>
  );
}

export function AnimatedFeatureIcon(props: SvgIconProps) {
  const id = useMaskId();
  return (
    <SvgIcon {...props}>
      <defs>
        <mask
          height="24"
          id={`${id}m0`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <g transform="translate(5.28 5.28) scale(0.56)">
              <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
            </g>
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id}m0)`}>
        <path
          d="M4.2 3h15.6a2.2 2.2 0 0 1 2.2 2.2v13.6a2.2 2.2 0 0 1 -2.2 2.2h-15.6a2.2 2.2 0 0 1 -2.2 -2.2v-13.6a2.2 2.2 0 0 1 2.2 -2.2zM3.8 4.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM3.8 8.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM3.8 12.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM3.8 16.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 4.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 8.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 12.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 16.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4z"
          fillRule="evenodd"
        />
      </g>
    </SvgIcon>
  );
}

export function InternationalFeatureIcon(props: SvgIconProps) {
  const id = useMaskId();
  return (
    <SvgIcon {...props}>
      <defs>
        <mask
          height="24"
          id={`${id}m0`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <g transform="translate(6 6) scale(0.5)">
              <path d="M12.65 15.67c.14-.36.05-.77-.23-1.05l-2.09-2.06.03-.03A17.52 17.52 0 0 0 14.07 6h1.94c.54 0 .99-.45.99-.99v-.02c0-.54-.45-.99-.99-.99H10V3c0-.55-.45-1-1-1s-1 .45-1 1v1H1.99c-.54 0-.99.45-.99.99 0 .55.45.99.99.99h10.18A15.66 15.66 0 0 1 9 11.35c-.81-.89-1.49-1.86-2.06-2.88A.885.885 0 0 0 6.16 8c-.69 0-1.13.75-.79 1.35.63 1.13 1.4 2.21 2.3 3.21L3.3 16.87a.99.99 0 0 0 0 1.42c.39.39 1.02.39 1.42 0L9 14l2.02 2.02c.51.51 1.38.32 1.63-.35zM17.5 10c-.6 0-1.14.37-1.35.94l-3.67 9.8c-.24.61.22 1.26.87 1.26.39 0 .74-.24.88-.61l.89-2.39h4.75l.9 2.39c.14.36.49.61.88.61.65 0 1.11-.65.88-1.26l-3.67-9.8c-.22-.57-.76-.94-1.36-.94zm-1.62 7 1.62-4.33L19.12 17h-3.24z" />
            </g>
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id}m0)`}>
        <path
          d="M4.2 3h15.6a2.2 2.2 0 0 1 2.2 2.2v13.6a2.2 2.2 0 0 1 -2.2 2.2h-15.6a2.2 2.2 0 0 1 -2.2 -2.2v-13.6a2.2 2.2 0 0 1 2.2 -2.2zM3.8 4.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM3.8 8.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM3.8 12.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM3.8 16.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 4.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 8.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 12.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 16.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4z"
          fillRule="evenodd"
        />
      </g>
    </SvgIcon>
  );
}

export function DocumentaryFeatureIcon(props: SvgIconProps) {
  const id = useMaskId();
  return (
    <SvgIcon {...props}>
      <defs>
        <mask
          height="24"
          id={`${id}m0`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <g stroke="#000" strokeLinejoin="round" strokeWidth="1.1">
              <g transform="translate(5.66 5.86) scale(0.52)">
                <path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 0 0 1.48-5.34c-.47-2.78-2.79-5-5.59-5.34a6.505 6.505 0 0 0-7.27 7.27c.34 2.8 2.56 5.12 5.34 5.59a6.5 6.5 0 0 0 5.34-1.48l.27.28v.79l4.25 4.25c.41.41 1.08.41 1.49 0 .41-.41.41-1.08 0-1.49L15.5 14zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
              </g>
            </g>
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id}m0)`}>
        <path
          d="M4.2 3h15.6a2.2 2.2 0 0 1 2.2 2.2v13.6a2.2 2.2 0 0 1 -2.2 2.2h-15.6a2.2 2.2 0 0 1 -2.2 -2.2v-13.6a2.2 2.2 0 0 1 2.2 -2.2zM3.8 4.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM3.8 8.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM3.8 12.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM3.8 16.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 4.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 8.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 12.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4zM19.4 16.6h0.8a0.4 0.4 0 0 1 0.4 0.4v2a0.4 0.4 0 0 1 -0.4 0.4h-0.8a0.4 0.4 0 0 1 -0.4 -0.4v-2a0.4 0.4 0 0 1 0.4 -0.4z"
          fillRule="evenodd"
        />
      </g>
    </SvgIcon>
  );
}

export function AnimatedShortIcon(props: SvgIconProps) {
  const id = useMaskId();
  return (
    <SvgIcon {...props}>
      <defs>
        <mask
          height="24"
          id={`${id}m0`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <g transform="translate(8.24 4.24) scale(0.48)">
              <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
            </g>
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id}m0)`}>
        <path d="M3 6c-.55 0-1 .45-1 1v13c0 1.1.9 2 2 2h13c.55 0 1-.45 1-1s-.45-1-1-1H5c-.55 0-1-.45-1-1V7c0-.55-.45-1-1-1z" />
        <path d="M8 2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2z" />
      </g>
    </SvgIcon>
  );
}

export function LiveActionShortIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M3 6c-.55 0-1 .45-1 1v13c0 1.1.9 2 2 2h13c.55 0 1-.45 1-1s-.45-1-1-1H5c-.55 0-1-.45-1-1V7c0-.55-.45-1-1-1zm17-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 12.5v-9l5.47 4.1c.27.2.27.6 0 .8L12 14.5z" />
    </SvgIcon>
  );
}

export function DocumentaryShortIcon(props: SvgIconProps) {
  const id = useMaskId();
  return (
    <SvgIcon {...props}>
      <defs>
        <mask
          height="24"
          id={`${id}m0`}
          maskUnits="userSpaceOnUse"
          width="24"
          x="0"
          y="0">
          <rect fill="#fff" height="24" width="24" />
          <g fill="#000">
            <g stroke="#000" strokeLinejoin="round" strokeWidth="1.1">
              <g transform="translate(8.3 4.3) scale(0.5)">
                <path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 0 0 1.48-5.34c-.47-2.78-2.79-5-5.59-5.34a6.505 6.505 0 0 0-7.27 7.27c.34 2.8 2.56 5.12 5.34 5.59a6.5 6.5 0 0 0 5.34-1.48l.27.28v.79l4.25 4.25c.41.41 1.08.41 1.49 0 .41-.41.41-1.08 0-1.49L15.5 14zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
              </g>
            </g>
          </g>
        </mask>
      </defs>
      <g mask={`url(#${id}m0)`}>
        <path d="M3 6c-.55 0-1 .45-1 1v13c0 1.1.9 2 2 2h13c.55 0 1-.45 1-1s-.45-1-1-1H5c-.55 0-1-.45-1-1V7c0-.55-.45-1-1-1z" />
        <path d="M8 2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2z" />
      </g>
    </SvgIcon>
  );
}
