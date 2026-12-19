import {Box, Divider, Link, Stack, Typography} from '@mui/material';
import DefaultTabContainer from '../../components/DefaultTabContainer';
import {FEATURE_REQUEST_URL} from '../../config/GlobalConstants';

//* Privacy policy, terms of use, and third-party credits, at /about.
//* Keep the privacy section in step with what the backend actually stores:
//* backend/data/db_schema.py, backend/auth/, backend/scheduled_tasks/check_rss.py.

const LAST_UPDATED = 'December 19, 2026';

export default function AboutPage(): React.ReactElement {
  return (
    <DefaultTabContainer>
      <Box sx={{maxWidth: 760, width: '100%', pb: 6}}>
        <Typography component="h1" gutterBottom variant="h4">
          Privacy, Terms &amp; Credits
        </Typography>
        <Typography color="text.secondary" gutterBottom>
          Last updated {LAST_UPDATED}
        </Typography>
        <P>
          Oscar Tracker is a free, independently run site for tracking which
          Academy Award nominees you&apos;ve seen and racing your friends to see
          them all. This page explains what data we keep, the rules for using
          the site, and who we rely on.
        </P>
        <Nav />

        <Section id="privacy" title="Privacy policy">
          <H>What we collect</H>
          <Bullets>
            <Li>
              <b>Your email address</b>, so we can send you login codes. It is
              never shown to other users.
            </Li>
            <Li>
              <b>Your username</b> and, if you add one, your{' '}
              <b>Letterboxd username</b>.
            </Li>
            <Li>
              <b>Your watch history on this site</b>: which nominated films
              you&apos;ve marked as seen (or plan to see), per Oscar year, and
              when each one changed (for films imported from Letterboxd, the
              date you logged watching it).
            </Li>
            <Li>
              <b>Login codes</b>, stored only as a one-way hash. They expire
              after 10 minutes and can be used once.
            </Li>
          </Bullets>
          <P>
            Your display preferences (hidden columns, highlighting options and
            so on) are kept in your browser. When you&apos;re logged in we also
            save them with your account, so they follow you between devices.
          </P>

          <H>What other users can see</H>
          <P>
            Oscar Tracker is a social site. Your username, profile picture and
            which nominees you&apos;ve seen are visible to everyone who uses the
            site, including on the leaderboard. Your email address is not.
          </P>

          <H>Letterboxd</H>
          <P>
            If you add your Letterboxd username, we periodically read your{' '}
            <b>public</b> Letterboxd activity feed (the same RSS feed anyone can
            open) and mark nominated films you&apos;ve logged as seen. We also
            use your public Letterboxd profile picture as your picture here. We
            only read public information. You can remove your Letterboxd
            username at any time to stop this.
          </P>

          <H>Cookies</H>
          <P>
            We use one signed session cookie to keep you logged in (it lasts up
            to 90 days), plus two small cookies that remember which user is
            shown as logged in. We do not use advertising cookies, analytics or
            tracking scripts, and we don&apos;t sell or share your data with
            advertisers.
          </P>

          <H>Services we rely on</H>
          <Bullets>
            <Li>
              <b>Resend</b> sends our login emails, so it receives your email
              address and the code.
            </Li>
            <Li>
              <b>Oracle Cloud</b> hosts the server and database.
            </Li>
            <Li>
              Your browser loads fonts from <b>Google Fonts</b>, movie posters
              from <b>The Movie Database (TMDB)</b> and profile pictures from{' '}
              <b>Letterboxd</b>. Those services can see your IP address when
              your browser requests them.
            </Li>
            <Li>
              Links to <b>JustWatch</b> and <b>IMDb</b> take you to their sites,
              which have their own privacy policies.
            </Li>
          </Bullets>

          <H>Logs and security</H>
          <P>
            Like most websites, our web server records basic request logs (such
            as IP address, time and page requested) to keep the site running and
            to stop abuse, for example by limiting how many login codes can be
            requested. These logs are used only for that purpose.
          </P>

          <H>Deleting your data</H>
          <P>
            You can delete your account at any time from your profile. Deleting
            it removes your account, email address, Letterboxd username, saved
            preferences and watch history from our database. Copies may remain
            in our database backups for a limited time before they are
            overwritten.
          </P>

          <H>Children</H>
          <P>
            Oscar Tracker is not directed at children under 13, and we
            don&apos;t knowingly collect their information.
          </P>

          <H>Changes</H>
          <P>
            If we change this policy, we&apos;ll update the date at the top of
            this page. If a change significantly affects how we use your data,
            we&apos;ll tell users on the site.
          </P>
        </Section>

        <Section id="terms" title="Terms of use">
          <P>
            By using Oscar Tracker you agree to these terms. If you don&apos;t
            agree, please don&apos;t use the site.
          </P>
          <Bullets>
            <Li>
              <b>It&apos;s a free hobby project.</b> The site is provided
              &quot;as is&quot;, with no warranty of any kind. Features may
              change, data may be wrong (nominations, runtimes, streaming
              links), and the site may go down or shut down.
            </Li>
            <Li>
              <b>Be decent.</b> Don&apos;t choose usernames that are offensive
              or that impersonate someone else. Don&apos;t try to break,
              overload or scrape the site, or to access other people&apos;s
              accounts.
            </Li>
            <Li>
              <b>Your account is yours.</b> Use an email address you control.
              You&apos;re responsible for what happens under your account.
            </Li>
            <Li>
              <b>We can remove accounts</b> that break these rules or misuse the
              site.
            </Li>
            <Li>
              <b>Liability.</b> To the extent the law allows, we are not liable
              for any loss or damage arising from your use of the site.
            </Li>
            <Li>
              <b>Not affiliated.</b> Oscar Tracker is not affiliated with,
              endorsed by or sponsored by the Academy of Motion Picture Arts and
              Sciences, Letterboxd, TMDB, JustWatch or IMDb.
              &quot;Oscar(s)&quot;, &quot;Academy Awards&quot; and the Oscar
              statuette are trademarks of the Academy of Motion Picture Arts and
              Sciences.
            </Li>
          </Bullets>
        </Section>

        <Section id="credits" title="Credits">
          <Bullets>
            <Li>
              Movie data and images come from{' '}
              <Ext href="https://www.themoviedb.org/">TMDB</Ext>. This product
              uses the TMDB API but is not endorsed or certified by TMDB.
            </Li>
            <Li>
              Streaming availability links are provided by{' '}
              <Ext href="https://www.justwatch.com/">JustWatch</Ext>, via TMDB.
            </Li>
            <Li>
              Watch activity can be imported from your public{' '}
              <Ext href="https://letterboxd.com/">Letterboxd</Ext> feed.
            </Li>
            <Li>
              <Ext href="https://www.flaticon.com/free-icons/oscar">
                Oscar icons created by Freepik - Flaticon
              </Ext>
              .
            </Li>
          </Bullets>
        </Section>

        <Section id="contact" title="Contact">
          <P>
            Questions about your data or these terms, or want your account
            removed and can&apos;t log in? Reach us through the{' '}
            <Ext href={FEATURE_REQUEST_URL}>feedback form</Ext>.
          </P>
        </Section>
      </Box>
    </DefaultTabContainer>
  );
}

