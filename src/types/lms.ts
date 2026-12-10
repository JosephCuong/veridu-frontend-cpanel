export type LmsLiturgicalTheme =
  | 'gold'
  | 'advent_purple'
  | 'lent_purple'
  | 'easter_gold'
  | 'ordinary_green';

export type LmsSectionType =
  | 'video'
  | 'text'
  | 'pdf'
  | 'quiz'
  | 'audio'
  | 'poll_hook'
  | 'silence_station'
  | 'interactive_video'
  | 'udl_challenge'
  | 'closing_prayer';

export interface CourseLearningOutcome {
  domain: 'veritas' | 'via' | 'vita';
  label: string;
  text: string;
}

export interface PollOption {
  key: string;
  label: string;
}

export interface PollHookConfig {
  pollQuestion: string;
  pollOptions: PollOption[];
  introVideoUrl?: string;
  introVideoTitle?: string;
  introVideoDurationSec?: number;
  introScenarioText?: string;
  kerygmaAudioUrl?: string;
  kerygmaTranscript?: string;
  ritualAction?: {
    type: 'light_advent_candle' | 'confirm_pledge';
    candleNumber?: number; // 1..5 (5 = White Christ Candle in center)
    candleName?: string;
    buttonLabel?: string;
    litMessage?: string;
  };
}

export interface SilenceStationConfig {
  sanctuaryTheme?: 'advent_purple' | 'lent_purple' | 'monastic_indigo';
  scriptureReference: string;
  scriptureTranslation?: string;
  scriptureText: string;
  scriptureAudioUrl?: string;
  silenceDurationSeconds: number; // default 120
  meditationQuote: string;
  meditationRef?: string;
  journalPrompt: string;
  minJournalChars?: number; // default 15
  pauseOnTabHidden?: boolean; // default true
}

export interface VideoCheckpoint {
  id: string;
  atSeconds: number;
  title?: string;
  type: 'match_pairs' | 'single_choice';
  prompt: string;
  pairs?: Array<{ left: string; right: string }>;
  options?: string[];
  correctIndex?: number;
  explanation?: string;
}

export interface StudyGuideRow {
  scripture: string;
  teenExplanation: string;
  catechismMemory: string;
}

export interface InteractiveVideoConfig {
  antiSeekFirstWatch: boolean;
  maxPlaybackRate?: number; // 1 or 1.25
  pauseOnTabHidden?: boolean;
  completionThresholdPct?: number; // default 95
  subtitleVttUrl?: string;
  forceSubtitlesOn?: boolean;
  checkpoints?: VideoCheckpoint[];
  segments?: Array<{ startSec: number; endSec: number; title: string; summary?: string }>;
  studyGuideRows?: StudyGuideRow[];
  visualExplorer?: {
    type: 'advent_wreath_interactive' | 'none';
    candleNumber?: number;
    title?: string;
    caption?: string;
  };
  workbookPdfUrl?: string;
}

export interface FlashcardItem {
  id?: string;
  term: string;
  definition: string;
  hint?: string;
}

export interface QuizSectionConfig {
  passingThreshold?: number; // default 80
  shuffleOptionsOnRetry?: boolean; // default true
  flashcards?: FlashcardItem[];
}

export interface UdlChoiceItem {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  evidenceHint: string;
  badgeTag?: string;
}

export interface UdlChallengeConfig {
  challengeTitle: string;
  durationDays?: number; // default 7
  choices: UdlChoiceItem[];
  parentZaloTemplate?: string;
  safeEnvironmentNote?: string;
  rubricCriteria?: Array<{
    criterion: string;
    notYet: string;
    achieved: string;
    excellent: string;
  }>;
  minJournalWords?: number;
}

export interface ClosingPrayerConfig {
  ritualNote?: string;
  prayerText: string;
  prayerAudioUrl?: string;
  badge?: {
    slug: string;
    name: string;
    description: string;
    icon?: 'candle_hope' | 'candle_peace' | 'candle_joy' | 'candle_love' | 'shield_faith' | 'star_veritas';
  };
  parishMeetupNote?: string;
  nextLessonPreview?: {
    title: string;
    summary: string;
  };
}

export interface LmsSectionConfig {
  pollHook?: PollHookConfig;
  silenceStation?: SilenceStationConfig;
  interactiveVideo?: InteractiveVideoConfig;
  quizConfig?: QuizSectionConfig;
  udlChallenge?: UdlChallengeConfig;
  closingPrayer?: ClosingPrayerConfig;
}

export interface SectionProgressState {
  maxWatchedSec?: number;
  durationSec?: number;
  passedCheckpoints?: string[];
  videoCompleted?: boolean;
  pollOption?: string;
  candleLit?: boolean;
  silenceElapsedSec?: number;
  silenceCompleted?: boolean;
  quizBestScore?: number;
  quizAttempts?: number;
  udlChoiceId?: number;
  udlCompleted?: boolean;
  badgeAwarded?: boolean;
  updatedAt?: string;
}

export interface UserLmsBadge {
  id?: number;
  course_id?: number;
  lesson_id?: number;
  badge_slug: string;
  badge_name: string;
  badge_description?: string;
  badge_icon?: string;
  awarded_at?: string;
}
