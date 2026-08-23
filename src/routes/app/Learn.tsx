import { Compass, PiggyBank, Sprout, Wallet } from 'lucide-react';
import { Badge, Card } from '../../components';
import { STROKE } from '../../components/icons';
import { useStashfam } from '../../state/StashfamProvider';

const PARENT_LESSONS = [
  {
    icon: Compass,
    title: 'One move a month. That’s it.',
    body: 'A budget you have to decode is a budget you stop opening. Each month we hand you one step with an exact amount — make it and you’re done.',
    tag: 'The method',
  },
  {
    icon: PiggyBank,
    title: 'Fund the emergency cushion first',
    body: 'Three months of spending in reach beats every other move. Until that’s there, a surprise repair turns into debt that outlives the repair.',
    tag: 'Foundations',
  },
  {
    icon: Sprout,
    title: 'Give kids a real number',
    body: 'A stash they can see, a goal they picked, and a job that pays. Kids learn the arithmetic of waiting far faster when the bar is theirs.',
    tag: 'For kids',
  },
  {
    icon: Wallet,
    title: 'Name every dollar you save',
    body: 'Money in a goal gets spent on the goal. Money in a general savings account gets spent on whatever came up last.',
    tag: 'Foundations',
  },
];

const KID_LESSONS = [
  {
    icon: PiggyBank,
    title: 'Saving is just waiting on purpose',
    body: 'Every dollar you don’t spend today is a dollar that’s still yours tomorrow. That’s the whole trick.',
    tag: 'Start here',
  },
  {
    icon: Sprout,
    title: 'Small amounts add up faster than you think',
    body: 'Five dollars a week is $260 in a year. Skip one snack run a week and you’ve funded most of a bike.',
    tag: 'Goals',
  },
  {
    icon: Wallet,
    title: 'Know what your money is for',
    body: 'Before you spend, ask what you’re giving up. If the answer is “my goal,” you already know the move.',
    tag: 'Habits',
  },
];

export function Learn() {
  const { user } = useStashfam();
  const isKid = user?.role === 'kid';
  const lessons = isKid ? KID_LESSONS : PARENT_LESSONS;

  return (
    <div>
      <div className="page-head">
        <div className="page-head__text">
          <h1 className="page-title">Learn</h1>
          <p className="page-subtitle">
            {isKid
              ? 'Short reads about making your money go further.'
              : 'The thinking behind the moves we hand you, and what to teach the kids.'}
          </p>
        </div>
      </div>

      <div className="learn-grid">
        {lessons.map(({ icon: Glyph, title, body, tag }) => (
          <Card key={title} padding={24}>
            <span className="icon-circle">
              <Glyph size={22} strokeWidth={STROKE} aria-hidden="true" />
            </span>
            <div style={{ marginTop: 14 }}>
              <Badge tone={isKid ? 'kid' : 'neutral'}>{tag}</Badge>
            </div>
            <h2 className="learn-card__title">{title}</h2>
            <p className="learn-card__body">{body}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