function Nav(): React.ReactElement {
  return (
    <Stack direction="row" flexWrap="wrap" gap={2} sx={{mb: 1}}>
      <Link href="#privacy">Privacy</Link>
      <Link href="#terms">Terms</Link>
      <Link href="#credits">Credits</Link>
      <Link href="#contact">Contact</Link>
    </Stack>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <Box component="section" id={id} sx={{mt: 4}}>
      <Divider sx={{mb: 3}} />
      <Typography component="h2" gutterBottom variant="h5">
        {title}
      </Typography>
      {children}
    </Box>
  );
}

function P({children}: {children: React.ReactNode}): React.ReactElement {
  return <Typography sx={{mb: 2}}>{children}</Typography>;
}

function H({children}: {children: React.ReactNode}): React.ReactElement {
  return (
    <Typography component="h3" gutterBottom sx={{mt: 2}} variant="h6">
      {children}
    </Typography>
  );
}

function Bullets({children}: {children: React.ReactNode}): React.ReactElement {
  return (
    <Box component="ul" sx={{mt: 0, mb: 2, pl: 3}}>
      {children}
    </Box>
  );
}

function Li({children}: {children: React.ReactNode}): React.ReactElement {
  return (
    <Typography component="li" sx={{mb: 1}}>
      {children}
    </Typography>
  );
}

function Ext({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <Link href={href} rel="noopener noreferrer" target="_blank">
      {children}
    </Link>
  );
}
