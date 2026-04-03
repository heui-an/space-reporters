import { useState, useCallback, useRef } from 'react';
import { useContentStore } from '../context/ContentContext';
import { defaultContent } from '../data/defaultContent';
import './AdminPage.css';

// ─── helpers ────────────────────────────────────────────────────────────────

function set(obj, path, value) {
  const keys = path.split('.');
  const result = JSON.parse(JSON.stringify(obj));
  let cur = result;
  for (let i = 0; i < keys.length - 1; i++) cur = cur[keys[i]];
  cur[keys[keys.length - 1]] = value;
  return result;
}

function readImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function isDiff(a, b) {
  return JSON.stringify(a) !== JSON.stringify(b);
}

// ─── Field components ────────────────────────────────────────────────────────

function Field({ label, children, hint, modified }) {
  return (
    <div className={`adm-field${modified ? ' adm-field--modified' : ''}`}>
      <label className="adm-field__label">
        {label}
        {modified && <span className="adm-field__badge">미게시</span>}
      </label>
      {hint && <p className="adm-field__hint">{hint}</p>}
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder }) {
  return (
    <input
      className="adm-input"
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  );
}

function Textarea({ value, onChange, rows = 3, placeholder }) {
  return (
    <textarea
      className="adm-textarea"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={rows}
      placeholder={placeholder}
    />
  );
}

