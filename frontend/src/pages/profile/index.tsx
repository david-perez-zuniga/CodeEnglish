import { Fragment, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AtSign,
  Calendar,
  Eye,
  EyeOff,
  Gamepad2,
  Layers,
  Mail,
  Swords,
  Trophy,
  User as UserIcon,
} from 'lucide-react';
import { Button } from '../../components/Button';
import { GlobalProgressBar } from '../../components/GlobalProgressBar';
import { FormGroup, Input, Label } from '../../components/Input';
import {
  BackgroundGlow,
  Container,
  HeaderTitle,
  MainContent,
  SelectionSubtitle,
  SelectionTitle,
  Spacer,
  TopBar,
} from '../../components/StudyShared';
import { BOSS_FIGHT_MODULE_LABELS } from '../../components/BossFight/constants';
import {
  getUserHighScores as getBossFightUserHighScores,
} from '../../components/BossFight/storage';
import {
  PAIR_MATCHING_MODULE_LABELS,
} from '../../components/PairMatching/constants';
import { formatPairMatchingTime } from '../../components/PairMatching/format';
import {
  getUserRecords as getPairMatchingUserRecords,
} from '../../components/PairMatching/storage';
import { MODULE_LABELS as RAIN_TYPE_MODULE_LABELS } from '../../components/RainType/constants';
import {
  getUserHighScores as getRainTypeUserHighScores,
} from '../../components/RainType/storage';
import type { LearningModuleName } from '../../types/learning';
import { API } from '../../utils/api';
import {
  authorizedFetch,
  getCurrentUser,
  getSession,
  saveSession,
  subscribeSession,
  type AuthUser,
} from '../../utils/auth';
import { GrammarProgressCard } from './GrammarProgressCard';
import {
  Avatar,
  EmptyState,
  FormCard,
  FormsGrid,
  FormSubtitle,
  FormTitle,
  InfoGrid,
  InfoItem,
  InlineMessage,
  ModuleCard,
  ModuleGrid,
  ModuleTitle,
  PageContent,
  PasswordWrapper,
  ProfileCard,
  ProfileHeader,
  ProfileName,
  RecordCard,
  RecordHeader,
  RecordRow,
  RecordsGrid,
  Section,
  SectionSubtitle,
  SectionTitle,
  StateMessage,
  StatusText,
  ToggleButton,
} from './styles';

interface ProfileModuleProgress {
  module: string;
  total_words: number;
  new_count: number;
  learning_count: number;
  mastered_count: number;
  learning_percentage: number;
  mastered_percentage: number;
}

interface ProfileData {
  user: AuthUser;
  modules: ProfileModuleProgress[];
}

type LoadStatus = 'loading' | 'ready' | 'error';

interface ProfileModuleConfig {
  key: LearningModuleName;
  title: string;
}

const PROFILE_MODULES: ProfileModuleConfig[] = [
  { key: 'vocabulary', title: 'Vocabulary' },
  { key: 'idioms', title: 'Idioms' },
  { key: 'verbs', title: 'Regular & Irregular Verbs' },
  { key: 'synonyms', title: 'Synonyms' },
  { key: 'sayings', title: 'Sayings' },
  { key: 'countries', title: 'Countries & Nationalities' },
];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const parseUser = (source: Record<string, unknown>): AuthUser | null => {
  if (typeof source.id !== 'number') return null;
  if (typeof source.username !== 'string' || source.username.trim() === '') return null;
  return {
    id: source.id,
    username: source.username,
    name: typeof source.name === 'string' ? source.name : '',
    lastname: typeof source.lastname === 'string' ? source.lastname : '',
    birth_date: typeof source.birth_date === 'string' ? source.birth_date : '',
    email: typeof source.email === 'string' ? source.email : '',
  };
};

