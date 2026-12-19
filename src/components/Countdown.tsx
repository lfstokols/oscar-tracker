import {useQuery, useQueryClient} from '@tanstack/react-query';
import {useEffect, useRef, useState} from 'react';
import {nextKeyDateOptions} from '../hooks/dataOptions';

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// Counts down to the next key date set in /admin (nominations, ceremony, or
// a countdown-only date), labelled with its description.
export default function Countdown(): React.ReactElement | null {
  const queryClient = useQueryClient();
  const {
    data: nextKeyDate,
    isPending,
    isError,
  } = useQuery(nextKeyDateOptions());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), SECOND);
    return () => clearInterval(interval);
  }, []);

  const then = nextKeyDate?.timestamp.getTime();
  const hasPassed = then !== undefined && then <= now;

  // When a date passes, ask for the next one (e.g. nominations -> ceremony).
  // Once per date, so a client clock ahead of the server's can't loop.
  const refetchedFor = useRef<number | null>(null);
  useEffect(() => {
    if (hasPassed && refetchedFor.current !== then) {
      refetchedFor.current = then;
      void queryClient.invalidateQueries({
        queryKey: nextKeyDateOptions().queryKey,
      });
    }
  }, [hasPassed, then, queryClient]);

  if (isPending || isError) {
    return null;
  }

  return (
    <CountdownBox>
      {then === undefined ? (
        <TillNextYearMessage />
      ) : (
        <>
          {nextKeyDate?.description ? (
            <div style={{fontSize: '18px', marginBottom: '12px'}}>
              {nextKeyDate.description}
            </div>
          ) : null}
          <AllTimers diffTime={Math.max(0, then - now)} />
        </>
      )}
    </CountdownBox>
  );
}

function CountdownBox({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '20px',
        backgroundColor: '#1a1a1a',
        borderRadius: '10px',
        color: '#fff',
        boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
        margin: '20px',
        width: 'fit-content',
        height: 'fit-content',
      }}>
      {children}
    </div>
  );
}

function AllTimers({diffTime}: {diffTime: number}): React.ReactElement {
  return (
    <div style={{display: 'flex', gap: '20px', textAlign: 'center'}}>
      <TimeUnit unit="Days" value={Math.floor(diffTime / DAY)} />
      <TimeUnit unit="Hours" value={Math.floor((diffTime % DAY) / HOUR)} />
      <TimeUnit unit="Minutes" value={Math.floor((diffTime % HOUR) / MINUTE)} />
      <TimeUnit
        unit="Seconds"
        value={Math.floor((diffTime % MINUTE) / SECOND)}
      />
    </div>
  );
}

function TimeUnit({value, unit}: {value: number; unit: string}) {
  return (
    <div
      style={{
        backgroundColor: '#333',
        padding: '15px',
        borderRadius: '8px',
        minWidth: '80px',
      }}>
      <div
        style={{
          fontSize: '28px',
          fontWeight: 'bold',
          color: '#ffd700',
        }}>
        {value.toString().padStart(2, '0')}
      </div>
      <div
        style={{
          fontSize: '14px',
          color: '#aaa',
        }}>
        {unit}
      </div>
    </div>
  );
}

// Shown when no key date is left this season
function TillNextYearMessage(): React.ReactElement {
  return <div>See you next year!</div>;
}
