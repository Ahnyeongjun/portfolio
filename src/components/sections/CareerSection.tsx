'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useLang } from '@/context/lang';
import type { Project } from '@/lib/projects';
import { profile } from '@/data/profile';

interface CareerSectionProps {
  projects: Project[];
  company: string;
  period: string;
}

function ArrowIcon() {
  return (
    <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">
      <path d="M12 3l1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6z" />
    </svg>
  );
}

export function CareerSection({ projects, company, period }: CareerSectionProps) {
  const t = useTranslations('career');
  const { lang } = useLang();

  // 현재 회사 프로젝트는 현재 회사 머리 아래에, 나머지는 이전 회사 아래에 둔다
  const currentProjects = projects.filter((p) => p.company === profile.company);
  const prevProjects = projects.filter((p) => p.company !== profile.company);
  const regularProjects = prevProjects.filter((p) => !p.internal);
  const internalProjects = prevProjects.filter((p) => p.internal);

  function renderCard(proj: Project, i: number) {
    const maxTags = 5;
    const shownTags = proj.tags.slice(0, maxTags);
    const extraTags = proj.tags.length - maxTags;
    const achList = lang === 'en' && proj.achievementsEn?.length ? proj.achievementsEn : proj.achievements;
    const achieveTags = (achList ?? [])
      .map((a) => a.match(/^\s*\[([^\]]+)\]/)?.[1])
      .filter((t): t is string => Boolean(t))
      .slice(0, 3);

    return (
      <Link
        key={proj.id}
        href={`/projects/${proj.id}`}
        className="pf-proj-card reveal"
        style={{ transitionDelay: `${(i % 2) * 80}ms` }}
      >
        <div className="pf-proj-thumb">
          <span className="pf-proj-num">{String(i + 1).padStart(2, '0')}</span>
          {proj.internal && (
            <span className="pf-proj-badge">{lang === 'en' ? 'Internal' : '사내 도구'}</span>
          )}
          {proj.imageUrl ? (
            <Image
              src={proj.imageUrl}
              alt={proj.title}
              fill
              style={{
                objectFit: /\.svg$|logo/i.test(proj.imageUrl) ? 'contain' : 'cover',
                padding: /\.svg$|logo/i.test(proj.imageUrl) ? '16px' : undefined,
              }}
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          ) : (
            <span style={{
              fontFamily: 'var(--font-family-mono)',
              fontSize: '13px',
              fontWeight: 600,
              color: 'var(--pf-text-mute)',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              textAlign: 'center',
              padding: '0 16px',
              opacity: 0.7,
            }}>{proj.thumbLabel ?? proj.title}</span>
          )}
        </div>
        <div className="pf-proj-body">
          <div className="pf-proj-head">
            <div>
              <div className="pf-proj-name">{lang === 'en' && proj.titleEn ? proj.titleEn : proj.title}</div>
              {proj.role && <div className="pf-proj-subtitle">{lang === 'en' && proj.roleEn ? proj.roleEn : proj.role}</div>}
            </div>
            <span className="pf-proj-period">{proj.period}</span>
          </div>
          <p className="pf-proj-desc">{lang === 'en' && proj.descriptionEn ? proj.descriptionEn : proj.description}</p>
          <div className="pf-proj-role">{lang === 'en' && proj.roleEn ? proj.roleEn : proj.role}{proj.company ? ' · ' + proj.company : ''}</div>
          <div className="pf-proj-tags">
            {shownTags.map((tag) => (
              <span key={tag} className="pf-proj-tag">{tag}</span>
            ))}
            {extraTags > 0 && <span className="pf-proj-tag more">+{extraTags}</span>}
          </div>
          <div className="pf-proj-foot">
            <span className="pf-proj-achieve">
              {achieveTags.length > 0 ? (
                <><SparkIcon /> <span className="pf-proj-achieve-txt">{achieveTags.join(' · ')}</span></>
              ) : (
                <span style={{ color: 'var(--pf-text-mute)', fontWeight: 500 }}>{proj.company}</span>
              )}
            </span>
            <span className="pf-proj-view">
              {t('detailBtn')} <span className="arr"><ArrowIcon /></span>
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <section
      id="career"
      className="pf-section-pad"
      style={{ background: 'var(--pf-bg-soft)', borderTop: '1px solid var(--pf-bdr)', borderBottom: '1px solid var(--pf-bdr)' }}
    >
      <div className="pf-wrap">
        <div className="reveal" style={{ marginBottom: 34 }}>
          <span className="pf-kicker">{t('kicker')}</span>
          <h2 className="pf-h-sec">{t('heading')}</h2>
          <p className="pf-p-sec">{t('sub')}</p>
        </div>

        {/* 현재 회사 - 프로젝트 카드가 있으면 카드로, 없으면 요약 목록으로 */}
        <div className="pf-career-head reveal" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <span className="pf-career-logo">
            <Image src="/ten_logo.png" alt="TEN" width={176} height={38} style={{ objectFit: 'contain', width: '100%', height: '100%', padding: 6 }} />
          </span>
          <div style={{ flex: '1 1 260px', minWidth: 0 }}>
            <div className="pf-career-co">{profile.company}</div>
            <div className="pf-career-period">{lang === 'en' ? profile.periodEn : profile.period}</div>
            {currentProjects.length === 0 && (
              <ul style={{ margin: '12px 0 0', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14.5, color: 'var(--pf-text-dim)', listStyle: 'disc' }}>
                {(lang === 'en' ? profile.currentWorkEn : profile.currentWork).map((w, i) => <li key={i}>{w}</li>)}
              </ul>
            )}
          </div>
          <div className="pf-career-tenure">
            {lang === 'en' ? 'Current' : '재직 중'}<br />
            <span style={{ color: 'var(--pf-text-mute)' }}>{lang === 'en' ? profile.positionEn : profile.position}</span>
          </div>
        </div>

        {currentProjects.length > 0 && (
          <div className="pf-proj-grid" style={{ marginBottom: 34 }}>
            {currentProjects.map((proj, i) => renderCard(proj, i))}
          </div>
        )}

        <div className="pf-career-head reveal">
          <span className="pf-career-logo">
            <Image src="/hancominpsace_logo.png" alt="한컴인스페이스" width={56} height={56} style={{ objectFit: 'contain', width: '100%', height: '100%' }} />
          </span>
          <div>
            <div className="pf-career-co">{company}</div>
            <div className="pf-career-period">{period}</div>
          </div>
          <div className="pf-career-tenure">
            {t('tenureYears')}<br />
            <span style={{ color: 'var(--pf-text-mute)' }}>{t('tenureRole')}</span>
          </div>
        </div>

        <div className="pf-proj-grid">
          {regularProjects.map((proj, i) => renderCard(proj, i))}
        </div>

        {internalProjects.length > 0 && (
          <>
            <div className="pf-career-subhead reveal">
              <span className="pf-career-subtitle">
                {lang === 'en' ? 'Self-Initiated Internal Automation & Improvements' : '주도적으로 만든 사내 자동화·개선 작업'}
              </span>
              <span className="pf-career-subnote">
                {lang === 'en'
                  ? 'Not client deliverables - built voluntarily and contributed in-house'
                  : '발주처 납품물이 아닌, 자발적으로 만들어 사내에 기여한 작업'}
              </span>
            </div>
            <div className="pf-proj-grid">
              {internalProjects.map((proj, i) => renderCard(proj, i))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