const parseUserPayload = (payload: unknown): Partial<AuthUser> | null => {
  if (!isRecord(payload)) return null;
  const source = isRecord(payload.user) ? payload.user : payload;
  const result: Partial<AuthUser> = {};
  if (typeof source.id === 'number') result.id = source.id;
  if (typeof source.name === 'string') result.name = source.name;
  if (typeof source.lastname === 'string') result.lastname = source.lastname;
  if (typeof source.birth_date === 'string') result.birth_date = source.birth_date;
  if (typeof source.email === 'string') result.email = source.email;
  if (typeof source.username === 'string' && source.username.trim() !== '') {
    result.username = source.username;
  }
  return Object.keys(result).length > 0 ? result : null;
};

const numberOrZero = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : 0;

const parseModuleProgress = (value: unknown): ProfileModuleProgress | null => {
  if (!isRecord(value) || typeof value.module !== 'string') return null;
  return {
    module: value.module,
    total_words: numberOrZero(value.total_words),
    new_count: numberOrZero(value.new_count),
    learning_count: numberOrZero(value.learning_count),
    mastered_count: numberOrZero(value.mastered_count),
    learning_percentage: numberOrZero(value.learning_percentage),
    mastered_percentage: numberOrZero(value.mastered_percentage),
  };
};

const parseProfile = (payload: unknown): ProfileData | null => {
  if (!isRecord(payload) || !isRecord(payload.user)) return null;
  const user = parseUser(payload.user);
  if (!user) return null;
  const rawModules = Array.isArray(payload.modules) ? payload.modules : [];
  const modules = rawModules
    .map(parseModuleProgress)
    .filter((module): module is ProfileModuleProgress => module !== null);
  return { user, modules };
};

const safeJson = async (response: Response): Promise<unknown> => {
  try {
    return await response.json();
  } catch {
    return null;
  }
};

const extractDetailMessage = (payload: unknown): string | null => {
  if (!isRecord(payload)) return null;
  const detail = payload.detail;
  if (typeof detail === 'string' && detail.trim() !== '') return detail;
  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => {
        if (typeof item === 'string') return item;
        if (isRecord(item) && typeof item.msg === 'string') return item.msg;
        return null;
      })
      .filter((message): message is string => message !== null && message.trim() !== '');
    if (messages.length > 0) return messages.join('. ');
  }
  if (typeof payload.message === 'string' && payload.message.trim() !== '') {
    return payload.message;
  }
  return null;
};

const readGameRecords = () => ({
  rainType: getRainTypeUserHighScores(),
  pairMatching: getPairMatchingUserRecords(),
  bossFight: getBossFightUserHighScores(),
});

type GameRecords = ReturnType<typeof readGameRecords>;