function NumberInput({ value, onChange }) {
  return (
    <input
      className="adm-input adm-input--number"
      type="number"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}

function ImageUpload({ currentImg, onUpload, onReset, label }) {
  const inputRef = useRef();
  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try { onUpload(await readImageFile(file)); } catch { alert('이미지 업로드 실패'); }
    e.target.value = '';
  };
  return (
    <div className="adm-img-upload">
      {currentImg && (
        <div className="adm-img-preview-wrap">
          <img src={currentImg} alt={label} className="adm-img-preview" />
        </div>
      )}
      <div className="adm-img-actions">
        <button className="adm-btn adm-btn--sm adm-btn--ghost-dark" onClick={() => inputRef.current.click()}>
          이미지 변경
        </button>
        {currentImg && (
          <button className="adm-btn adm-btn--sm adm-btn--ghost-dark" onClick={onReset}>
            기본값 복원
          </button>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />
    </div>
  );
}

// ─── Section editors ──────────────────────────────────────────────────────────

function SectionHeader({ label }) {
  return <h2 className="adm-section__title">{label}</h2>;
}

function HeaderEditor({ content, pub, onChange }) {
  return (
    <div className="adm-section">
      <SectionHeader label="헤더" />
      <Field label="제목" modified={isDiff(content.header.title, pub.title)}>
        <Input value={content.header.title} onChange={(v) => onChange(set(content, 'header.title', v))} />
      </Field>
    </div>
  );
}

function HeroEditor({ content, pub, onChange }) {
  const h = content.hero; const p = pub;
  const upd = (key) => (v) => onChange(set(content, `hero.${key}`, v));
  return (
    <div className="adm-section">
      <SectionHeader label="히어로 섹션" />
      <Field label="그라데이션 텍스트 1" hint="예: 국내 우주 산업 현장" modified={isDiff(h.titleGrad1, p.titleGrad1)}>
        <Input value={h.titleGrad1} onChange={upd('titleGrad1')} />
      </Field>
      <Field label="중간 텍스트" hint="예: 부터" modified={isDiff(h.titleMid, p.titleMid)}>
        <Input value={h.titleMid} onChange={upd('titleMid')} />
      </Field>
      <Field label="그라데이션 텍스트 2" hint="예: NASA" modified={isDiff(h.titleGrad2, p.titleGrad2)}>
        <Input value={h.titleGrad2} onChange={upd('titleGrad2')} />
      </Field>
      <Field label="끝 텍스트" hint="예: 까지, 우리가 간다!" modified={isDiff(h.titleEnd, p.titleEnd)}>
        <Input value={h.titleEnd} onChange={upd('titleEnd')} />
      </Field>
      <Field label="서브타이틀" modified={isDiff(h.subtitle, p.subtitle)}>
        <Input value={h.subtitle} onChange={upd('subtitle')} />
      </Field>
      <div className="adm-grid-2">
        <Field label="행성 이미지" modified={isDiff(h.planetImg, p.planetImg)}>
          <ImageUpload currentImg={h.planetImg} onUpload={upd('planetImg')} onReset={() => upd('planetImg')(null)} label="행성" />
        </Field>
        <Field label="로켓 이미지" modified={isDiff(h.spaceshipImg, p.spaceshipImg)}>
          <ImageUpload currentImg={h.spaceshipImg} onUpload={upd('spaceshipImg')} onReset={() => upd('spaceshipImg')(null)} label="로켓" />
        </Field>
        <Field label="작은 별 이미지" modified={isDiff(h.starSmallImg, p.starSmallImg)}>
          <ImageUpload currentImg={h.starSmallImg} onUpload={upd('starSmallImg')} onReset={() => upd('starSmallImg')(null)} label="작은 별" />
        </Field>
        <Field label="큰 별 이미지" modified={isDiff(h.starLargeImg, p.starLargeImg)}>
          <ImageUpload currentImg={h.starLargeImg} onUpload={upd('starLargeImg')} onReset={() => upd('starLargeImg')(null)} label="큰 별" />
        </Field>
      </div>
    </div>
  );
}

function AboutEditor({ content, pub, onChange, onDelete }) {
  const ab = content.about; const p = pub;
  const updActivity = (i, key, v) => {
    const activities = ab.activities.map((a, idx) => idx === i ? { ...a, [key]: v } : a);
    onChange(set(content, 'about.activities', activities));
  };
  const addActivity = () => {
    onChange(set(content, 'about.activities', [...ab.activities, { badge: '새 활동', text: '' }]));
  };
  const removeActivity = (i) => {
    onDelete(ab.activities[i].badge, content);
    onChange(set(content, 'about.activities', ab.activities.filter((_, idx) => idx !== i)));
  };
  return (
    <div className="adm-section">
      <SectionHeader label="소개 섹션" />
      <Field label="제목" modified={isDiff(ab.title, p.title)}>
        <Input value={ab.title} onChange={(v) => onChange(set(content, 'about.title', v))} />
      </Field>
      <Field label="부제목" hint="\n으로 줄바꿈" modified={isDiff(ab.subtitle, p.subtitle)}>
        <Textarea value={ab.subtitle} onChange={(v) => onChange(set(content, 'about.subtitle', v))} rows={2} />
      </Field>
      <p className="adm-subhead">활동 카드</p>
      {ab.activities.map((act, i) => (
        <div key={i} className="adm-card-group">
          <div className="adm-card-group__header">
            <p className="adm-card-group__num">카드 {i + 1}</p>
            <button className="adm-btn adm-btn--delete adm-btn--sm" onClick={() => removeActivity(i)}>삭제</button>
          </div>
          <Field label="배지 텍스트" modified={isDiff(act.badge, p.activities[i]?.badge)}>
            <Input value={act.badge} onChange={(v) => updActivity(i, 'badge', v)} />
          </Field>
          <Field label="설명" modified={isDiff(act.text, p.activities[i]?.text)}>
            <Input value={act.text} onChange={(v) => updActivity(i, 'text', v)} />
          </Field>
        </div>
      ))}
      <button className="adm-btn adm-btn--add" onClick={addActivity}>+ 카드 추가</button>
    </div>
  );
}

function QuoteEditor({ content, pub, onChange }) {
  const q = content.quote; const p = pub;
  const upd = (key) => (v) => onChange(set(content, `quote.${key}`, v));
  return (
    <div className="adm-section">
      <SectionHeader label="인용 섹션" />
      <Field label="본문 앞부분" hint="\n으로 줄바꿈" modified={isDiff(q.body1, p.body1)}>
        <Textarea value={q.body1} onChange={upd('body1')} rows={4} />
      </Field>
      <Field label="강조 텍스트 (굵게)" modified={isDiff(q.bodyBold, p.bodyBold)}>
        <Input value={q.bodyBold} onChange={upd('bodyBold')} />
      </Field>
      <Field label="본문 뒷부분" modified={isDiff(q.body2, p.body2)}>
        <Input value={q.body2} onChange={upd('body2')} />
      </Field>
      <Field label="굵은 인용문" hint="\n으로 줄바꿈" modified={isDiff(q.bold, p.bold)}>
        <Textarea value={q.bold} onChange={upd('bold')} rows={2} />
      </Field>
    </div>
  );
}

function HowToApplyEditor({ content, pub, onChange }) {
  const h = content.howToApply; const p = pub;
  const updStep = (i, key, v) => {
    onChange(set(content, 'howToApply.steps', h.steps.map((s, idx) => idx === i ? { ...s, [key]: v } : s)));
  };
  const updInfo = (i, key, v) => {
    onChange(set(content, 'howToApply.recruitInfo', h.recruitInfo.map((r, idx) => idx === i ? { ...r, [key]: v } : r)));
  };
  return (
    <div className="adm-section">
      <SectionHeader label="신청 방법 / 모집 안내" />
      <p className="adm-subhead">신청 방법 단계</p>
      {h.steps.map((s, i) => (
        <div key={i} className="adm-card-group">
          <p className="adm-card-group__num">{s.step}</p>
          <Field label="단계 배지" modified={isDiff(s.step, p.steps[i]?.step)}>
            <Input value={s.step} onChange={(v) => updStep(i, 'step', v)} />
          </Field>
          <Field label="라벨" hint="\n으로 줄바꿈" modified={isDiff(s.label, p.steps[i]?.label)}>
            <Textarea value={s.label} onChange={(v) => updStep(i, 'label', v)} rows={2} />
          </Field>
        </div>
      ))}
      <p className="adm-subhead">모집 안내 항목</p>
      {h.recruitInfo.map((r, i) => (
        <div key={i} className="adm-card-group">
          <p className="adm-card-group__num">{r.label}</p>
          <Field label="항목명" modified={isDiff(r.label, p.recruitInfo[i]?.label)}>
            <Input value={r.label} onChange={(v) => updInfo(i, 'label', v)} />
          </Field>
          <Field label="내용" modified={isDiff(r.value, p.recruitInfo[i]?.value)}>
            <Input value={r.value} onChange={(v) => updInfo(i, 'value', v)} />
          </Field>
          <Field label="보충 설명" modified={isDiff(r.sub, p.recruitInfo[i]?.sub)}>
            <Input value={r.sub || ''} onChange={(v) => updInfo(i, 'sub', v)} placeholder="없음" />
          </Field>
          {r.sub && (
            <Field label="보충 설명 색상" modified={isDiff(r.subRed, p.recruitInfo[i]?.subRed)}>
              <div className="adm-radio-group">
                <label><input type="radio" checked={!r.subRed} onChange={() => updInfo(i, 'subRed', false)} /> 기본</label>
                <label><input type="radio" checked={!!r.subRed} onChange={() => updInfo(i, 'subRed', true)} /> 빨간색</label>
              </div>
            </Field>
          )}
        </div>
      ))}
    </div>
  );
}

function BenefitsEditor({ content, pub, onChange, onDelete }) {
  const b = content.benefits; const p = pub;
  const updItem = (i, key, v) => {
    onChange(set(content, 'benefits.items', b.items.map((it, idx) => idx === i ? { ...it, [key]: v } : it)));
  };
  const addItem = () => {
    const n = b.items.length + 1;
    onChange(set(content, 'benefits.items', [...b.items, { badge: `활동 혜택 ${n}`, title: '', text: '', img: null }]));
  };
  const removeItem = (i) => {
    onDelete(b.items[i].badge || b.items[i].title, content);
    onChange(set(content, 'benefits.items', b.items.filter((_, idx) => idx !== i)));
  };
  return (
    <div className="adm-section">
      <SectionHeader label="활동 혜택" />
      <Field label="제목" modified={isDiff(b.title, p.title)}>
        <Input value={b.title} onChange={(v) => onChange(set(content, 'benefits.title', v))} />
      </Field>
      <Field label="부제목" modified={isDiff(b.subtitle, p.subtitle)}>
        <Input value={b.subtitle} onChange={(v) => onChange(set(content, 'benefits.subtitle', v))} />
      </Field>
      <p className="adm-subhead">혜택 카드</p>
      {b.items.map((item, i) => (
        <div key={i} className="adm-card-group">
          <div className="adm-card-group__header">
            <p className="adm-card-group__num">혜택 {i + 1}</p>
            <button className="adm-btn adm-btn--delete adm-btn--sm" onClick={() => removeItem(i)}>삭제</button>
          </div>
          <Field label="배지" modified={isDiff(item.badge, p.items[i]?.badge)}>
            <Input value={item.badge} onChange={(v) => updItem(i, 'badge', v)} />
          </Field>
          <Field label="제목" modified={isDiff(item.title, p.items[i]?.title)}>
            <Input value={item.title} onChange={(v) => updItem(i, 'title', v)} />
          </Field>
          <Field label="내용" hint="\n\n으로 단락 구분" modified={isDiff(item.text, p.items[i]?.text)}>
            <Textarea value={item.text} onChange={(v) => updItem(i, 'text', v)} rows={4} />
          </Field>
          <Field label="이미지" modified={isDiff(item.img, p.items[i]?.img)}>
            <ImageUpload currentImg={item.img} onUpload={(v) => updItem(i, 'img', v)} onReset={() => updItem(i, 'img', null)} label={`혜택 ${i + 1}`} />
          </Field>
        </div>
      ))}
      <button className="adm-btn adm-btn--add" onClick={addItem}>+ 카드 추가</button>
    </div>
  );
}

function LiveEditor({ content, pub, onChange }) {
  const l = content.live; const p = pub;
  const upd = (key) => (v) => onChange(set(content, `live.${key}`, v));
  return (
    <div className="adm-section">
      <SectionHeader label="특별 혜택 (라이브) 섹션" />
      <Field label="제목" modified={isDiff(l.title, p.title)}>
        <Input value={l.title} onChange={upd('title')} />
      </Field>
      <Field label="제목 강조 텍스트 (노란색)" modified={isDiff(l.titleYellow, p.titleYellow)}>
        <Input value={l.titleYellow} onChange={upd('titleYellow')} />
      </Field>
      <Field label="배지 텍스트" modified={isDiff(l.badge, p.badge)}>
        <Input value={l.badge} onChange={upd('badge')} />
      </Field>
      <Field label="YouTube 영상 ID" hint="예: GyXJxos7jnY" modified={isDiff(l.youtubeId, p.youtubeId)}>
        <Input value={l.youtubeId} onChange={upd('youtubeId')} />
      </Field>
      <Field label="본문 1" hint="\n으로 줄바꿈" modified={isDiff(l.text1, p.text1)}>
        <Textarea value={l.text1} onChange={upd('text1')} rows={4} />
      </Field>
      <Field label="본문 2 (굵게)" hint="\n으로 줄바꿈" modified={isDiff(l.text2, p.text2)}>
        <Textarea value={l.text2} onChange={upd('text2')} rows={2} />
      </Field>
    </div>
  );
}

function PreviousActivitiesEditor({ content, pub, onChange, onDelete }) {
  const p = content.previousActivities; const pb = pub;
  const updArticle = (i, key, v) => {
    onChange(set(content, 'previousActivities.articles', p.articles.map((a, idx) => idx === i ? { ...a, [key]: v } : a)));
  };
  const addArticle = () => {
    onChange(set(content, 'previousActivities.articles', [...p.articles, { source: '', sourceBg: '#212121', title: '', img: null }]));
  };
  const removeArticle = (i) => {
    onDelete(p.articles[i].title || `기사 ${i + 1}`, content);
    onChange(set(content, 'previousActivities.articles', p.articles.filter((_, idx) => idx !== i)));
  };
  return (
    <div className="adm-section">
      <SectionHeader label="이전 활동" />
      <Field label="제목" modified={isDiff(p.title, pb.title)}>
        <Input value={p.title} onChange={(v) => onChange(set(content, 'previousActivities.title', v))} />
      </Field>
      <Field label="부제목" modified={isDiff(p.subtitle, pb.subtitle)}>
        <Input value={p.subtitle} onChange={(v) => onChange(set(content, 'previousActivities.subtitle', v))} />
      </Field>
      <Field label="버튼 텍스트" modified={isDiff(p.btnText, pb.btnText)}>
        <Input value={p.btnText} onChange={(v) => onChange(set(content, 'previousActivities.btnText', v))} />
      </Field>
      <p className="adm-subhead">뉴스 카드</p>
      {p.articles.map((art, i) => (
        <div key={i} className="adm-card-group">
          <div className="adm-card-group__header">
            <p className="adm-card-group__num">기사 {i + 1}</p>
            <button className="adm-btn adm-btn--delete adm-btn--sm" onClick={() => removeArticle(i)}>삭제</button>
          </div>
          <Field label="출처" modified={isDiff(art.source, pb.articles[i]?.source)}>
            <Input value={art.source} onChange={(v) => updArticle(i, 'source', v)} />
          </Field>
          <Field label="출처 배경색" modified={isDiff(art.sourceBg, pb.articles[i]?.sourceBg)}>
            <div className="adm-color-row">
              <input type="color" className="adm-color-picker" value={art.sourceBg} onChange={(e) => updArticle(i, 'sourceBg', e.target.value)} />
              <Input value={art.sourceBg} onChange={(v) => updArticle(i, 'sourceBg', v)} />
            </div>
          </Field>
          <Field label="제목" modified={isDiff(art.title, pb.articles[i]?.title)}>
            <Textarea value={art.title} onChange={(v) => updArticle(i, 'title', v)} rows={2} />
          </Field>
          <Field label="이미지" modified={isDiff(art.img, pb.articles[i]?.img)}>
            <ImageUpload currentImg={art.img} onUpload={(v) => updArticle(i, 'img', v)} onReset={() => updArticle(i, 'img', null)} label={`기사 ${i + 1}`} />
          </Field>
        </div>
      ))}
      <button className="adm-btn adm-btn--add" onClick={addArticle}>+ 카드 추가</button>
    </div>
  );
}

function CTASectionEditor({ content, pub, onChange }) {
  const c = content.cta; const p = pub;
  const upd = (key) => (v) => onChange(set(content, `cta.${key}`, v));
  return (
    <div className="adm-section">
      <SectionHeader label="모집 섹션 (CTA)" />
      <Field label="굵은 본문" hint="\n으로 줄바꿈" modified={isDiff(c.textBold, p.textBold)}>
        <Textarea value={c.textBold} onChange={upd('textBold')} rows={3} />
      </Field>
      <Field label="본문" hint="\n으로 줄바꿈" modified={isDiff(c.text, p.text)}>
        <Textarea value={c.text} onChange={upd('text')} rows={6} />
      </Field>
      <Field label="마무리 굵은 텍스트" hint="\n으로 줄바꿈" modified={isDiff(c.textBottom, p.textBottom)}>
        <Textarea value={c.textBottom} onChange={upd('textBottom')} rows={2} />
      </Field>
      <Field label="YouTube 영상 ID" modified={isDiff(c.youtubeId, p.youtubeId)}>
        <Input value={c.youtubeId} onChange={upd('youtubeId')} />
      </Field>
      <Field label="카운트업 숫자" modified={isDiff(c.count, p.count)}>
        <NumberInput value={c.count} onChange={upd('count')} />
      </Field>
      <Field label="동영상 제목 앞 텍스트" modified={isDiff(c.videoTitleLine1prefix, p.videoTitleLine1prefix)}>
        <Input value={c.videoTitleLine1prefix} onChange={upd('videoTitleLine1prefix')} />
      </Field>
      <Field label="동영상 제목 중간 텍스트" modified={isDiff(c.videoTitleLine1suffix, p.videoTitleLine1suffix)}>
        <Input value={c.videoTitleLine1suffix} onChange={upd('videoTitleLine1suffix')} />
      </Field>
      <Field label="동영상 제목 2번째 줄" modified={isDiff(c.videoTitleLine2, p.videoTitleLine2)}>
        <Input value={c.videoTitleLine2} onChange={upd('videoTitleLine2')} />
      </Field>
      <Field label="동영상 서브타이틀" modified={isDiff(c.videoSub, p.videoSub)}>
        <Input value={c.videoSub} onChange={upd('videoSub')} />
      </Field>
    </div>
  );
}

function PartnersEditor({ content, pub, onChange }) {
  const p = content.partners; const pb = pub;
  const updOrg = (i, key, v) => {
    onChange(set(content, 'partners.organizers', p.organizers.map((o, idx) => idx === i ? { ...o, [key]: v } : o)));
  };
  const updPartner = (i, key, v) => {
    onChange(set(content, 'partners.partners', p.partners.map((pt, idx) => idx === i ? { ...pt, [key]: v } : pt)));
  };
  return (
    <div className="adm-section">
      <SectionHeader label="파트너 섹션" />
      <Field label="주최/주관 그룹 제목" modified={isDiff(p.organizersTitle, pb.organizersTitle)}>
        <Input value={p.organizersTitle} onChange={(v) => onChange(set(content, 'partners.organizersTitle', v))} />
      </Field>
      <Field label="파트너사 그룹 제목" modified={isDiff(p.partnersTitle, pb.partnersTitle)}>
        <Input value={p.partnersTitle} onChange={(v) => onChange(set(content, 'partners.partnersTitle', v))} />
      </Field>
      <p className="adm-subhead">주최/주관 로고</p>
      {p.organizers.map((o, i) => (
        <div key={i} className="adm-card-group">
          <Field label="이름 (alt 텍스트)" modified={isDiff(o.alt, pb.organizers[i]?.alt)}>
            <Input value={o.alt} onChange={(v) => updOrg(i, 'alt', v)} />
          </Field>
          <Field label="로고 이미지" modified={isDiff(o.img, pb.organizers[i]?.img)}>
            <ImageUpload currentImg={o.img} onUpload={(v) => updOrg(i, 'img', v)} onReset={() => updOrg(i, 'img', null)} label={o.alt} />
          </Field>
        </div>
      ))}
      <p className="adm-subhead">파트너사 로고</p>
      {p.partners.map((pt, i) => (
        <div key={i} className="adm-card-group">
          <p className="adm-card-group__num">{pt.alt}</p>
          <Field label="이름 (alt 텍스트)" modified={isDiff(pt.alt, pb.partners[i]?.alt)}>
            <Input value={pt.alt} onChange={(v) => updPartner(i, 'alt', v)} />
          </Field>
          <Field label="로고 이미지" modified={isDiff(pt.img, pb.partners[i]?.img)}>
            <ImageUpload currentImg={pt.img} onUpload={(v) => updPartner(i, 'img', v)} onReset={() => updPartner(i, 'img', null)} label={pt.alt} />
          </Field>
        </div>
      ))}
    </div>
  );
}

function CTAButtonEditor({ content, pub, onChange }) {
  return (
    <div className="adm-section">
      <SectionHeader label="하단 신청 버튼" />
      <Field label="버튼 텍스트" modified={isDiff(content.ctaButton.text, pub.text)}>
        <Input value={content.ctaButton.text} onChange={(v) => onChange(set(content, 'ctaButton.text', v))} />
      </Field>
    </div>
  );
}

// ─── Preview Panel ────────────────────────────────────────────────────────────

function PreviewPanel({ width, resizing }) {
  return (
    <div className="adm-preview-panel" style={{ width }}>
      <div className="adm-preview-topbar">
        <span className="adm-preview-topbar__label">미리보기 — 초안 실시간 반영</span>
        <a
          className="adm-preview-topbar__link"
          href="/#preview"
          target="_blank"
          rel="noreferrer"
        >
          새 탭에서 열기 ↗
        </a>
      </div>
      <div className="adm-preview-iframe-wrap">
        <iframe
          className="adm-preview-iframe"
          src="/#preview"
          title="미리보기"
        />
        {resizing && <div className="adm-preview-iframe-overlay" />}
      </div>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

const SECTIONS = [
  { id: 'header', label: '헤더' },
  { id: 'hero', label: '히어로' },
  { id: 'about', label: '소개' },
  { id: 'quote', label: '인용' },
  { id: 'how', label: '신청 방법' },
  { id: 'benefits', label: '활동 혜택' },
  { id: 'live', label: '특별 혜택' },
  { id: 'prev', label: '이전 활동' },
  { id: 'cta', label: '모집 섹션' },
  { id: 'partners', label: '파트너' },
  { id: 'ctaBtn', label: '신청 버튼' },
];

// ─── Main AdminPage ───────────────────────────────────────────────────────────

export default function AdminPage() {
  const { draft: content, published, updateDraft: updateContent, resetDraft, publish } = useContentStore();
  const [draftSaved, setDraftSaved] = useState(false);
  const [publishedMsg, setPublishedMsg] = useState(false);
  const [activeSection, setActiveSection] = useState('header');
  const [previewWidth, setPreviewWidth] = useState(400);
  const [resizing, setResizing] = useState(false);
  const [undoState, setUndoState] = useState(null); // { label, content }
  const sectionRefs = useRef({});
  const editorRef = useRef();
  const resizeStartX = useRef(0);
  const resizeStartWidth = useRef(0);
  const undoTimer = useRef(null);

  const registerUndo = useCallback((label, prevContent) => {
    clearTimeout(undoTimer.current);
    setUndoState({ label, content: prevContent });
    undoTimer.current = setTimeout(() => setUndoState(null), 6000);
  }, []);

  const handleUndo = () => {
    if (!undoState) return;
    updateContent(undoState.content);
    setUndoState(null);
    clearTimeout(undoTimer.current);
  };

  const handleResizeStart = useCallback((e) => {
    e.preventDefault();
    resizeStartX.current = e.clientX;
    resizeStartWidth.current = previewWidth;
    setResizing(true);

    const onMove = (e) => {
      const delta = resizeStartX.current - e.clientX;
      const newWidth = Math.max(280, Math.min(window.innerWidth - 300, resizeStartWidth.current + delta));
      setPreviewWidth(newWidth);
    };
    const onUp = () => {
      setResizing(false);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [previewWidth]);

  const handleChange = useCallback((newContent) => {
    updateContent(newContent);
    setDraftSaved(true);
    setTimeout(() => setDraftSaved(false), 1500);
  }, [updateContent]);

  const handlePublish = useCallback(() => {
    publish(content);
    setPublishedMsg(true);
    setTimeout(() => setPublishedMsg(false), 2500);
  }, [publish, content]);

  const handleReset = () => {
    if (window.confirm('초안을 기본값으로 초기화하시겠습니까?\n(게시된 사용자 페이지는 영향 없음)')) {
      resetDraft();
    }
  };

  const scrollTo = (id) => {
    setActiveSection(id);
    const el = sectionRefs.current[id];
    if (el) editorRef.current?.scrollTo({ top: el.offsetTop - 16, behavior: 'smooth' });
  };

  const sectionRef = (id) => (el) => { sectionRefs.current[id] = el; };

  return (
    <div className="adm">
      {/* Top bar */}
      <header className="adm-header">
        <div className="adm-header__left">
          <span className="adm-header__logo">⚙️ 관리자</span>
          {draftSaved && <span className="adm-header__saved">초안 저장됨 ✓</span>}
          {publishedMsg && <span className="adm-header__published">🚀 게시 완료!</span>}
        </div>
        <div className="adm-header__right">
          <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={handleReset}>
            초안 초기화
          </button>
          <button
            className="adm-btn adm-btn--user-page adm-btn--sm"
            onClick={() => window.open('/', '_blank')}
          >
            사용자 페이지 ↗
          </button>
          <button className="adm-btn adm-btn--publish adm-btn--sm" onClick={handlePublish}>
            🚀 게시
          </button>
        </div>
      </header>

      {undoState && (
        <div className="adm-undo-toast">
          <span>'{undoState.label}' 카드 삭제됨</span>
          <button className="adm-undo-toast__btn" onClick={handleUndo}>되돌리기</button>
        </div>
      )}

      <div className="adm-layout">
        {/* Sidebar */}
        <nav className="adm-sidebar">
          <p className="adm-sidebar__heading">섹션</p>
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              className={`adm-sidebar__item${activeSection === s.id ? ' adm-sidebar__item--active' : ''}`}
              onClick={() => scrollTo(s.id)}
            >
              {s.label}
            </button>
          ))}
        </nav>

        {/* Editor */}
        <main className="adm-editor" ref={editorRef}>
          <div ref={sectionRef('header')}><HeaderEditor content={content} pub={published.header} onChange={handleChange} /></div>
          <div ref={sectionRef('hero')}><HeroEditor content={content} pub={published.hero} onChange={handleChange} /></div>
          <div ref={sectionRef('about')}><AboutEditor content={content} pub={published.about} onChange={handleChange} onDelete={registerUndo} /></div>
          <div ref={sectionRef('quote')}><QuoteEditor content={content} pub={published.quote} onChange={handleChange} /></div>
          <div ref={sectionRef('how')}><HowToApplyEditor content={content} pub={published.howToApply} onChange={handleChange} /></div>
          <div ref={sectionRef('benefits')}><BenefitsEditor content={content} pub={published.benefits} onChange={handleChange} onDelete={registerUndo} /></div>
          <div ref={sectionRef('live')}><LiveEditor content={content} pub={published.live} onChange={handleChange} /></div>
          <div ref={sectionRef('prev')}><PreviousActivitiesEditor content={content} pub={published.previousActivities} onChange={handleChange} onDelete={registerUndo} /></div>
          <div ref={sectionRef('cta')}><CTASectionEditor content={content} pub={published.cta} onChange={handleChange} /></div>
          <div ref={sectionRef('partners')}><PartnersEditor content={content} pub={published.partners} onChange={handleChange} /></div>
          <div ref={sectionRef('ctaBtn')}><CTAButtonEditor content={content} pub={published.ctaButton} onChange={handleChange} /></div>
        </main>

        {/* Resize handle */}
        <div className="adm-resize-handle" onMouseDown={handleResizeStart} />

        {/* Preview */}
        <PreviewPanel width={previewWidth} resizing={resizing} />
      </div>
    </div>
  );
}
