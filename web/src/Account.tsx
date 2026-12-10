import { useEffect, useState } from 'react';
import { sendCode, signIn, signInWithCode } from './cloud.ts';
import type { Problem, User } from './cloud.ts';
import { STRINGS } from './strings.ts';
import type { Lang } from './strings.ts';

export type Sync = 'idle' | 'saving' | 'saved' | 'error';

/** The line under the mode switch: sign in, or who is signed in, whether the family is saved, and the share link. */
export function AccountRow(props: {
  lang: Lang;
  user: User | null;
  checking: boolean;
  sync: Sync;
  canShare: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onShare: () => Promise<boolean>;
}) {
  const t = STRINGS[props.lang].account;
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  if (props.checking) {
    return (
      <p className="account">
        <span>{t.checking}</span>
      </p>
    );
  }
  if (!props.user) {
    return (
      <p className="account">
        <span>{t.why}</span>
        <button className="pill" onClick={props.onSignIn}>
          {t.signIn}
        </button>
      </p>
    );
  }
  return (
    <p className="account">
      <span className="who" title={props.user.email}>
        {props.user.email}
      </span>
      {props.sync !== 'idle' && <em className={props.sync}>{t.sync[props.sync]}</em>}
      {props.canShare && (
        <button className="pill" onClick={async () => setCopied(await props.onShare())}>
          {copied ? t.copied : t.share}
        </button>
      )}
      <button className="linkish" onClick={props.onSignOut}>
        {t.signOut}
      </button>
    </p>
  );
}

/** Sign in with a code sent by email; a password is the other way in. */
export function SignInDialog(props: { lang: Lang; onClose: () => void; onDone: (user: User) => void }) {
  const t = STRINGS[props.lang].account;
  const [way, setWay] = useState<'code' | 'password'>('code');
  const [create, setCreate] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | undefined>();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && props.onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [props.onClose]);

  const run = async (work: () => Promise<Problem | undefined>) => {
    if (busy) return;
    setBusy(true);
    setProblem(undefined);
    setProblem(await work());
    setBusy(false);
  };
  const send = () =>
    run(async () => {
      const address = email.trim();
      const failed = await sendCode(address);
      if (!failed) {
        setSentTo(address);
        setCode('');
      }
      return failed;
    });
  const finish = (result: { user: User | null; problem?: Problem }) => {
    if (result.user) props.onDone(result.user);
    return result.user ? undefined : (result.problem ?? 'other');
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (way === 'password') run(async () => finish(await signIn(email.trim(), password, create)));
    else if (!sentTo) send();
    else run(async () => finish(await signInWithCode(sentTo, code.trim())));
  };
  const change = (next: () => void) => () => {
    next();
    setProblem(undefined);
  };
  const title = way === 'password' && create ? t.createTitle : t.signInTitle;

  return (
    <div className="modal" onClick={(e) => e.target === e.currentTarget && props.onClose()}>
      <form className="about signin" role="dialog" aria-modal="true" aria-label={title} onSubmit={submit}>
        <button type="button" className="close" onClick={props.onClose} aria-label={STRINGS[props.lang].close}>
          ×
        </button>
        <h2>{title}</h2>
        {way === 'code' && sentTo ? (
          <>
            <p className="lead">{t.codeSent(sentTo)}</p>
            <label>
              {t.code}
              <input
                key="code"
                className="code"
                required
                autoFocus
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={12}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>
          </>
        ) : (
          <>
            <p className="lead">{way === 'code' ? t.codeLead : t.lead}</p>
            <label>
              {t.email}
              <input key="email" type="email" required autoFocus autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
          </>
        )}
        {way === 'password' && (
          <>
            <label>
              {t.password}
              <input
                type="password"
                required
                minLength={8}
                autoComplete={create ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {create && <p className="hint">{t.passwordHint}</p>}
          </>
        )}
        {problem && (
          <p className="problem" role="alert">
            {t.problems[problem]}
          </p>
        )}
        <button className="submit" disabled={busy}>
          {busy ? t.busy : way === 'code' ? (sentTo ? t.codeSubmit : t.sendCode) : create ? t.createSubmit : t.signInSubmit}
        </button>
        {way === 'code' && sentTo && (
          <p className="switch">
            <button type="button" className="linkish" disabled={busy} onClick={send}>
              {t.resend}
            </button>
            {' · '}
            <button type="button" className="linkish" onClick={change(() => setSentTo(''))}>
              {t.otherEmail}
            </button>
          </p>
        )}
        {way === 'password' && (
          <p className="switch">
            {create ? t.haveAccount : t.noAccount}{' '}
            <button type="button" className="linkish" onClick={change(() => setCreate(!create))}>
              {create ? t.signInSubmit : t.createSubmit}
            </button>
          </p>
        )}
        <p className="switch">
          <button type="button" className="linkish" onClick={change(() => { setWay(way === 'code' ? 'password' : 'code'); setSentTo(''); })}>
            {way === 'code' ? t.usePassword : t.useCode}
          </button>
        </p>
      </form>
    </div>
  );
}
