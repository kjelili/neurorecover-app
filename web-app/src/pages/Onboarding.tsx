import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppSettings } from '../context/AppSettingsContext';
import { logAuditEvent } from '../utils/governance';
import { t } from '../utils/i18n';
import { BrandMark } from '../components/BrandMark';
import { AFFECTED_HAND_OPTIONS, ATTENTION_SIDE_OPTIONS } from '../utils/appSettings';

export function Onboarding() {
  const navigate = useNavigate();
  const { settings, updateSettings } = useAppSettings();
  const [name, setName] = useState(settings.displayName);
  const [role, setRole] = useState(settings.userRole);
  const [consent, setConsent] = useState(settings.consentAccepted);
  const [hand, setHand] = useState(settings.affectedHand);
  const [attention, setAttention] = useState(settings.attentionSide);
  const [easyRead, setEasyRead] = useState(settings.easyRead);

  const roles: Array<{ value: typeof role; label: string }> = [
    { value: 'patient', label: t(settings.language, 'onboarding.rolePatient') },
    { value: 'therapist', label: t(settings.language, 'onboarding.roleTherapist') },
    { value: 'admin', label: t(settings.language, 'onboarding.roleAdmin') },
  ];

  const finish = () => {
    updateSettings({
      displayName: name.trim(),
      userRole: role,
      affectedHand: hand,
      attentionSide: attention,
      easyRead,
      consentAccepted: consent,
      onboardingCompleted: true,
      therapistMode: role !== 'patient',
    });
    logAuditEvent('consent.accepted', 'User completed onboarding and accepted consent.');
    navigate('/app');
  };

  return (
    <div className="min-h-screen bg-warm-50 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="bg-primary-900 text-white px-6 py-8 sm:px-10 lg:py-12 flex flex-col">
        <Link to="/" aria-label="NeuroRecover home" className="self-start">
          <BrandMark tone="light" />
        </Link>
        <div className="mt-10 lg:mt-auto lg:mb-auto max-w-md">
          <p className="font-display font-medium text-4xl sm:text-5xl tracking-[-0.015em] leading-[1.02] mb-4">
            Set up once. Then straight into your first session.
          </p>
          <p className="text-primary-200 text-lg hidden sm:block">
            Everything you enter here stays on this device.
          </p>
        </div>
      </aside>

      <main className="px-6 py-10 sm:px-10 lg:py-16 flex items-center">
        <div className="w-full max-w-xl mx-auto">
          <h1 className="font-display font-semibold text-3xl sm:text-4xl text-primary-900 tracking-tight mb-2">{t(settings.language, 'onboarding.title')}</h1>
          <p className="text-warm-600 text-lg mb-8">
            {t(settings.language, 'onboarding.desc')}
          </p>

          <div className="space-y-7">
            <label className="block">
              <span className="block font-semibold text-primary-900 mb-2">{t(settings.language, 'onboarding.displayName')}</span>
              <input
                className="input-field bg-white text-lg"
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 40))}
                placeholder="e.g. Ada"
                autoComplete="given-name"
              />
            </label>

            <fieldset>
              <legend className="font-semibold text-primary-900 mb-2">{t(settings.language, 'onboarding.role')}</legend>
              <div className="grid sm:grid-cols-3 gap-3">
                {roles.map((r) => (
                  <label
                    key={r.value}
                    className={`tap-target cursor-pointer rounded-2xl border-2 px-4 py-3.5 font-semibold transition-colors flex items-center gap-3 ${
                      role === r.value
                        ? 'border-primary-900 bg-white text-primary-900'
                        : 'border-warm-200 bg-white/60 text-warm-700 hover:border-warm-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={r.value}
                      checked={role === r.value}
                      onChange={() => setRole(r.value)}
                      className="w-4 h-4 accent-primary-900"
                    />
                    {r.label}
                  </label>
                ))}
              </div>
            </fieldset>

            {role === 'patient' && (
              <fieldset>
                <legend className="font-semibold text-primary-900 mb-1">{t(settings.language, 'hand.question')}</legend>
                <p className="text-warm-600 mb-3">{t(settings.language, 'hand.questionHint')}</p>
                <div className="grid grid-cols-2 gap-3">
                  {AFFECTED_HAND_OPTIONS.map((o) => (
                    <label
                      key={o.value}
                      className={`tap-target cursor-pointer rounded-2xl border-2 px-4 py-3.5 font-semibold transition-colors flex items-center gap-3 ${
                        hand === o.value
                          ? 'border-primary-900 bg-white text-primary-900'
                          : 'border-warm-200 bg-white/60 text-warm-700 hover:border-warm-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="affectedHand"
                        value={o.value}
                        checked={hand === o.value}
                        onChange={() => setHand(o.value)}
                        className="w-4 h-4 accent-primary-900"
                      />
                      {t(settings.language, `hand.opt.${o.value}`)}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {role === 'patient' && (
              <label className="block">
                <span className="block font-semibold text-primary-900 mb-1">{t(settings.language, 'att.question')}</span>
                <span className="block text-warm-600 mb-3">{t(settings.language, 'att.hintOnboarding')}</span>
                <select className="input-field bg-white text-lg" value={attention} onChange={(e) => setAttention(e.target.value as typeof attention)}>
                  {ATTENTION_SIDE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{t(settings.language, `att.opt.${o.value}`)}</option>
                  ))}
                </select>
              </label>
            )}

            {role === 'patient' && (
              <label className="flex items-start gap-3 rounded-2xl bg-white border border-warm-200 p-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={easyRead}
                  onChange={(e) => setEasyRead(e.target.checked)}
                  className="mt-1 h-5 w-5 flex-shrink-0 accent-primary-900"
                />
                <span>
                  <span className="block font-semibold text-primary-900">{t(settings.language, 'easy.onboarding')}</span>
                  <span className="block text-warm-600">{t(settings.language, 'easy.desc')}</span>
                </span>
              </label>
            )}

            <label className="flex items-start gap-3 rounded-2xl bg-white border border-warm-200 p-4 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-5 w-5 flex-shrink-0 accent-primary-900"
              />
              <span className="text-warm-700 leading-relaxed">
                {t(settings.language, 'onboarding.consentText')}
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button type="button" className="btn-primary text-lg !px-8" disabled={!consent} onClick={finish}>
                {t(settings.language, 'onboarding.finish')}
              </button>
              <Link to="/" className="btn-ghost">{t(settings.language, 'onboarding.backLanding')}</Link>
            </div>
            {!consent && (
              <p className="text-sm text-warm-500">Tick the consent box to continue.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