export const Profile = () => {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [loadError, setLoadError] = useState('');

  const [usernameInput, setUsernameInput] = useState(
    () => getCurrentUser()?.username ?? '',
  );
  const [usernameError, setUsernameError] = useState('');
  const [usernameSuccess, setUsernameSuccess] = useState('');
  const [usernameSubmitting, setUsernameSubmitting] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);

  const [gameRecords, setGameRecords] = useState<GameRecords>(() => readGameRecords());

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await authorizedFetch(API.profile.detail);
        if (!response.ok) {
          throw new Error(`Profile request failed with status ${response.status}`);
        }
        const payload: unknown = await response.json();
        if (cancelled) return;
        const parsed = parseProfile(payload);
        if (!parsed) {
          setLoadError('Unable to load your profile right now.');
          setStatus('error');
          return;
        }
        setProfile(parsed);
        setUsernameInput(parsed.user.username);
        setStatus('ready');
      } catch (error) {
        if (cancelled) return;
        console.error('Error fetching profile:', error);
        setLoadError('Unable to load your profile right now.');
        setStatus('error');
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return subscribeSession(() => {
      setGameRecords(readGameRecords());
    });
  }, []);

  const handleUsernameSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setUsernameError('');
    setUsernameSuccess('');
    const trimmed = usernameInput.trim();
    if (trimmed.length < 8) {
      setUsernameError('Username must be at least 8 characters');
      return;
    }

    setUsernameSubmitting(true);
    try {
      const response = await authorizedFetch(API.profile.username, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: trimmed }),
      });

      if (response.status === 409) {
        setUsernameError('Username already in use');
        return;
      }

      if (response.status === 422) {
        const payload = await safeJson(response);
        setUsernameError(
          extractDetailMessage(payload) ?? 'Username must be at least 8 characters',
        );
        return;
      }

      if (!response.ok) {
        const payload = await safeJson(response);
        setUsernameError(
          extractDetailMessage(payload) ?? 'Could not update username. Please try again.',
        );
        return;
      }

      const payload = await safeJson(response);
      const returnedUser = parseUserPayload(payload);
      const nextUsername = returnedUser?.username ?? trimmed;
      const session = getSession();
      if (session) {
        const nextUser: AuthUser = {
          ...session.user,
          ...returnedUser,
          username: nextUsername,
        };
        saveSession({ ...session, user: nextUser });
      }
      setProfile((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          user: {
            ...prev.user,
            ...returnedUser,
            username: nextUsername,
          },
        };
      });
      setUsernameInput(nextUsername);
      setUsernameSuccess('Username updated');
    } catch (error) {
      console.error('Error updating username:', error);
      setUsernameError('Could not update username. Please try again.');
    } finally {
      setUsernameSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    setPasswordSubmitting(true);
    try {
      const response = await authorizedFetch(
        API.profile.password,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            current_password: currentPassword,
            new_password: newPassword,
            confirm_password: confirmPassword,
          }),
        },
        { redirectOnUnauthorized: false },
      );

      if (response.status === 401) {
        setPasswordError('Current password is incorrect');
        return;
      }
      if (!response.ok) {
        setPasswordError('Could not update password. Please try again.');
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSuccess('Password updated');
    } catch (error) {
      console.error('Error updating password:', error);
      setPasswordError('Could not update password. Please try again.');
    } finally {
      setPasswordSubmitting(false);
    }
  };

  const moduleProgressByKey = new Map(
    (profile?.modules ?? []).map((module) => [module.module, module]),
  );

  const hasGameRecords =
    gameRecords.rainType.length > 0 ||
    gameRecords.pairMatching.length > 0 ||
    gameRecords.bossFight.length > 0;

  return (
    <Container>
      <BackgroundGlow />
      <TopBar>
        <Spacer />
        <HeaderTitle>
          <UserIcon size={20} />
          Profile
        </HeaderTitle>
        <Spacer />
      </TopBar>

      <MainContent>
        <SelectionTitle>Profile</SelectionTitle>
        <SelectionSubtitle>
          Manage your account, track your progress and review your local game records.
        </SelectionSubtitle>

        <PageContent>
          <Section>
            <SectionTitle>Account</SectionTitle>

            {status === 'loading' && <StateMessage>Loading profile...</StateMessage>}
            {status === 'error' && <StateMessage>{loadError}</StateMessage>}

            {status === 'ready' && profile && (
              <ProfileCard>
                <ProfileHeader>
                  <Avatar>
                    <UserIcon size={26} />
                  </Avatar>
                  <ProfileName>
                    <h3>
                      {[profile.user.name, profile.user.lastname]
                        .filter((part) => part.trim() !== '')
                        .join(' ') || profile.user.username}
                    </h3>
                    <span>@{profile.user.username}</span>
                  </ProfileName>
                </ProfileHeader>

                <InfoGrid>
                  <InfoItem>
                    <UserIcon size={18} />
                    <div>
                      <span>Name</span>
                      <strong>{profile.user.name || '—'}</strong>
                    </div>
                  </InfoItem>
                  <InfoItem>
                    <UserIcon size={18} />
                    <div>
                      <span>Last name</span>
                      <strong>{profile.user.lastname || '—'}</strong>
                    </div>
                  </InfoItem>
                  <InfoItem>
                    <AtSign size={18} />
                    <div>
                      <span>Username</span>
                      <strong>{profile.user.username}</strong>
                    </div>
                  </InfoItem>
                  <InfoItem>
                    <Mail size={18} />
                    <div>
                      <span>Email</span>
                      <strong>{profile.user.email || '—'}</strong>
                    </div>
                  </InfoItem>
                  <InfoItem>
                    <Calendar size={18} />
                    <div>
                      <span>Birth date</span>
                      <strong>{profile.user.birth_date || '—'}</strong>
                    </div>
                  </InfoItem>
                </InfoGrid>
              </ProfileCard>
            )}
          </Section>

          <Section>
            <SectionTitle>Module Progress</SectionTitle>
            <SectionSubtitle>
              Words mastered and in progress across the six learning modules, plus your
              Grammar progress.
            </SectionSubtitle>

            {status === 'ready' && profile ? (
              <ModuleGrid>
                {PROFILE_MODULES.map((moduleConfig) => {
                  const moduleProgress = moduleProgressByKey.get(moduleConfig.key);
                  return (
                    <ModuleCard key={moduleConfig.key}>
                      <ModuleTitle>{moduleConfig.title}</ModuleTitle>
                      {moduleProgress && moduleProgress.total_words > 0 ? (
                        <GlobalProgressBar
                          totalWords={moduleProgress.total_words}
                          masteredCount={moduleProgress.mastered_count}
                          learningCount={moduleProgress.learning_count}
                          learningPercentage={moduleProgress.learning_percentage}
                          masteredPercentage={moduleProgress.mastered_percentage}
                        />
                      ) : (
                        <StatusText>No words available yet.</StatusText>
                      )}
                    </ModuleCard>
                  );
                })}
                <GrammarProgressCard />
              </ModuleGrid>
            ) : (
              <StatusText>
                {status === 'loading'
                  ? 'Loading module progress...'
                  : 'Module progress unavailable right now.'}
              </StatusText>
            )}
          </Section>

          <Section>
            <SectionTitle>Account Settings</SectionTitle>
            <FormsGrid>
              <FormCard>
                <FormTitle>Change Username</FormTitle>
                <FormSubtitle>
                  Your username must be at least 8 characters long. It identifies your local
                  progress and game records.
                </FormSubtitle>
                <form onSubmit={handleUsernameSubmit}>
                  <FormGroup>
                    <Label htmlFor="profile-username">New username</Label>
                    <Input
                      id="profile-username"
                      name="username"
                      type="text"
                      placeholder="Enter a new username"
                      value={usernameInput}
                      onChange={(event) => {
                        setUsernameInput(event.target.value);
                        setUsernameError('');
                        setUsernameSuccess('');
                      }}
                      autoComplete="username"
                    />
                  </FormGroup>
                  {usernameError && (
                    <InlineMessage $tone="error" role="alert">
                      {usernameError}
                    </InlineMessage>
                  )}
                  {usernameSuccess && (
                    <InlineMessage $tone="success" role="status">
                      {usernameSuccess}
                    </InlineMessage>
                  )}
                  <Button type="submit" $fullWidth disabled={usernameSubmitting}>
                    {usernameSubmitting ? 'Updating...' : 'Update Username'}
                  </Button>
                </form>
              </FormCard>

              <FormCard>
                <FormTitle>Change Password</FormTitle>
                <FormSubtitle>
                  Choose a new password of at least 8 characters and confirm it below.
                </FormSubtitle>
                <form onSubmit={handlePasswordSubmit}>
                  <FormGroup>
                    <Label htmlFor="profile-current-password">Current Password</Label>
                    <PasswordWrapper>
                      <Input
                        id="profile-current-password"
                        name="current_password"
                        type={showCurrentPassword ? 'text' : 'password'}
                        placeholder="Enter your current password"
                        value={currentPassword}
                        onChange={(event) => {
                          setCurrentPassword(event.target.value);
                          setPasswordError('');
                          setPasswordSuccess('');
                        }}
                        autoComplete="current-password"
                        required
                      />
                      <ToggleButton
                        type="button"
                        aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowCurrentPassword((prev) => !prev)}
                      >
                        {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </ToggleButton>
                    </PasswordWrapper>
                  </FormGroup>

                  <FormGroup>
                    <Label htmlFor="profile-new-password">New Password</Label>
                    <PasswordWrapper>
                      <Input
                        id="profile-new-password"
                        name="new_password"
                        type={showNewPassword ? 'text' : 'password'}
                        placeholder="At least 8 characters"
                        value={newPassword}
                        onChange={(event) => {
                          setNewPassword(event.target.value);
                          setPasswordError('');
                          setPasswordSuccess('');
                        }}
                        autoComplete="new-password"
                        required
                      />
                      <ToggleButton
                        type="button"
                        aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowNewPassword((prev) => !prev)}
                      >
                        {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </ToggleButton>
                    </PasswordWrapper>
                  </FormGroup>

                  <FormGroup>
                    <Label htmlFor="profile-confirm-password">Confirm Password</Label>
                    <PasswordWrapper>
                      <Input
                        id="profile-confirm-password"
                        name="confirm_password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="Repeat your new password"
                        value={confirmPassword}
                        onChange={(event) => {
                          setConfirmPassword(event.target.value);
                          setPasswordError('');
                          setPasswordSuccess('');
                        }}
                        autoComplete="new-password"
                        required
                      />
                      <ToggleButton
                        type="button"
                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </ToggleButton>
                    </PasswordWrapper>
                  </FormGroup>

                  {passwordError && (
                    <InlineMessage $tone="error" role="alert">
                      {passwordError}
                    </InlineMessage>
                  )}
                  {passwordSuccess && (
                    <InlineMessage $tone="success" role="status">
                      {passwordSuccess}
                    </InlineMessage>
                  )}
                  <Button type="submit" $fullWidth disabled={passwordSubmitting}>
                    {passwordSubmitting ? 'Updating...' : 'Update Password'}
                  </Button>
                </form>
              </FormCard>
            </FormsGrid>
          </Section>

          <Section>
            <SectionTitle>Game Records</SectionTitle>
            <SectionSubtitle>
              Your best scores stored on this device for the current user.
            </SectionSubtitle>

            {!hasGameRecords ? (
              <EmptyState>
                No game records yet. Play Rain Type, Pair Matching or Boss Fight and your best
                scores will show up here.
              </EmptyState>
            ) : (
              <RecordsGrid>
                {gameRecords.rainType.length > 0 && (
                  <RecordCard>
                    <RecordHeader>
                      <Gamepad2 size={20} />
                      Rain Type
                    </RecordHeader>
                    {gameRecords.rainType.map((record) => (
                      <RecordRow key={record.module}>
                        <span>{RAIN_TYPE_MODULE_LABELS[record.module]}</span>
                        <strong>{record.score}</strong>
                      </RecordRow>
                    ))}
                  </RecordCard>
                )}

                {gameRecords.pairMatching.length > 0 && (
                  <RecordCard>
                    <RecordHeader>
                      <Layers size={20} />
                      Pair Matching
                    </RecordHeader>
                    {gameRecords.pairMatching.map((record) => (
                      <Fragment key={record.module}>
                        <RecordRow>
                          <span>{PAIR_MATCHING_MODULE_LABELS[record.module]} · Best Score</span>
                          <strong>{record.bestScore}</strong>
                        </RecordRow>
                        <RecordRow>
                          <span>{PAIR_MATCHING_MODULE_LABELS[record.module]} · Best Time</span>
                          <strong>
                            {record.bestTime === null
                              ? '—'
                              : formatPairMatchingTime(record.bestTime)}
                          </strong>
                        </RecordRow>
                      </Fragment>
                    ))}
                  </RecordCard>
                )}

                {gameRecords.bossFight.length > 0 && (
                  <RecordCard>
                    <RecordHeader>
                      <Swords size={20} />
                      Boss Fight
                    </RecordHeader>
                    {gameRecords.bossFight.map((record) => (
                      <RecordRow key={record.module}>
                        <span>
                          <Trophy size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                          {BOSS_FIGHT_MODULE_LABELS[record.module]}
                        </span>
                        <strong>{record.highScore}</strong>
                      </RecordRow>
                    ))}
                  </RecordCard>
                )}
              </RecordsGrid>
            )}
          </Section>
        </PageContent>
      </MainContent>
    </Container>
  );
};
